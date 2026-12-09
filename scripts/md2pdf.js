#!/usr/bin/env node
/* Render a brief markdown file to a styled A4 PDF.
   Usage: node scripts/md2pdf.js <input.md> <output.pdf> */
const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const [src, out] = process.argv.slice(2);
if (!src || !out) { console.error('usage: md2pdf.js <in.md> <out.pdf>'); process.exit(2); }

// pandoc gives us reliable markdown -> HTML (incl. blockquotes, emphasis, lists)
let body = execFileSync('pandoc', ['-f', 'gfm-tex_math_dollars', '-t', 'html', src], { encoding: 'utf8' });

// Promote the leading "# title" + "**date line**" into a styled masthead.
body = body.replace(
  /^<h1[^>]*>([\s\S]*?)<\/h1>\s*<p><strong>([\s\S]*?)<\/strong><\/p>/,
  (_m, title, sub) => `<h1>${title}</h1>\n<p class="subtitle">${sub}</p>`
);

const css = fs.readFileSync(path.join(__dirname, 'brief.css'), 'utf8');
const generated = new Date().toISOString().slice(0, 16).replace('T', ' ') + ' UTC';
const html = `<!doctype html><html lang="en"><head><meta charset="utf-8">
<title>${path.basename(src, '.md')}</title><style>${css}</style></head><body>
${body}
<div class="footer"><span>Prepared for Jasna Vajdič Jarc</span><span>Generated ${generated}</span></div>
</body></html>`;

(async () => {
  const tmp = path.join(require('os').tmpdir(), `brief-${Date.now()}.html`);
  fs.writeFileSync(tmp, html, 'utf8');
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    await page.goto('file://' + tmp, { waitUntil: 'load' });
    await page.pdf({
      path: out, format: 'A4', printBackground: true,
      displayHeaderFooter: true, headerTemplate: '<div></div>',
      footerTemplate: '<div style="width:100%;font:7pt \'Helvetica Neue\',Arial;color:#8a8a8a;padding:0 16mm;text-align:right;">'
        + '<span class="pageNumber"></span> / <span class="totalPages"></span></div>',
      margin: { top: '18mm', bottom: '20mm', left: '16mm', right: '16mm' },
    });
  } finally { await browser.close(); fs.unlinkSync(tmp); }
  const kb = (fs.statSync(out).size / 1024).toFixed(0);
  console.log(`wrote ${out} (${kb} KB)`);
})();
