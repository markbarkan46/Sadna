// Word versions of the five שפ״ח forms, laid out like the PDFs: fill on a computer or print.
const fs = require('fs');
const D = require('docx');
const { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, BorderStyle, ShadingType,
  AlignmentType, ImageRun, Header, Footer, PageNumber, CheckBox, VerticalAlign, TableLayoutType, HeightRule } = D;

const IMG = __dirname + '/img/';
const FONT = 'Arial';
const INK = '1F2A37', MUTED = '5B6472', ACC = '2E6B5E', BAND = 'EEF3F1', LINE = 'A9B1BA', GRID = '8C96A0';
const W = 9638;                       // A4 text width with 2 cm margins (DXA)
const NONE = { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' };
const NOB = { top: NONE, bottom: NONE, left: NONE, right: NONE, insideHorizontal: NONE, insideVertical: NONE };
const G = { style: BorderStyle.SINGLE, size: 4, color: GRID };
const GRIDB = { top: G, bottom: G, left: G, right: G, insideHorizontal: G, insideVertical: G };

const run = (t, o = {}) => new TextRun({ text: t, font: FONT, rightToLeft: true, size: o.size || 21, bold: o.bold, color: o.color || INK, italics: o.it });
const P = (kids, o = {}) => new Paragraph({ bidirectional: true, alignment: o.align || AlignmentType.START, children: Array.isArray(kids) ? kids : [kids],
  spacing: { before: o.before ?? 0, after: o.after ?? 0, line: o.line, lineRule: o.rule }, keepNext: o.keepNext, keepLines: o.keepLines,
  border: o.border, shading: o.shading, indent: o.indent });
// a writing line: an empty paragraph with a bottom rule, tall enough to type or write on
const wline = (o = {}) => P([run('', { size: 22 })], { line: 420, rule: 'atLeast', border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: LINE, space: 2 }, between: { style: BorderStyle.SINGLE, size: 4, color: LINE, space: 2 } }, keepNext: o.keepNext });
const lines = (n) => Array.from({ length: n }, (_, i) => wline({ keepNext: i < 1 }));
const q = (t, o = {}) => P([run(t, { bold: true, size: 21 })], { before: o.before ?? 220, after: 40, keepNext: true });
const hint = t => P([run(t, { size: 18, color: MUTED })], { after: 60, keepNext: true });
const sec = t => P([run(t, { bold: true, size: 25 })], { before: 320, after: 120, keepNext: true, shading: { type: ShadingType.CLEAR, fill: BAND, color: 'auto' },
  border: { right: { style: BorderStyle.SINGLE, size: 24, color: ACC, space: 6 } }, indent: { right: 120 } });
const box = () => new CheckBox({ checked: false, checkedState: { value: '2612' }, uncheckedState: { value: '2610' } });
const SCALE = 'סולם דירוג   1 – קושי משמעותי  |  2 – קושי בינוני  |  3 – תקין  |  4 – מעל הממוצע';

const cell = (children, w, o = {}) => new TableCell({ children, width: { size: w, type: WidthType.DXA }, borders: o.borders,
  shading: o.fill ? { type: ShadingType.CLEAR, fill: o.fill, color: 'auto' } : undefined, verticalAlign: o.va || VerticalAlign.TOP,
  margins: { top: o.mt ?? 80, bottom: o.mb ?? 80, left: 110, right: 110 } });
const table = (widths, rows, borders = GRIDB) => new Table({ visuallyRightToLeft: true, width: { size: W, type: WidthType.DXA }, columnWidths: widths,
  layout: TableLayoutType.FIXED, borders, rows });

