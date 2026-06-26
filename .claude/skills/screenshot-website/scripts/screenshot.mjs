import puppeteer from 'puppeteer-extra';
import StealthPlugin from 'puppeteer-extra-plugin-stealth';
import { mkdir } from 'fs/promises';
import path from 'path';

puppeteer.use(StealthPlugin());

const [,, outputDir, brandName, ...urlArgs] = process.argv;
if (!outputDir || !brandName || urlArgs.length === 0) {
  console.error('Usage: node screenshot.mjs <output_dir> <brand_name> <label=url> ...');
  process.exit(1);
}
await mkdir(outputDir, { recursive: true });

const browser = await puppeteer.launch({
  headless: 'new',
  args: [
    '--no-sandbox', '--disable-setuid-sandbox', '--window-size=1440,900',
    '--disable-blink-features=AutomationControlled',
    '--disable-features=IsolateOrigins,site-per-process'
  ],
  defaultViewport: { width: 1440, height: 900 }
});
const page = await browser.newPage();
await page.setUserAgent('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36');

// BLOCK cookie consent scripts BEFORE they load
const blockedDomains = [
  'onetrust.com', 'cookiebot.com', 'cookiepro.com', 'trustarc.com',
  'cookieyes.com', 'osano.com', 'iubenda.com', 'quantcast.com',
  'didomi.io', 'consent.google', 'consentmanager.net', 'usercentrics.com',
  'termly.io', 'secureprivacy.ai', 'moove', 'cookie-script.com',
  'klaro.org', 'complianz.io', 'cookieconsent', 'cc.cdn.civiccomputing',
  'enzuzo.com', 'pandectes', 'withcabin.com'
];

await page.setRequestInterception(true);
page.on('request', (req) => {
  const url = req.url().toLowerCase();
  if (blockedDomains.some(d => url.includes(d))) {
    req.abort();
  } else {
    req.continue();
  }
});

// Also inject CSS to hide common cookie elements on every navigation
await page.evaluateOnNewDocument(() => {
  const style = document.createElement('style');
  style.textContent = `
    [class*="cookie"], [id*="cookie"], [class*="consent"], [id*="consent"],
    [class*="gdpr"], [id*="gdpr"], [class*="onetrust"], [id*="onetrust"],
    [class*="cookiebot"], [id*="CookiebotWidget"], [class*="cc-banner"],
    .cc-window, .cc-overlay, #cookie-notice, .cookie-notice, .cookie-popup,
    .cookie-overlay, [class*="privacy-banner"], [class*="truste"],
    [class*="osano"], [class*="iubenda"], [id*="iubenda"],
    [class*="didomi"], [id*="didomi"], [class*="usercentrics"],
    [class*="termly"], [id*="termly-code"],
    [data-testid*="cookie"], [data-testid*="consent"],
    [aria-label*="cookie"], [aria-label*="consent"] {
      display: none !important;
      visibility: hidden !important;
      opacity: 0 !important;
      pointer-events: none !important;
      height: 0 !important;
      overflow: hidden !important;
    }
    body, html { overflow: auto !important; }
  `;
  document.addEventListener('DOMContentLoaded', () => document.head.appendChild(style));
  // Backup: also inject immediately for prerendered content
  if (document.head) document.head.appendChild(style);
});

