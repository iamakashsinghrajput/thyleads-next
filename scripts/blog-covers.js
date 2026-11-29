/**
 * Renders the blog cover images (public/blogs/covers/<slug>.webp) in the
 * Harvin AI brand look: warm black ground, warm-paper Newsreader headline,
 * one ember accent, and a small "label vs business" card. Grey means missed
 * or wrong; ember means found or right. No photos, icons or third-party logos.
 *
 *   node scripts/blog-covers.js            (fonts load from public/fonts/brand)
 *   node scripts/blog-covers.js <slug>     (one cover)
 *
 * Edit COVERS below to change a headline or card, then re-run.
 */
const path = require('path');
const fs = require('fs');
const puppeteer = require('puppeteer');
const sharp = require('sharp');

const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, 'public/blogs/covers');
const CHROME = process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const FONT = (f) => 'file://' + path.join(ROOT, 'public/fonts/brand', f);
const LOGO = 'data:image/png;base64,' + fs.readFileSync(path.join(ROOT, 'public/harvin-logo-light.png')).toString('base64');

/** [slug, eyebrow, headline (<em> = ember), card title, missed (grey) rows, found (ember) rows] */
const COVERS = [
  ['good-fit-companies-missing-from-database-search', 'Finding companies', 'Your best customer is filed under <em>another industry</em>',
    'Three coffee chains, three labels', ['Filter: Restaurants', '0 of 3 chains found'], ['Searched by what they do', '3 of 3 chains found']],
  ['find-the-buyer-when-a-job-title-search-fails', 'Finding the buyer', 'You searched the title. <em>The buyer had another one.</em>',
    'Who owns the staff rota?', ['Searched: Head of Operations', 'Runs finance and property'], ['Workforce Planning Lead', 'Builds the weekly rota']],
  ['find-the-buyer-at-the-parent-group', 'Finding the buyer', 'The buyer isn’t on the brand. <em>Look one company up.</em>',
    'Who runs the brand’s app?', ['Brand page: 11 people', 'Nobody in digital'], ['Parent group page', 'Head of Digital, all brands']],
  ['headcount-filters-miss-india-buyers', 'Finding companies', 'Filed under Dallas. <em>The team works in Pune.</em>',
    'Where does the work happen?', ['Head office: United States', 'Dropped by an India filter'], ['1,100 engineers in Pune', 'The team you sell to']],
  ['use-lost-deals-to-build-a-better-target-list', 'Targeting', 'Your lost deals know <em>who won’t buy</em>',
    'What split wins from losses?', ['Industry: same on both sides', 'Size: same on both sides'], ['Staff in several countries', '6 of 6 wins · 2 of 6 losses']],
  ['qualify-companies-by-store-count-or-app-users', 'Finding companies', 'The number that decides fit <em>isn’t a filter</em>',
    'Is this pharmacy chain a fit?', ['Database: Healthcare', '1,200 employees'], ['140 stores, own vans', 'Found on its own pages']],
  ['list-looked-right-campaign-still-flopped', 'Targeting', 'The list looked right. <em>The campaign still flopped.</em>',
    'A sample of 40, checked by hand', ['Matched every filter', 'Few had the problem'], ['Check the list first', 'Then rewrite the email']],
  ['build-a-b2b-list-from-the-business-not-the-label', 'Targeting', 'Build the list from the business, <em>not the label</em>',
    'Six steps, by hand', ['Start from filters', 'Industry · size · location'], ['Start from what you sell', 'Need · fit · the person who decides']],
];

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

function html([, eyebrow, headline, card, missed, found]) {
  return `<!doctype html><html><head><meta charset="utf-8">
<style>
@font-face{font-family:'Newsreader';src:url(${FONT('newsreader-latin-500-normal.woff')});font-weight:500}
@font-face{font-family:'Instrument Sans';src:url(${FONT('instrument-sans-latin-400-normal.woff')});font-weight:400}
@font-face{font-family:'Instrument Sans';src:url(${FONT('instrument-sans-latin-600-normal.woff')});font-weight:600}
*{margin:0;padding:0;box-sizing:border-box}
body{width:1600px;height:900px;overflow:hidden;background:#0D0D0C;font-family:'Instrument Sans',system-ui,sans-serif;color:#F7F3EB}
.cover{position:relative;width:1600px;height:900px;padding:96px 104px;display:grid;grid-template-columns:1fr 560px;gap:80px;align-items:center}
.glow{position:absolute;right:-180px;top:-220px;width:760px;height:760px;border-radius:50%;background:radial-gradient(circle,rgba(201,76,30,.22),transparent 65%)}
.left{position:relative;display:flex;flex-direction:column;height:100%}
.logo{height:40px;width:auto;align-self:flex-start}
.eyebrow{margin-top:auto;font-size:22px;font-weight:600;letter-spacing:.16em;text-transform:uppercase;color:#C94C1E}
h1{margin-top:22px;font-family:'Newsreader',serif;font-weight:500;font-size:84px;line-height:1.04;letter-spacing:-.02em;color:#F7F3EB}
h1 em{font-style:normal;color:#E56B2C}
.url{margin-top:auto;font-size:22px;color:#A8A294}
.card{position:relative;border:1px solid #2E2B27;border-radius:24px;background:#171614;padding:34px}
.card h2{font-size:26px;font-weight:600;color:#F7F3EB}
.row{margin-top:18px;border-radius:14px;padding:20px 22px;font-size:24px;line-height:1.35}
.miss{border:1px solid #2E2B27;color:#6F6A60}
.miss span{display:block;text-decoration:line-through;text-decoration-color:#6F6A60}
.hit{border:1.5px solid #C94C1E;background:rgba(201,76,30,.10);color:#F7F3EB}
.hit span:first-child{font-weight:600}
.hit span{display:block}
.tag{display:inline-block;margin-bottom:8px;font-size:15px;font-weight:600;letter-spacing:.12em;text-transform:uppercase}
.miss .tag{color:#6F6A60;text-decoration:none}
.hit .tag{color:#E56B2C}
</style></head><body><div class="cover"><div class="glow"></div>
<div class="left"><img class="logo" src="${LOGO}"><p class="eyebrow">${esc(eyebrow)}</p><h1>${headline}</h1><p class="url">harvin.ai/blog</p></div>
<div class="card"><h2>${esc(card)}</h2>
<div class="row miss"><b class="tag">Missed</b>${missed.map((m) => `<span>${esc(m)}</span>`).join('')}</div>
<div class="row hit"><b class="tag">Found</b>${found.map((m) => `<span>${esc(m)}</span>`).join('')}</div>
</div></div></body></html>`;
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const only = process.argv[2];
  const browser = await puppeteer.launch({ executablePath: CHROME });
  const page = await browser.newPage();
  await page.setViewport({ width: 1600, height: 900 });
  for (const c of COVERS) {
    if (only && c[0] !== only) continue;
    await page.setContent(html(c), { waitUntil: 'load', timeout: 60000 });
    await page.evaluate(() => document.fonts.ready);
    const png = await page.screenshot({ type: 'png' });
    await sharp(png).webp({ quality: 86 }).toFile(path.join(OUT, c[0] + '.webp'));
    console.log('✓', c[0]);
  }
  await browser.close();
})();
