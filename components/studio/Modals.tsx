import React, { useEffect, useId, useRef, useState } from 'react';
import { Icons, IconName } from './icons';
import { ResumeDoc } from './ResumeDoc';
import type { Notify } from './StudioApp';
import { Resume, ResumePatch, TemplateId, FontChoice, PaperSize } from '@/lib/studio/types';
import { TEMPLATES, ACCENTS, templateMeta, PAPER } from '@/lib/studio/data';
import { exportDocx, fileBase } from '@/lib/studio/export';

function Modal({ children, onClose, wide, side }: {
  children: (titleId: string) => React.ReactNode; onClose: () => void; wide?: boolean; side?: boolean;
}) {
  const titleId = useId();
  const boxRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && closeRef.current();
    window.addEventListener('keydown', k);
    const prev = document.activeElement as HTMLElement | null;
    boxRef.current?.focus();
    return () => { window.removeEventListener('keydown', k); prev?.focus?.(); };
  }, []);
  return (
    <div className={'scrim' + (side ? ' scrim-side' : '')} onClick={onClose}>
      <div ref={boxRef} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby={titleId}
        className={'modal' + (wide ? ' modal-wide' : '') + (side ? ' modal-side' : '')}
        onClick={(e) => e.stopPropagation()}>
        {children(titleId)}
      </div>
    </div>
  );
}

const ModalHead = ({ eyebrow, title, titleId, onClose }: { eyebrow: string; title: string; titleId: string; onClose: () => void }) => (
  <div className="modal-head">
    <div>
      <div className="eyebrow">{eyebrow}</div>
      <h2 className="modal-title" id={titleId}>{title}</h2>
    </div>
    <button className="icon-btn" onClick={onClose} aria-label="Close"><Icons.x /></button>
  </div>
);

function GThumb({ resume }: { resume: Resume }) {
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.26);
  const w = PAPER[resume.paper].w;
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const fit = () => setScale(el.clientWidth / w);
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, [w]);
  return (
    <div className="gthumb-scale" ref={ref} aria-hidden>
      <div className="gthumb-doc" style={{ transform: `scale(${scale})`, width: w }}>
        <ResumeDoc resume={resume} />
      </div>
    </div>
  );
}

export function TemplateGallery({ resume, onPick, onClose }: {
  resume: Resume; onPick: (t: TemplateId) => void; onClose: () => void;
}) {
  const [sel, setSel] = useState<TemplateId>(resume.template);
  return (
    <Modal onClose={onClose} wide>
      {(titleId) => (
        <>
          <ModalHead eyebrow="Choose a look" title="Templates" titleId={titleId} onClose={onClose} />
          <div className="gallery">
            {TEMPLATES.map((t) => (
              <button key={t.id} className={'gcard' + (sel === t.id ? ' sel' : '')} onClick={() => setSel(t.id)}
                aria-pressed={sel === t.id} aria-label={`${t.name}, ${t.family}. ${t.desc}`}>
                <div className="gcard-thumb">
                  <GThumb resume={{ ...resume, template: t.id }} />
                  {sel === t.id && <span className="gcard-check"><Icons.check /></span>}
                </div>
                <div className="gcard-meta">
                  <div className="gcard-name">{t.name}</div>
                  <div className="gcard-fam">{t.family}</div>
                  <div className="gcard-desc">{t.desc}</div>
                </div>
              </button>
            ))}
          </div>
          <div className="modal-foot">
            <span className="modal-foot-note">{TEMPLATES.length} templates · switch anytime without losing content</span>
            <div className="modal-foot-btns">
              <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
              <button className="btn btn-primary" onClick={() => onPick(sel)}><Icons.check /> Use {templateMeta(sel).name}</button>
            </div>
          </div>
        </>
      )}
    </Modal>
  );
}

export function StylePanel({ resume, set, onClose }: {
  resume: Resume; set: (patch: ResumePatch) => void; onClose: () => void;
}) {
  return (
    <Modal onClose={onClose} side>
      {(titleId) => (
        <>
          <ModalHead eyebrow="Customize" title="Style" titleId={titleId} onClose={onClose} />
          <div className="style-body">
            <div className="style-group">
              <div className="style-label">Accent colour</div>
              <div className="swatches">
                {ACCENTS.map((a) => (
                  <button key={a.id} className={'swatch' + (resume.accent === a.id ? ' sel' : '')}
                    onClick={() => set({ accent: a.id })} aria-pressed={resume.accent === a.id}>
                    <span className="swatch-dot" style={{ background: a.value }}>{resume.accent === a.id && <Icons.check />}</span>
                    <span className="swatch-name">{a.label}</span>
                  </button>
                ))}
              </div>
            </div>
            <div className="style-group">
              <div className="style-label">Body typeface</div>
              <div className="seg">
                <button className={'seg-btn' + (resume.font === 'serif' ? ' on' : '')} aria-pressed={resume.font === 'serif'}
                  onClick={() => set({ font: 'serif' as FontChoice })}>
                  <span className="seg-serif">Aa</span> Serif <em>Editorial</em>
                </button>
                <button className={'seg-btn' + (resume.font === 'sans' ? ' on' : '')} aria-pressed={resume.font === 'sans'}
                  onClick={() => set({ font: 'sans' as FontChoice })}>
                  <span className="seg-sans">Aa</span> Sans <em>Modern</em>
                </button>
              </div>
            </div>
          </div>
          <div className="modal-foot">
            <span className="modal-foot-note">Changes apply live</span>
            <button className="btn btn-primary" onClick={onClose}>Done</button>
          </div>
        </>
      )}
    </Modal>
  );
}

