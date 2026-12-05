---
name: pdf-to-digital-form
description: Turn a paper or PDF form (שאלון, טופס הפניה, טופס דיווח, שאלון הורים/מורים) into a designed digital form for שפ״ח שדרות. Hebrew RTL, mobile-first, handwriting style, dictation in every writing box, autosave, and a "שליחה" button that builds a clean A4 PDF and sends it by WhatsApp. Use whenever the user uploads a PDF/Word/image of a form, or asks to "make this form digital", "תהפוך לטופס דיגיטלי", "תבנה גרסה דיגיטלית לשאלון", "כמו שאלון ההפניה". The model is the school referral questionnaire (shefach-referral/ in the Sadna repo).
---

# From PDF form to digital form

The engine is done. It is the referral questionnaire that the user approved after many rounds of feedback. It lives in `assets/template.html`: design, animations, dictation, autosave, chapter rail, PDF and WhatsApp. **For a new form, write only a JSON config and build it.** Don't rewrite the HTML, and don't "improve" the design on your own: every detail in it is a decision the user already made.

```
assets/template.html    the engine (jsPDF and html-to-image are inline, so it works offline)
scripts/build.py        config.json → index.html, with validation
scripts/check.js        Playwright: page errors, screenshots at 390/1280, sample PDF
examples/referral.json  the full config of the referral questionnaire (7 chapters): copy from it
```

## Process

1. **Read the whole source** (for a PDF use the pdf skill: `pdftotext -layout`, and look at the page images too, since tables and checkboxes get lost in text). List every question, field, table and rating scale.
2. **Keep the original wording.** Questions, rating labels and categories stay as they are. You may add a short `hint` that encourages concrete writing ("תארו מה רואים בפועל…") and a friendly `intro` per chapter, but don't drop or merge questions without asking.
3. **Map to chapters** (one section in the original = one chapter). Pick a type per chapter (table below). Usually: identifying details → `fields`; open questions → `sheets`; a table of areas with a rating scale → `domains`.
4. **Write the config** at `<repo>/<form-name>/form.json` (start from `examples/referral.json`). Give `key` a unique name (`<form-name>-v1`) so saved answers don't mix between forms.
5. **Build:** `python3 .claude/skills/pdf-to-digital-form/scripts/build.py <form-name>/form.json <form-name>/index.html`
6. **Check:** `node .claude/skills/pdf-to-digital-form/scripts/check.js <form-name>/index.html <scratchpad>`, then look at the screenshots and at a page of the PDF (`pdftoppm -r 60 -png sample.pdf p`). Make sure there are no errors, that Hebrew text isn't cut off, and that the PDF tables are readable.
7. **Publish:** commit and push to the Sadna repo (it is served on GitHub Pages: `https://markbarkan46.github.io/Sadna/<form-name>/`). Give the user the link plus a ready-made WhatsApp share link: `https://wa.me/?text=<encodeURIComponent(title + ' ' + url)>`. If asked, publish it as an artifact too.

## Config

```jsonc
{
  "title": "Title of the page and the PDF",
  "key": "form-name-v1",                 // localStorage key, unique per form
  "nameKey": "name", "dateKey": "fillDate", // fields shown in the PDF header, footer and file name
  "pdfTitle": "…", "fileStem": "שאלון-הפניה", "fileFallback": "תלמיד", "shareText": "…",
  "hero": { "big": "Big word in a marker font", "line": "Subtitle in handwriting", "lead": "One sentence on why it's worth writing in detail",
            "notes": [["{n} פרקים","אפשר לעצור ולחזור בכל שלב"],["שמירה","אוטומטית, רק במכשיר הזה"],["PDF","נוצר בסוף ונשלח בוואטסאפ"]] },
  "scale": [ {"v":1,"t":"קושי משמעותי","hex":"#D36757","ask":"מה רואים בפועל? תנו דוגמה מהכיתה."}, … ], // only if there is a domains chapter
  "chapters": [ { "id":"details", "short":"פרטים", "title":"פרטי התלמיד/ה", "intro":"…", "type":"fields", "pdfTitle":"(optional)", … } ]
}
```

| type | content | details |
|---|---|---|
| `fields` | `fields: [{k,l,type?,mode?,ph?,chips?,wide?,span2?,today?}]` | `type`: text/tel/date/number/email. `chips: [...]` makes buttons for a single choice; an option named `אחר` opens a text field (`k+'Other'`). `span2` takes two columns, `wide` the full row, `today` fills in today's date, `mode` sets the keyboard (numeric/tel). |
| `sheets` | `sheets: [{k,q,hint?,ph?,short?,pdfQ?}]` and optionally `choices: [{k,l,opts}]` | A lined writing box that grows, with dictation. `short` makes a smaller box. `choices` adds chip buttons above the boxes. `pdfQ` replaces the question wording in the PDF. |
| `domains` | `items: [{k,n,s?,other?}]` | A rating card per area using `scale`, plus a comment box. The `ask` text of the chosen rating appears above the box. `other:true` lets the user name the area. In the PDF: a simple area / rating / comment table. |

There are 7 chapter colors (analogous hues from teal to blue) and they repeat cyclically. Rating colors come from `scale[].hex`. Keep the order warm (difficulty) to cool (strength): `#D36757 #E5AB66 #4BAAA5 #337AB0`.

## The user's design rules for forms (don't break them)

- **Light, pleasant, lively**: a light background with dots, harmony following color theory (analogous teal to blue, a warm orange accent for the hand-drawn strokes), soft animations: a scribble under the title, chapter numbers drawn in when the chapter enters the screen.
- **Handwriting font**: Amatic SC for big titles, Playpen Sans Hebrew for questions and for the text typed in the boxes, IBM Plex Sans Hebrew for small UI text.
- **Writing areas stand out from the page**: a light blue-grey background (`--bg:#E5EDF3`), white cards with a thin edge, fields with a visible border, and each writing box in a framed light tint (`#F5F9FC`) with thick notebook lines close to the text. No word counter, no full-screen mode, no "+" writing suggestions.
- **Dictation**: a mic button at the top-left corner of every writing box (he-IL).
- **Nothing extra**: no caption, logo or service line at the bottom; the last tab (send) has no number and no checklist.
- **PDF**: clean and simple to read. A heading per chapter, key-value pairs, a simple table for ratings with the rating next to the area name, no decorative lines, no footer line.
- **Mobile first**, with a sticky chapter rail that has progress meters; on desktop the same in a wider layout.
- Hebrew RTL throughout, logical CSS properties (`padding-inline`, `inset-inline-start`).

## When the form needs something the engine doesn't have

For example, a signature, a matrix table that isn't a rating, or a question that appears only under a condition. First check whether it can be expressed with the existing types (a matrix can usually become `domains` with a different `scale`; a condition can become a `hint`). If not, add a new chapter type to `assets/template.html` in the same design language: render it in the chapter-building block (next to `if (ch.type === 'domains')`), add it to `chapterKeys` and `pdfBlocks`, and validate it in `build.py`. Then rebuild `examples/referral.json` and make sure it hasn't changed (compare screenshots before and after with `check.js`).
