#!/usr/bin/env python3
"""
Download and extract YouTube video transcripts using yt-dlp.
Returns clean text transcript without timestamps.
"""

import argparse
import json
import os
import re
import subprocess
import sys
import tempfile


def clean_vtt(content):
    """Parse VTT subtitle content and return clean deduplicated text."""
    lines = content.split("\n")
    text_lines = []
    seen = set()

    for line in lines:
        line = line.strip()
        # Skip VTT headers, timestamps, position markers, and empty lines
        if not line:
            continue
        if line.startswith("WEBVTT") or line.startswith("Kind:") or line.startswith("Language:"):
            continue
        if re.match(r"^\d{2}:\d{2}", line):
            continue
        if re.match(r"^\d+$", line):
            continue
        if re.match(r"^(align|position|line|size):", line):
            continue

        # Remove HTML tags (YouTube uses <c> tags for word timing)
        line = re.sub(r"<[^>]+>", "", line)
        # Remove leading/trailing whitespace after tag removal
        line = line.strip()

        if line and line not in seen:
            seen.add(line)
            text_lines.append(line)

    return " ".join(text_lines)


def get_transcript(url, lang="en"):
    """Download subtitles and return clean text transcript."""
    with tempfile.TemporaryDirectory() as tmpdir:
        output_template = os.path.join(tmpdir, "%(id)s")

        # Try manual subs first, then auto-generated
        cmd = [
            sys.executable, "-m", "yt_dlp",
            "--write-subs",
            "--write-auto-subs",
            "--sub-lang", lang,
            "--sub-format", "vtt",
            "--skip-download",
            "--no-warnings",
            "--ignore-errors",
            "-o", output_template,
            url,
        ]

        try:
            subprocess.run(cmd, capture_output=True, text=True, timeout=60)
        except subprocess.TimeoutExpired:
            return None

        # Find subtitle files
        sub_files = [f for f in os.listdir(tmpdir) if f.endswith(".vtt")]
        if not sub_files:
            # Try Italian if English not available
            if lang == "en":
                return get_transcript(url, "it")
            return None

        # Prefer manual subs over auto-generated
        manual = [f for f in sub_files if ".auto." not in f.lower()]
        chosen = manual[0] if manual else sub_files[0]

        sub_path = os.path.join(tmpdir, chosen)
        with open(sub_path, "r", encoding="utf-8") as f:
            content = f.read()

        return clean_vtt(content)


def get_video_info(url):
    """Get video metadata."""
    cmd = [
        sys.executable, "-m", "yt_dlp",
        "--dump-json",
        "--no-warnings",
        "--skip-download",
        url,
    ]
    try:
        result = subprocess.run(cmd, capture_output=True, text=True, timeout=60)
    except subprocess.TimeoutExpired:
        return None

    if result.returncode != 0:
        return None

    try:
        return json.loads(result.stdout)
    except json.JSONDecodeError:
        return None


def format_duration(seconds):
    """Convert seconds to HH:MM:SS or MM:SS format."""
    if seconds is None:
        return "N/A"
    seconds = int(seconds)
    hours = seconds // 3600
    minutes = (seconds % 3600) // 60
    secs = seconds % 60
    if hours > 0:
        return f"{hours}:{minutes:02d}:{secs:02d}"
    return f"{minutes}:{secs:02d}"


def format_date(date_str):
    """Convert YYYYMMDD to YYYY-MM-DD."""
    if not date_str or len(date_str) != 8:
        return date_str or "N/A"
    return f"{date_str[:4]}-{date_str[4:6]}-{date_str[6:8]}"


def main():
    parser = argparse.ArgumentParser(description="Extract YouTube video transcript")
    parser.add_argument("url", help="YouTube video URL")
    parser.add_argument("--lang", "-l", default="en", help="Subtitle language (default: en)")
    parser.add_argument("--with-metadata", "-m", action="store_true", help="Include video metadata")
    parser.add_argument("--max-chars", type=int, default=0, help="Max transcript chars (0 = unlimited)")

    args = parser.parse_args()

    output = {}

    if args.with_metadata:
        info = get_video_info(args.url)
        if info:
            output["metadata"] = {
                "title": info.get("title"),
                "author": info.get("channel", info.get("uploader")),
                "views": info.get("view_count"),
                "duration": format_duration(info.get("duration")),
                "upload_date": format_date(info.get("upload_date")),
                "url": args.url,
            }

    transcript = get_transcript(args.url, args.lang)
    if transcript:
        if args.max_chars > 0:
            transcript = transcript[:args.max_chars]
        output["transcript"] = transcript
        output["char_count"] = len(transcript)
    else:
        output["transcript"] = None
        output["error"] = "No subtitles available for this video"

    print(json.dumps(output, indent=2, ensure_ascii=False))


if __name__ == "__main__":
    main()