const FMTS: { id: 'pdf' | 'docx'; name: string; icon: IconName; desc: string }[] = [
  { id: 'pdf', name: 'PDF', icon: 'download', desc: 'Looks exactly like the preview, with real text ATS software can read.' },
  { id: 'docx', name: 'Word (DOCX)', icon: 'doc', desc: 'Plain, editable layout for Word and Google Docs.' },
];

export function ExportModal({ resume, set, onPdf, onClose, onToast }: {
  resume: Resume; set: (patch: ResumePatch) => void; onPdf: () => void; onClose: () => void; onToast: Notify;
}) {
  const [fmt, setFmt] = useState<'pdf' | 'docx'>('pdf');
  const [phase, setPhase] = useState<'config' | 'working' | 'done'>('config');
  const tpl = templateMeta(resume.template);

  const run = async () => {
    if (fmt === 'pdf') { onPdf(); return; }
    setPhase('working');
    try {
      await exportDocx(resume);
      setPhase('done');
    } catch (err) {
      console.error('Export failed:', err);
      onToast('Export failed. Please try again.');
      setPhase('config');
    }
  };

  return (
    <Modal onClose={onClose}>
      {(titleId) => (
        <>
          <ModalHead eyebrow="Download" title="Export résumé" titleId={titleId} onClose={onClose} />

          {phase === 'done' ? (
            <div className="export-done">
              <div className="export-check"><Icons.check /></div>
              <h3>Your DOCX is ready</h3>
              <p>{fileBase(resume)}.docx · {PAPER[resume.paper].label}</p>
              <div className="export-done-btns">
                <button className="btn" onClick={() => setPhase('config')}>Export another format</button>
                <button className="btn btn-primary" onClick={onClose}><Icons.check /> Done</button>
              </div>
            </div>
          ) : (
            <>
              <div className="export-body">
                <div className="export-formats" role="radiogroup" aria-label="Format">
                  {FMTS.map((f) => {
                    const I = Icons[f.icon];
                    return (
                      <button key={f.id} className={'fmt' + (fmt === f.id ? ' sel' : '')} onClick={() => setFmt(f.id)}
                        role="radio" aria-checked={fmt === f.id}>
                        <span className="fmt-ico"><I /></span>
                        <span className="fmt-text">
                          <span className="fmt-name">{f.name}</span>
                          <span className="fmt-desc">{f.desc}</span>
                        </span>
                        <span className="fmt-radio">{fmt === f.id && <span />}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="export-opts">
                  <div className="opt-row">
                    <span className="opt-label">Paper size</span>
                    <div className="seg seg-sm" role="radiogroup" aria-label="Paper size">
                      {(Object.keys(PAPER) as PaperSize[]).map((p) => (
                        <button key={p} className={'seg-btn' + (resume.paper === p ? ' on' : '')} onClick={() => set({ paper: p })}
                          role="radio" aria-checked={resume.paper === p}>{PAPER[p].label}</button>
                      ))}
                    </div>
                  </div>
                  {fmt === 'pdf' && (
                    <p className="export-note">
                      Your browser’s print window opens next. Choose <strong>Save as PDF</strong> as the destination.
                    </p>
                  )}
                  {!tpl.atsSafe && (
                    <p className="export-note warn">
                      {tpl.name} uses two columns, which some ATS software reads out of order. For online applications, a single-column template is safer.
                    </p>
                  )}
                </div>
              </div>

              <div className="modal-foot">
                <span className="modal-foot-note">{tpl.name} template</span>
                <button className={'btn btn-primary btn-lg' + (phase === 'working' ? ' loading' : '')} onClick={run} disabled={phase === 'working'}>
                  {phase === 'working'
                    ? <><span className="spinner" /> Generating…</>
                    : <><Icons.download /> {fmt === 'pdf' ? 'Save as PDF' : 'Download DOCX'}</>}
                </button>
              </div>
            </>
          )}
        </>
      )}
    </Modal>
  );
}
