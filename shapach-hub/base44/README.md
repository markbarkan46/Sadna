# Base44 build of the hub

Live at https://shapach.base44.app (Base44 app 6ab4d7b96754ad1e552e88c8).

- `make.py` turns the draft (p_head/p_art/p_data/p_app parts) into `hub.js` + `hub.css`: the same UI, but fed by the
  FormCategory, HubForm, Profession and Professional entities, saving every change back to them.
- In the Base44 app they live in `src/hub/`, mounted by `src/pages/FormsHub.jsx` (copy here).
  Tailwind preflight is off and `src/hub` is excluded from Tailwind's content scan, so the hub's own CSS rules.
- HubForm got an optional `hubQuestions` field (full question definitions); `questions` keeps the older format.
- Links sent before the redesign (`#fill=<payload>`, incl. spoo.me short links) still open; `#f=<record id>` is the new link.
  Someone arriving by link sees only the form.
- `e2e.js URL` runs the end-to-end check (set LIVE=1 against real data: it only adds and removes a test link and contact).