// identifying details: three columns, label above a writing line (like the PDF)
function fields(rows) {
  const w = [3212, 3213, 3213];
  return table(w, rows.map(r => new TableRow({ cantSplit: true, children: r.map((l, i) => cell([
    P([run(l, { bold: true, size: 17, color: MUTED })]), wline()], w[i], { borders: NOB, mt: 60, mb: 120 })) })), NOB);
}
// a rating table: area (with its examples) | rating 1–4 | details
function rating(items) {
  const w = [3500, 2500, 3638];
  const head = new TableRow({ tableHeader: true, children: ['תחום', 'דירוג', 'פירוט'].map((t, i) => cell([P([run(t, { bold: true, size: 19 })], { align: i ? AlignmentType.CENTER : AlignmentType.START })], w[i], { fill: 'F3F5F7' })) });
  const rows = items.map(([n, s]) => new TableRow({ cantSplit: true, height: { value: 900, rule: HeightRule.ATLEAST }, children: [
    cell([P([run(n, { bold: true, size: 20 })]), ...(s ? [P([run(s, { size: 17, color: MUTED })], { before: 20 })] : [])], w[0]),
    cell([P([1, 2, 3, 4].flatMap(v => [box(), run(` ${v}  `, { size: 19 })]), { align: AlignmentType.CENTER })], w[1], { va: VerticalAlign.CENTER }),
    cell([P([run('', { size: 20 })])], w[2])] }));
  return [P([run(SCALE, { size: 17, color: MUTED })], { after: 80, keepNext: true }), table(w, [head, ...rows])];
}
// a list table with empty rows (interventions, meetings) or named rows (parents)
function grid(cols, rows, widths, rowH = 760) {
  const head = new TableRow({ tableHeader: true, children: cols.map((t, i) => cell([P([run(t, { bold: true, size: 19 })])], widths[i], { fill: 'F3F5F7' })) });
  const body = rows.map(name => new TableRow({ cantSplit: true, height: { value: rowH, rule: HeightRule.ATLEAST },
    children: cols.map((_, i) => cell([P([run(i === 0 && name ? name : '', { bold: !!name, size: 20 })])], widths[i])) }));
  return table(widths, [head, ...body]);
}
// a question answered by ticking one option
function choice(label, opts) {
  return P([run(label + '     ', { bold: true, size: 21 }), ...opts.flatMap(o => [box(), run(' ' + o + '      ', { size: 21 })])], { before: 160, after: 80, keepNext: true });
}

function doc(spec) {
  const logo = (f, w, h) => new ImageRun({ type: 'png', data: fs.readFileSync(IMG + f), transformation: { width: w, height: h } });
  const logos = table([3212, 3213, 3213], [new TableRow({ children: [
    cell([P([logo('emblem.png', 38, 61)], { align: AlignmentType.START })], 3212, { borders: NOB, va: VerticalAlign.CENTER }),
    cell([P([logo('shapach.png', 108, 49)], { align: AlignmentType.CENTER })], 3213, { borders: NOB, va: VerticalAlign.CENTER }),
    cell([P([logo('sderot.png', 92, 52)], { align: AlignmentType.END })], 3213, { borders: NOB, va: VerticalAlign.CENTER })] })], NOB);
  const rule = P([run('')], { border: { bottom: { style: BorderStyle.SINGLE, size: 8, color: INK, space: 1 } }, after: 60 });
  const runHead = table([4819, 4819], [new TableRow({ children: [
    cell([P([run(spec.short, { size: 17, color: MUTED })])], 4819, { borders: NOB }),
    cell([P([run('שם התלמיד/ה: ______________________', { size: 17, color: MUTED })], { align: AlignmentType.END })], 4819, { borders: NOB })] })], NOB);
  const foot = table([4819, 4819], [new TableRow({ children: [
    cell([P([run('השירות הפסיכולוגי החינוכי · שדרות', { size: 16, color: MUTED })])], 4819, { borders: { top: G, bottom: NONE, left: NONE, right: NONE } }),
    cell([new Paragraph({ alignment: AlignmentType.LEFT, children: [new TextRun({ children: [PageNumber.CURRENT, ' / ', PageNumber.TOTAL_PAGES], font: FONT, size: 16, color: MUTED })] })], 4819, { borders: { top: G, bottom: NONE, left: NONE, right: NONE } })] })], NOB);
  const body = [
    P([run(spec.title, { bold: true, size: 44 })], { before: 120, after: 20 }),
    P([run(spec.sub, { size: 24, color: MUTED })], { after: 120 }),
    ...(spec.intro || []).map(t => P([run(t, { size: 19, color: INK })], { after: 40 })),
    ...spec.body.flat(),
    ...(spec.thanks ? [P([run(spec.thanks, { bold: true, size: 22 })], { before: 360, align: AlignmentType.CENTER })] : [])];
  return new Document({
    creator: 'השירות הפסיכולוגי החינוכי שדרות', title: spec.title + ' ' + spec.sub,
    styles: { default: { document: { run: { font: FONT, size: 21, rightToLeft: true } } } },
    sections: [{
      properties: { titlePage: true, page: { size: { width: 11906, height: 16838 }, margin: { top: 1000, bottom: 1000, left: 1134, right: 1134, header: 500, footer: 450 } } },
      headers: { first: new Header({ children: [logos, rule] }), default: new Header({ children: [runHead] }) },
      footers: { first: new Footer({ children: [foot] }), default: new Footer({ children: [foot] }) },
      children: body }] });
}

