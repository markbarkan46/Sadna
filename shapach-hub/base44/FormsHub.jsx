import { useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { startHub } from '@/hub/hub';
import { jsPDF } from 'jspdf';

// the hub builds PDFs with jsPDF; use the bundled copy instead of loading it from a CDN
if (typeof window !== 'undefined' && !window.jspdf) window.jspdf = { jsPDF };

// The hub UI (src/hub) renders into #app and keeps itself in sync with the shared data:
// FormCategory, HubForm, Profession and Professional.
let started = false;

export default function FormsHub() {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (started) return;
    started = true;
    (async () => {
      try {
        const E = base44.entities;
        const [cats, forms, profs, people] = await Promise.all([
          E.FormCategory.list('order', 500),
          E.HubForm.list('order', 2000),
          E.Profession.list('order', 500),
          E.Professional.list('-created_date', 2000)
        ]);
        startHub({ cats, forms, profs, people, entities: E });
      } catch (e) {
        console.error(e);
        started = false;
        setFailed(true);
      }
    })();
  }, []);

  return (
    <>
      {failed && (
        <div className="hub-failed" role="alert">
          <p>לא הצלחנו לטעון את הטפסים.</p>
          <button onClick={() => window.location.reload()}>נסו שוב</button>
        </div>
      )}
      <div id="app"></div>
      <div className="toast" id="toast" role="status"></div>
      <canvas id="pdfc" hidden></canvas>
    </>
  );
}