for (const urlArg of urlArgs) {
  let label, url;
  if (urlArg.includes('=http')) {
    const i = urlArg.indexOf('=http');
    label = urlArg.substring(0, i);
    url = urlArg.substring(i + 1);
  } else { url = urlArg; label = 'page'; }

  const filename = `${brandName}-${label}.png`;
  const filepath = path.join(outputDir, filename);
  try {
    console.log(`→ ${url}`);
    await page.goto(url, { waitUntil: 'networkidle2', timeout: 30000 });
    await new Promise(r => setTimeout(r, 3000));

    // Handle Pinterest: accept cookies + nuke all popups/modals/banners
    if (url.includes('pinterest.com')) {
      try {
        // Click any cookie/accept buttons
        await page.evaluate(() => {
          document.querySelectorAll('button').forEach(b => {
            const t = b.textContent.toLowerCase().trim();
            if (['accept','ok','accept all','accetta','continue','got it'].includes(t)) b.click();
          });
        });
        await new Promise(r => setTimeout(r, 1500));
        // Nuclear approach: remove ALL modals, dialogs, fixed overlays, banners
        await page.evaluate(() => {
          // Remove by role and data attributes
          document.querySelectorAll('[role="dialog"], [role="alertdialog"], [data-test-id*="modal"], [data-test-id*="banner"], [data-test-id*="signup"], [data-test-id*="login"], [data-test-id*="unauth"]').forEach(el => el.remove());
          // Remove by class patterns
          document.querySelectorAll('[class*="Modal"], [class*="modal"], [class*="Signup"], [class*="signup"], [class*="UnauthBanner"], [class*="unauth"], [class*="LoginModal"], [class*="ContextLog"]').forEach(el => el.remove());
          // Remove all fixed/sticky positioned elements (Pinterest uses these for popups)
          document.querySelectorAll('*').forEach(el => {
            const style = window.getComputedStyle(el);
            if ((style.position === 'fixed' || style.position === 'sticky') && parseInt(style.zIndex) > 100) {
              // Keep the header/nav (usually first fixed element), remove everything else
              if (!el.querySelector('input[type="search"]') && !el.querySelector('[data-test-id="search"]')) {
                el.remove();
              }
            }
          });
          // Remove backdrop overlays
          document.querySelectorAll('[class*="backdrop"], [class*="Backdrop"], [class*="overlay"], [class*="Overlay"]').forEach(el => el.remove());
          // Unlock scroll
          document.body.style.overflow = 'auto';
          document.documentElement.style.overflow = 'auto';
          document.body.style.position = 'static';
        });
        await new Promise(r => setTimeout(r, 500));
      } catch(e) {}
    }

    // Detect Cloudflare challenge
    const isBlocked = await page.evaluate(() => {
      const text = document.body?.innerText?.toLowerCase() || '';
      return text.includes('verify you are human') || text.includes('performing security verification') ||
             text.includes('checking your browser') || text.includes('just a moment') ||
             text.includes('enable javascript and cookies');
    });
    if (isBlocked) {
      console.log(`⚠ ${brandName}-${label}: Cloudflare blocked — skipping`);
      continue;
    }

    // Force-remove any remaining cookie elements after load
    await page.evaluate(() => {
      const sels = [
        '[class*="cookie"]','[id*="cookie"]','[class*="consent"]','[id*="consent"]',
        '[class*="gdpr"]','[id*="gdpr"]','[class*="onetrust"]','[id*="onetrust"]',
        '[class*="cookiebot"]','[id*="CookiebotWidget"]','.cc-window','.cc-banner',
        '.cc-overlay','#cookie-notice','.cookie-notice','.cookie-popup',
        '.cookie-overlay','[class*="privacy-banner"]','[class*="truste"]',
        '[class*="osano"]','[class*="iubenda"]','[id*="iubenda"]',
        '[class*="didomi"]','[id*="didomi"]','[class*="usercentrics"]',
        '[class*="termly"]','[id*="termly-code"]',
        '[data-testid*="cookie"]','[data-testid*="consent"]'
      ];
      sels.forEach(s => document.querySelectorAll(s).forEach(el => el.remove()));
      // Remove fixed overlays that mention cookie/consent
      document.querySelectorAll('div[style*="position: fixed"],div[style*="position:fixed"],div[style*="z-index: 9"]').forEach(el => {
        const t = el.textContent.toLowerCase();
        if (t.includes('cookie') || t.includes('consent') || t.includes('privacy') || t.includes('accett') || t.includes('accept')) {
          el.remove();
        }
      });
      // Also check shadow roots
      document.querySelectorAll('*').forEach(el => {
        if (el.shadowRoot) {
          el.shadowRoot.querySelectorAll('[class*="cookie"],[class*="consent"],[class*="gdpr"]').forEach(s => s.remove());
        }
      });
      document.body.style.overflow = 'auto';
      document.documentElement.style.overflow = 'auto';
    });

    // Scroll to load lazy content, then back to top
    await page.evaluate(async () => {
      await new Promise(r => {
        let h = 0;
        const t = setInterval(() => {
          window.scrollBy(0, 300);
          h += 300;
          if (h >= document.body.scrollHeight || h > 5000) { clearInterval(t); window.scrollTo(0, 0); r(); }
        }, 100);
      });
    });
    await new Promise(r => setTimeout(r, 1000));

    // One more cleanup pass after scroll (some banners reappear)
    await page.evaluate(() => {
      const sels = ['[class*="cookie"]','[id*="cookie"]','[class*="consent"]','[id*="consent"]','[class*="gdpr"]','[class*="onetrust"]','.cc-window','.cc-banner','.cookie-notice','.cookie-popup','[class*="privacy-banner"]','[class*="iubenda"]','[class*="didomi"]','[class*="usercentrics"]','[class*="termly"]'];
      sels.forEach(s => document.querySelectorAll(s).forEach(el => el.remove()));
      document.body.style.overflow = 'auto';
      document.documentElement.style.overflow = 'auto';
    });

    await page.screenshot({ path: filepath, fullPage: true });
    console.log(`✓ ${filename}`);
  } catch(e) { console.error(`✗ ${url}: ${e.message}`); }
}
await browser.close();
console.log('Done.');