/* ---------------- the five forms ---------------- */
const DET = [['שם התלמיד/ה', 'תעודת זהות', 'תאריך לידה'], ['מין התלמיד/ה', 'ארץ לידה', 'תאריך עלייה'], ['שם האם', 'שם האב', 'מצב משפחתי'],
  ['טלפון הורה', 'כתובת מגורים', 'מסגרת חינוכית וכיתה'], ['תאריך מילוי שאלון', 'שם ותפקיד ממלא השאלון', 'תקופת ההיכרות עם התלמיד/ה']];
const parentsBlock = (you) => [sec('קשר ומעורבות ההורים'),
  choice('קשר עם ההורים', ['שוטף', 'לפי הצורך', 'מועט']), choice('מידת שיתוף הפעולה של ההורים', ['גבוהה', 'חלקית', 'יש קושי']),
  q('אנא פרטו'), ...lines(3), q('עמדת ההורים לגבי קשיי התלמיד וההפניה לאבחון בשפ"ח'), ...lines(3),
  sec('מענים וציפיות'), q(`מה חשוב ${you} שהאבחון יברר?`), ...lines(4), q(`מידע נוסף שחשוב ${you} לשתף`), ...lines(4)];

const forms = {
  'שאלון ביה״ס להפניה לאבחון': { title: 'שאלון ביה"ס', sub: 'להפניה לאבחון פסיכולוגי בשפ"ח', short: 'שאלון ביה"ס', thanks: 'תודה על שיתוף הפעולה!', body: [
    sec('פרטי התלמיד/ה'), fields(DET),
    q('סיבת הפניה לאבחון - מהו הקושי המרכזי ומתי הופיע?', { before: 280 }), ...lines(7),
    q('תחומי עניין, חוזקות וכוחות של הילד/ה'), ...lines(7),
    sec('תפקוד לימודי'), ...rating([['קריאה', '(קצב, דיוק, שטף)'], ['הבנת הנקרא', '(איתור פרטים, מסר סמוי ומסקנות)'], ['כתיבה', '(כתב יד, שגיאות כתיב, ניסוח, העתקה, התארגנות בדף)'],
      ['חשבון', '(שליטה בפעולות בסיסיות, בעיות מילוליות)'], ['הבנה כללית', '(הוראות, סיטואציות חברתיות)'], ['הבעה בע"פ ושפה', ''], ['אחר', '']]),
    sec('תלמידאות, קשב ונוכחות'), ...rating([['תלמידאות', '(הוצאת ציוד, התארגנות לשיעור, השתתפות בשיעור, הכנת ש"ב)'], ['נוכחות', '(איחורים וחיסורים)'],
      ['קשב', '(מוסחות, תזזיתיות, חולמנות). ציינו אם מאובחן ומטופל תרופתית'], ['צורך בתיווך בלמידה בכיתה', ''], ['צורך בתיווך והתאמות במבחנים', 'נא לציין איזה התאמות ניתנו ואילו סייעו'], ['אחר', '']]),
    sec('תפקוד רגשי וחברתי'), ...rating([['חברתי', 'קשרים עם בני הגיל, השתלבות בפעילות חברתיות, הבנת סיטואציות חברתיות.'], ['רגשי והתנהגותי', 'וויסות רגשי, התמודדות עם תסכול, קבלת סמכות וגבולות, פניה לעזרה.'],
      ['אבחנות קיימות או סימפטומים בנוגע למצב הבטחוני ואירועי ה-7/10', '(חרדה, פוסט טראומה)'], ['אחר', '']]),
    ...parentsBlock('לכם')] },

  'שאלון גננת להפניה לאבחון': { title: 'שאלון גננת', sub: 'להפניה לאבחון פסיכולוגי בשפ"ח', short: 'שאלון גננת', thanks: 'תודה על שיתוף הפעולה!', body: [
    sec('פרטי התלמיד/ה'), fields(DET),
    q('סיבת הפניה לאבחון - מהו הקושי המרכזי ומתי הופיע?', { before: 280 }), ...lines(5),
    q('תחומי עניין, חוזקות וכוחות של הילד/ה'), ...lines(4),
    q('האם ישנן אבחנות קיימות? אם כן, ע"י מי ניתנו?'), ...lines(2),
    q("האם הילד/ה מטופל/ת פרא רפואית? (קלינאית תקשורת, ריפוי בעיסוק וכו')"), ...lines(2),
    q('האם ישנו קושי בביקור סדיר? (איחורים, חיסורים)'), ...lines(2),
    sec('תפקוד לימודי'), ...rating([['תקשורת ושפה', '(הבנת הוראות, יכולת הבעה, אוצר מילים, מובנות דיבור)'], ['מוטוריקה גסה', '(ריצה, קפיצה, טיפוס)'], ['מוטוריקה עדינה', '(ציור וצביעה, אחיזת עיפרון, גזירה)'],
      ['קוגניציה', '(הכרות עם מושגי יסוד)'], ['משחק', '(דמיוני, חזרתי, מובנה)'], ['אחר', '']]),
    sec('הרגלים וקשב'), ...rating([['הרגלים', '(ישיבה במפגש, התמדה בפעילויות, השתתפות במפגש)'], ['עצמאות', '(שירותים, אכילה)'], ['קשב', '(מוסחות, תזזיתיות, חולמנות). ציינו אם מאובחן ומטופל תרופתית'],
      ['מעברים בין פעילויות', ''], ['פרידה מההורה', ''], ['אחר', '']]),
    sec('תפקוד רגשי וחברתי'), ...rating([['חברתי', 'קשרים עם בני הגיל, השתלבות במשחק, הבנת סיטואציות חברתיות וחוקים, יוזמה חברתית.'], ['רגשי והתנהגותי', 'וויסות רגשי, התמודדות עם תסכול, קבלת סמכות וגבולות, פניה לעזרה'],
      ['אבחנות קיימות ו/או סימפטומים בשל מצב בטחוני ואירועי ה-7/10', '(חרדה, פוסט טראומה)'], ['אחר', '']]),
    ...parentsBlock('לך')] },

  'שאלון הורים להפניה לאבחון': { title: 'שאלון הורים', sub: 'להפניה לאבחון פסיכולוגי בשירות הפסיכולוגי חינוכי (שפ"ח)', short: 'שאלון הורים', thanks: 'תודה על שיתוף הפעולה',
    intro: ['הורים יקרים, מטרת השאלון היא להבין את התפתחות ילדכם, מוקדי הכוח והקושי שלו, תפקודו וצרכיו.', 'המידע חסוי ויועבר לגורם המאבחן בלבד.', 'מילוי הטופס אינו מהווה הסכמה לאבחון או להעברת המידע לגורם אחר.'],
    body: [
    sec('פרטי התלמיד/ה'), fields([...DET.slice(0, 3), ['טלפון הורה', 'כתובת מגורים', 'מסגרת חינוכית (ציינו גם כיתה)']]),
    q('סיבת הפניה לאבחון - מהו הקושי המרכזי ומתי הופיע?', { before: 280 }), ...lines(6),
    q('תחומי חוזק וכוחות של הילד'), ...lines(5),
    sec('רקע משפחתי'), grid(['הורה', 'שנת לידה', 'שנת עלייה וארץ עלייה', 'השכלה', 'עיסוק', 'הערה'], ['אם', 'אב'], [1100, 1300, 2000, 1600, 1700, 1938], 820),
    q('עם מי הילד/ה מתגורר/ת? מספר האחים במשפחה?'), ...lines(3),
    q('האם ישנם אחים המאובחנים עם לקויות למידה / הפרעת קשב?'), ...lines(3),
    q('השפה המדוברת בבית?'), ...lines(2),
    q('האם בשנה האחרונה חלו שינויים משמעותיים בהרכב המשפחה או במגורים?'), ...lines(3),
    q('האם ילדכם בריא בדרך כלל? האם מרכיב משקפיים / מטופל תרופתית באופן קבוע?'), ...lines(3),
    sec('היריון, לידה ובריאות והתפתחות מוקדמת (גילאי 0-3)'), choice('האם ההריון והלידה היו תקינים?', ['כן', 'לא']), ...lines(2),
    q('שינה, אכילה וגמילה - האם היו קשיים בתחומים אלה? (במעבר למוצקים, בררנות באכילה, קשיי הירדמות, גמילה ממושכת)?'), ...lines(4),
    q('האם ידוע על עיכובים התפתחותיים בשנות הילדות (שפתיים / מוטוריים)?'), ...lines(4),
    q('האם טופל בטיפול רגשי / ריפוי בעיסוק / קלינאית תקשורת / כל טיפול פרא רפואי אחר'), ...lines(4),
    sec('הסתגלות למסגרות חינוכיות'),
    q('באיזה גיל נכנס לראשונה למסגרת חינוכית וכיצד הייתה ההסתגלות למסגרות השונות והמעבר בין המסגרות (פרידה מההורים, יצירת קשר עם הצוות, שינויים)'), ...lines(4),
    q("כיצד היה המעבר לכיתה א'? (חברתי, רגשי ולימודי)"), ...lines(4),
    q('האם היו קשיים מתמשכים בהגעה למסגרת החינוכית, בהשתתפות בפעילויות או בהסתגלות לשגרה?'), ...lines(4),
    sec('תפקוד רגשי וחברתי'),
    q('כיצד ילדכם מגיב לתסכול, כשלון, ביקורת או שינוי? האם ישנן דאגות, פחדים או התפרצויות?'), ...lines(3),
    q('מה עוזר לילדכם להירגע? למי הוא פונה בשעת קושי?'), ...lines(3),
    q('האם יודע ליזום ולשמר קשרים חברתיים? האם מצליח להשתלב בפעילויות חברתיות?'), ...lines(3),
    q('האם ישנם חברים קבועים וקרובים?'), ...lines(2),
    q('האם משתתף בחוג / תנועת נוער / פעילות קבועה אחה"צ?'), ...lines(2),
    q('מה התחביבים ותחומי העניין שלו?'), ...lines(2),
    sec('למידה ותפקוד בביה"ס'),
    q('באילו תחומי למידה ישנו קושי (קריאה, כתיבה, חשבון, אנגלית, הבנת הוראות)?'), ...lines(3),
    q('האם ישנם מקצועות / תחומים שקלים לו יותר?'), ...lines(3),
    q('מה טיב הקשר עם המחנכת וביה"ס?'), ...lines(3),
    q('האם בבית מצליח להתארגן ללמידה, להכין ש"ב, ללמוד למבחנים? האם זקוק לעזרתכם לשם כך?'), ...lines(3),
    q('האם הוא מוסח בקלות / חולמני / תזזיתי?'), ...lines(3),
    q('עד כמה ילדכם עצמאי בהתאם לגילו?'), ...lines(3),
    sec('השפעת המצב הבטחוני'),
    q('לפני ה-7/10/23 - האם החשיפה למצב הבטחוני בעיר השפיעה על ילדכם? אם כן, כיצד? האם טופל בשל כך? (בביה"ס, קופ"ח, חוסן, שפ"ח, פרטי)'), ...lines(3),
    q("מאז ה-7/10/23 - האם חלו שינויים בתפקוד ילדכם (שינה, הגעה למסגרת, חרדות, קשיים חברתיים, לימודיים וכו')"), ...lines(3),
    q("האם אובחן וטופל אחרי 7/10 (ע\"י פסיכולוג, פסיכיאטר, חוסן וכו')?"), ...lines(3),
    q('כיצד חווה את הפינוי? האם השתתף במרכזי הלמידה?'), ...lines(3),
    sec('מענים וציפיות'),
    q('מה ניסיתם בבית או בשיתוף ביה"ס כדי לסייע? האם זה עזר? (שיעורים פרטיים, טיפול רגשי)'), ...lines(3),
    q('מה חשוב לכם שהאבחון יברר ומה המענים שהייתם רוצים עבור ילדכם?'), ...lines(3),
    q('מידע נוסף שחשוב לכם לשתף'), ...lines(3)] },
};
const interv = (place, short, hintText) => ({ title: `טופס מעקב התערבויות – ${place}`, sub: '', short, thanks: 'תודה על שיתוף הפעולה!', body: [
  sec('פרטי התלמיד/ה'), fields(DET),
  sec('התערבויות שהתקיימו עד כה'), hint(hintText), grid(['תאריך', 'סוג ההתערבות', 'פירוט ותוצאות'], Array(7).fill(''), [1500, 2900, 5238], 900),
  sec('שיחות אישיות (מחנך.ת, יועץ.ת, אחר)'), grid(['תאריך', 'תוכן', 'סיכום והחלטות'], Array(3).fill(''), [1500, 4069, 4069], 900),
  sec('ביקור בית'), grid(['תאריך', 'תוכן', 'סיכום והחלטות'], Array(2).fill(''), [1500, 4069, 4069], 900),
  sec('פגישות עם ההורים'), grid(['תאריך', 'תוכן ומשתתפים', 'סיכום והחלטות'], Array(3).fill(''), [1500, 4069, 4069], 900),
  sec('הערות נוספות'), ...lines(4)] });
forms['טופס מעקב התערבויות ביה״ס'] = interv('ביה"ס', 'טופס מעקב התערבויות – ביה"ס', 'במסגרת הכיתה (שעות שילוב, פרטני, למידה בקבוצה קטנה, תכניות התערבות ספציפיות, מערכת מותאמת, קבוצה רגשית, טיפול רגשי פרטני)');
forms['טופס מעקב התערבויות גן'] = interv('גן', 'טופס מעקב התערבויות – גן', 'במסגרת הגן (שעות שילוב, פרטני, למידה בקבוצה קטנה, תכניות התערבות ספציפיות, קבוצה רגשית, טיפול רגשי פרטני)');

(async () => {
  const out = process.argv[2] || __dirname + '/word';
  fs.mkdirSync(out, { recursive: true });
  for (const [name, spec] of Object.entries(forms)) {
    if (!spec.sub) spec.sub = '';
    fs.writeFileSync(`${out}/${name}.docx`, await Packer.toBuffer(doc(spec)));
    console.log('wrote', name);
  }
})();
