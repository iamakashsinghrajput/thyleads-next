/**
 * Renders the blog cover images (public/blogs/covers/<slug>.webp) in the
 * Harvin AI brand look: warm beige ground, black Hanken Grotesk headline,
 * one oxblood accent, and a small "label vs business" card. Grey means missed
 * or wrong; oxblood means found or right. No photos, icons or third-party logos.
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
const LOGO = 'data:image/png;base64,' + fs.readFileSync(path.join(ROOT, 'public/harvin-logo.png')).toString('base64');

/** [slug, eyebrow, headline (<em> = oxblood), card title, missed (grey) rows, found (ember) rows] */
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
@font-face{font-family:'Hanken Grotesk';src:url(${FONT('hanken-grotesk-latin-400-normal.woff')});font-weight:400}
@font-face{font-family:'Hanken Grotesk';src:url(${FONT('hanken-grotesk-latin-600-normal.woff')});font-weight:600}
*{margin:0;padding:0;box-sizing:border-box}
body{width:1600px;height:900px;overflow:hidden;background:#F7F3EB;font-family:'Hanken Grotesk',system-ui,sans-serif;color:#0D0D0C}
.cover{position:relative;width:1600px;height:900px;padding:96px 104px;display:grid;grid-template-columns:1fr 560px;gap:80px;align-items:center}
.glow{position:absolute;right:-200px;top:-240px;width:820px;height:820px;border-radius:50%;background:radial-gradient(circle,rgba(139,46,58,.13),transparent 65%)}
.left{position:relative;display:flex;flex-direction:column;height:100%}
.logo{height:40px;width:auto;align-self:flex-start}
.eyebrow{margin-top:auto;font-size:22px;font-weight:600;letter-spacing:.16em;text-transform:uppercase;color:#8B2E3A}
h1{margin-top:22px;font-weight:600;font-size:80px;line-height:1.05;letter-spacing:-.012em;color:#0D0D0C}
h1 em{font-style:normal;color:#8B2E3A}
.url{margin-top:auto;font-size:22px;color:#6E6B63}
.card{position:relative;border:1px solid #E0D7C5;border-radius:24px;background:#FDFBF6;padding:34px;box-shadow:0 18px 50px rgba(61,21,26,.10)}
.card h2{font-size:26px;font-weight:600;color:#0D0D0C}
.row{margin-top:18px;border-radius:14px;padding:20px 22px;font-size:24px;line-height:1.35}
.miss{border:1px solid #E0D7C5;color:#9A978F}
.miss span{display:block;text-decoration:line-through;text-decoration-color:#C2C0BA}
.hit{border:1.5px solid #8B2E3A;background:rgba(139,46,58,.07);color:#0D0D0C}
.hit span:first-child{font-weight:600}
.hit span{display:block}
.tag{display:inline-block;margin-bottom:8px;font-size:15px;font-weight:600;letter-spacing:.12em;text-transform:uppercase}
.miss .tag{color:#9A978F;text-decoration:none}
.hit .tag{color:#8B2E3A}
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
