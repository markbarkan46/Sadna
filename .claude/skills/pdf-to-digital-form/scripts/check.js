// usage: node check.js form.html outdir
// Opens the built form at phone and desktop width, reports page errors,
// saves full-page screenshots and a sample PDF (filled with dummy answers).
const {chromium} = require('playwright'); const fs = require('fs'); const path = require('path');
const [file, out = '.'] = process.argv.slice(2);
if (!file) { console.log('usage: node check.js form.html outdir'); process.exit(1); }
(async () => {
  const b = await chromium.launch(); let bad = 0;
  for (const w of [390, 1280]) {
    const p = await b.newPage({viewport: {width: w, height: 900}, deviceScaleFactor: 1});
    const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
    await p.goto('file://' + path.resolve(file)); await p.waitForTimeout(600);
    // fill every field with sample text so the PDF shows the real layout
    await p.evaluate(() => {
      const S = {};
      FORM.chapters.forEach(ch => {
        (ch.fields || []).forEach(f => S[f.k] = f.type === 'date' ? '2026-01-15' : f.chips ? f.chips[0] : 'טקסט לדוגמה');
        (ch.items || []).filter(i => !i.other).forEach((i, n) => { S[i.k + '_r'] = String(SCALE[n % SCALE.length].v); S[i.k + '_d'] = 'דוגמה מהכיתה'; });
        (ch.choices || []).forEach(c => S[c.k] = c.opts[0]);
        (ch.tables || []).forEach(t => S[t.k] = [t.cols.map(() => 'דוגמה'), t.cols.map(() => 'עוד שורה לדוגמה')]);
        (ch.sheets || []).forEach(s => S[s.k] = 'תשובה לדוגמה, כמה משפטים שמתארים את המצב בפועל. '.repeat(3));
      });
      localStorage.setItem(FORM.key, JSON.stringify(S));
    });
    await p.reload(); await p.waitForTimeout(1200);
    await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 600) { scrollTo(0, y); await new Promise(r => setTimeout(r, 60)); } scrollTo(0, 0); });
    await p.waitForTimeout(1200);
    await p.screenshot({path: `${out}/form_${w}.png`, fullPage: true});
    if (w === 390) {
      const data = await p.evaluate(async () => { const bl = await makePdfBlob(); return await new Promise(r => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(bl); }); });
      fs.writeFileSync(`${out}/sample.pdf`, Buffer.from(data.split(',')[1], 'base64'));
      await p.evaluate(() => localStorage.clear());
    }
    console.log(`${w}px:`, errs.length ? 'ERRORS ' + errs.join(' | ') : 'no errors'); bad += errs.length; await p.close();
  }
  await b.close(); console.log(`saved form_390.png, form_1280.png, sample.pdf in ${out}`); process.exit(bad ? 1 : 0);
})();
