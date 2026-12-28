import { chromium } from 'playwright';
import axe from 'axe-core';
import { randomUUID } from 'node:crypto';
import { validatePublicUrl } from './security.js';

const VIEWPORTS = [
  { name: 'desktop', width: 1440, height: 1000 },
  { name: 'tablet', width: 820, height: 1180 },
  { name: 'mobile', width: 390, height: 844 }
];
const MAX_PAGES = 8;
const MAX_ISSUES = 250;
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

async function safeRoute(route) {
  try {
    await validatePublicUrl(route.request().url());
    await route.continue();
  } catch {
    await route.abort('blockedbyclient');
  }
}
function issue(severity, category, title, description, pageUrl, selector = '', recommendation = '') {
  return { id: randomUUID(), severity, category, title, description, pageUrl, selector, recommendation };
}
async function inspectPage(page, pageUrl, viewportName, issues) {
  const results = await page.evaluate(() => {
    const doc = document;
    const overflow = doc.documentElement.scrollWidth > window.innerWidth + 2;
    const missingAlt = [...doc.images].filter(img => !img.hasAttribute('alt')).slice(0, 30);
    const unnamedButtons = [...doc.querySelectorAll('button,[role="button"]')].filter(el =>
      !(el.innerText || '').trim() && !el.getAttribute('aria-label') && !el.getAttribute('aria-labelledby')).slice(0, 30);
    const unnamedInputs = [...doc.querySelectorAll('input,select,textarea')].filter(el =>
      !el.labels?.length && !el.getAttribute('aria-label') && !el.getAttribute('aria-labelledby') && el.type !== 'hidden').slice(0, 30);
    const tinyTargets = [...doc.querySelectorAll('a,button,[role="button"]')].filter(el => {
      const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0 && (r.width < 24 || r.height < 24);
    }).slice(0, 30);
    return {
      title: doc.title || '(no page title)', overflow,
      missingAlt: missingAlt.map(el => ({ selector: el.tagName.toLowerCase(), src: el.currentSrc || el.src || '' })),
      unnamedButtons: unnamedButtons.map(el => el.tagName.toLowerCase()),
      unnamedInputs: unnamedInputs.map(el => el.tagName.toLowerCase()),
      tinyTargets: tinyTargets.map(el => el.tagName.toLowerCase()),
      links: [...doc.querySelectorAll('a[href]')].map(a => a.href).filter(h => h.startsWith(location.origin)).slice(0, 80)
    };
  });
  if (results.overflow) issues.push(issue('high','Responsive','Horizontal page overflow',`Content exceeds the ${viewportName} viewport width.`,pageUrl,'html','Check fixed widths, large images, grids and container overflow.'));
  for (const x of results.missingAlt) issues.push(issue('medium','Accessibility','Image missing alt attribute',`An image has no alt attribute: ${x.src.slice(0,120)}`,pageUrl,'img','Add meaningful alt text, or alt="" for decorative images.'));
  for (const x of results.unnamedButtons) issues.push(issue('medium','Accessibility','Button has no accessible name','A button cannot be identified by assistive technology.',pageUrl,x,'Add visible text or an aria-label.'));
  for (const x of results.unnamedInputs) issues.push(issue('medium','Accessibility','Form control has no label','A form control has no associated label.',pageUrl,x,'Add a connected label or accessible name.'));
  for (const x of results.tinyTargets) issues.push(issue('low','Usability','Small interactive target','An interactive element is smaller than 24×24 CSS pixels.',pageUrl,x,'Increase its hit area where practical.'));
  try {
    await page.addScriptTag({ content: axe.source });
    const axeResults = await page.evaluate(async () => window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a','wcag2aa','wcag21a','wcag21aa'] } }));
    for (const v of axeResults.violations) {
      issues.push(issue(v.impact === 'critical' ? 'critical' : v.impact === 'serious' ? 'high' : 'medium',
        'Accessibility', v.help, v.description, pageUrl, v.nodes?.[0]?.target?.join(', ') || '', v.help));
    }
  } catch {}
  return results;
}
export async function runAudit(rawUrl) {
  const start = Date.now();
  const startUrl = await validatePublicUrl(rawUrl);
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox','--disable-dev-shm-usage'] });
  const issues = [];
  const pages = [];
  const screenshots = [];
  const consoleErrors = [];
  const failedRequests = [];
  const visited = new Set();
  const queue = [startUrl.href];
  try {
    while (queue.length && pages.length < MAX_PAGES && issues.length < MAX_ISSUES) {
      const target = queue.shift();
      if (visited.has(target)) continue;
      visited.add(target);
      const checked = await validatePublicUrl(target).catch(() => null);
      if (!checked || checked.origin !== startUrl.origin) continue;
      for (const viewport of VIEWPORTS) {
        const context = await browser.newContext({ viewport: { width: viewport.width, height: viewport.height }, deviceScaleFactor: 1 });
        const page = await context.newPage();
        await page.route('**/*', safeRoute);
        page.on('console', msg => { if (msg.type() === 'error') consoleErrors.push({ pageUrl: target, message: msg.text().slice(0,300) }); });
        page.on('pageerror', err => consoleErrors.push({ pageUrl: target, message: String(err).slice(0,300) }));
        page.on('requestfailed', req => failedRequests.push({ pageUrl: target, requestUrl: req.url().slice(0,300), error: req.failure()?.errorText || 'Request failed' }));
        try {
          const response = await page.goto(target, { waitUntil: 'domcontentloaded', timeout: 25000 });
          await page.waitForLoadState('networkidle', { timeout: 5000 }).catch(() => {});
          await sleep(500);
          if (viewport.name === 'desktop') {
            const discovered = await page.evaluate(() => [...document.querySelectorAll('a[href]')].map(a => a.href).filter(h => h.startsWith(location.origin)));
            for (const link of discovered) if (!visited.has(link) && queue.length < MAX_PAGES * 3) queue.push(link);
          }
          const details = await inspectPage(page, target, viewport.name, issues);
          const shot = await page.screenshot({ fullPage: true, animations: 'disabled', timeout: 15000 }).catch(() => null);
          if (shot) screenshots.push({ pageUrl: target, viewport: viewport.name, width: viewport.width, height: viewport.height, image: shot.toString('base64') });
          if (viewport.name === 'desktop') pages.push({ url: target, title: details.title, status: response?.status() ?? null });
        } catch (error) {
          issues.push(issue('high','Reliability','Page could not be inspected',String(error.message || error).slice(0,300),target,'','Check whether the page is available and permits browser access.'));
        } finally { await context.close(); }
      }
    }
    for (const err of consoleErrors.slice(0,40)) issues.push(issue('low','Console','Browser console error',err.message,err.pageUrl,'','Review the browser console and resolve unexpected JavaScript errors.'));
    for (const req of failedRequests.slice(0,40)) issues.push(issue('low','Network','Failed network request',req.error,req.pageUrl,req.requestUrl,'Check the URL, server response and network dependencies.'));
    const counts = { critical:0, high:0, medium:0, low:0 };
    for (const item of issues) counts[item.severity] = (counts[item.severity] || 0) + 1;
    const score = Math.max(0, Math.round(100 - counts.critical*15 - counts.high*8 - counts.medium*3 - counts.low));
    return { id: randomUUID(), url: startUrl.href, status: 'completed', createdAt: new Date().toISOString(),
      durationMs: Date.now()-start, pages, screenshots, issues: issues.slice(0,MAX_ISSUES), counts, score,
      summary: { pagesScanned: pages.length, screenshotsCaptured: screenshots.length, issueCount: issues.length } };
  } finally { await browser.close(); }
}
