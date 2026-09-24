import React, { useEffect, useRef, useState } from 'react';
import { Icons, IconName } from './icons';
import { ResumeDoc } from './ResumeDoc';
import { Forms } from './forms';
import type { Notify, SaveState } from './StudioApp';
import { Resume, ResumePatch, SectionId } from '@/lib/studio/types';
import { SECTIONS, SECTION_DESC, templateMeta, completeness, sectionFilled, PAPER } from '@/lib/studio/data';

/* blocks the print CSS never splits; KEEP ones stay with the block after them */
const UNSPLIT = '.d-head, .d-sec-title, .d-entry-head, .d-bullets li, .d-skill-row, .d-summary, .d-note, .d-side-skill, .d-side-line';
const KEEP = '.d-head, .d-sec-title, .d-entry-head';

/* replays the print page breaks; returns where each new page starts, in unscaled preview px */
function pageBreaks(tplEl: HTMLElement, pageH: number): number[] {
  const box = (tplEl.querySelector('.tpl-atlas > .d-body, .tpl-soren > .d-main') as HTMLElement | null) || tplEl;
  const cs = getComputedStyle(box);
  const pt = parseFloat(cs.paddingTop) || 0;
  const pb = parseFloat(cs.paddingBottom) || 0;
  const rect = tplEl.getBoundingClientRect();
  const s = rect.height / tplEl.offsetHeight || 1;
  const flow = tplEl.classList.contains('tpl-soren') ? box : tplEl;
  const blocks = Array.from(flow.querySelectorAll<HTMLElement>(UNSPLIT)).map((el) => {
    const r = el.getBoundingClientRect();
    return { top: (r.top - rect.top) / s, bottom: (r.bottom - rect.top) / s, keep: el.matches(KEEP) };
  });

  const breaks: number[] = [];
  let shift = 0;
  let page = 0;
  blocks.forEach((b, i) => {
    if (b.bottom + shift <= (page + 1) * pageH - pb) return;
    let first = i;
    while (first > 0 && blocks[first - 1].keep && blocks[first - 1].top + shift >= page * pageH) first--;
    const start = blocks[first].top;
    if (breaks.length && start <= breaks[breaks.length - 1]) return;
    page++;
    shift = page * pageH + pt - start;
    breaks.push(start);
  });
  return breaks;
}

function PreviewPane({ resume, zoom, setZoom, onClose }: {
  resume: Resume; zoom: number; setZoom: React.Dispatch<React.SetStateAction<number>>; onClose: () => void;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const docRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.62);
  const [docH, setDocH] = useState(0);
  const [breaks, setBreaks] = useState<number[]>([]);
  const page = PAPER[resume.paper];

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const fit = () => {
      const w = el.clientWidth - 64;
      setScale(Math.min(1, Math.max(0.3, w / page.w)) * zoom);
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, [zoom, page.w]);

  useEffect(() => {
    const tplEl = docRef.current?.querySelector('.tpl') as HTMLElement | null;
    if (!tplEl) return;
    const measure = () => {
      setDocH(tplEl.offsetHeight);
      setBreaks(pageBreaks(tplEl, page.h));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(tplEl);
    return () => ro.disconnect();
  }, [page.h, resume.template]);

  const tpl = templateMeta(resume.template);
  const pages = breaks.length + 1;
  return (
    <div className="preview-pane">
      <div className="preview-bar">
        <div className="preview-bar-l">
          <Icons.eye className="pv-eye" />
          <span className="pv-label">Live preview</span>
          <span className="pv-tpl">{tpl.name} · {page.label} · {pages} {pages === 1 ? 'page' : 'pages'}</span>
        </div>
        <div className="preview-bar-r">
          <div className="zoom">
            <button className="icon-btn zbtn" aria-label="Zoom out" onClick={() => setZoom((z) => Math.max(0.6, +(z - 0.1).toFixed(2)))}>–</button>
            <span className="zoom-val">{Math.round(zoom * 100)}%</span>
            <button className="icon-btn zbtn" aria-label="Zoom in" onClick={() => setZoom((z) => Math.min(1.4, +(z + 0.1).toFixed(2)))}>+</button>
          </div>
          <button className="icon-btn m-only pv-close" onClick={onClose} aria-label="Close preview"><Icons.x /></button>
        </div>
      </div>
      <div className="preview-scroll" ref={wrapRef}>
        <div className="paper-shadow" style={{ width: page.w * scale, height: Math.max(docH, page.h) * scale }}>
          <div className="paper-scale" ref={docRef} style={{ transform: `scale(${scale})`, width: page.w }}>
            <ResumeDoc resume={resume} />
          </div>
          {breaks.map((y, i) => (
            <div className="page-break" key={i} style={{ top: y * scale }}>
              <span>Page {i + 2}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function Editor({ resume, patch, notify, onBack, onExport, onTemplates, onCustomize, saveState }: {
  resume: Resume;
  patch: (p: ResumePatch) => void;
  notify: Notify;
  onBack: () => void;
  onExport: () => void;
  onTemplates: () => void;
  onCustomize: () => void;
  saveState: SaveState;
}) {
  const [active, setActive] = useState<SectionId>('personal');
  const [openMap, setOpenMap] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(
      [resume.experience[0], resume.education[0], resume.projects[0]]
        .filter(Boolean)
        .map((x) => [x!.id, true])
    )
  );
  const [zoom, setZoom] = useState(1);
  const [mobile, setMobile] = useState(false);
  const [showPreview, setShowPreview] = useState(true);
  const [railOpen, setRailOpen] = useState(false);
  const [editingTitle, setEditingTitle] = useState(false);
  const formScrollRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const onR = () => setMobile(window.innerWidth <= 1024);
    onR();
    setShowPreview(window.innerWidth > 1024);
    window.addEventListener('resize', onR);
    return () => window.removeEventListener('resize', onR);
  }, []);

  const toggle = (id: string, force?: boolean) =>
    setOpenMap((m) => ({ ...m, [id]: force !== undefined ? force : !m[id] }));
  const pickSection = (id: SectionId) => { setActive(id); if (mobile) setRailOpen(false); };
  const closeDrawers = () => { setRailOpen(false); if (mobile) setShowPreview(false); };
  const drawerOpen = mobile && (railOpen || showPreview);

  const finishTitle = () => {
    if (!resume.title.trim()) patch({ title: 'Untitled résumé' });
    setEditingTitle(false);
  };

  useEffect(() => { if (formScrollRef.current) formScrollRef.current.scrollTop = 0; }, [active]);

  const meta = SECTIONS.find((s) => s.id === active)!;
  const Form = Forms[active];
  const pct = completeness(resume);
  const idx = SECTIONS.findIndex((s) => s.id === active);
  const saveText = { saved: 'All changes saved', saving: 'Saving…', error: 'Not saved' }[saveState];

  return (
    <div className="editor">
      <header className="topbar">
        <div className="topbar-l">
          <button className="icon-btn" onClick={onBack} aria-label="Back to my résumés" title="My résumés"><Icons.arrowL /></button>
          <button className="icon-btn m-only rail-toggle" onClick={() => setRailOpen((v) => !v)} aria-label="Sections" aria-expanded={railOpen}><Icons.layers /></button>
          <div className="brand-mini d-only" aria-hidden><Icons.logo /></div>
          <div className="title-edit">
            {editingTitle ? (
              <input autoFocus className="title-input" value={resume.title} aria-label="Résumé title"
                onChange={(e) => patch({ title: e.target.value })}
                onBlur={finishTitle}
                onKeyDown={(e) => (e.key === 'Enter' || e.key === 'Escape') && e.currentTarget.blur()} />
            ) : (
              <button className="title-btn" onClick={() => setEditingTitle(true)} title="Rename">{resume.title}</button>
            )}
            <span className={'save-state' + (saveState === 'error' ? ' error' : '')} role="status">{saveText}</span>
          </div>
        </div>

        <div className="topbar-r">
          <button className="btn btn-ghost" aria-label={showPreview ? 'Hide preview' : 'Show preview'}
            onClick={() => { setShowPreview((v) => !v); if (mobile) setRailOpen(false); }}>
            {showPreview ? <Icons.eyeOff /> : <Icons.eye />}<span className="btn-label">{showPreview ? 'Hide preview' : 'Preview'}</span>
          </button>
          <button className="btn" onClick={onTemplates} aria-label="Template"><Icons.layers /><span className="btn-label">Template</span></button>
          <button className="btn" onClick={onCustomize} aria-label="Style"><Icons.sliders /><span className="btn-label">Style</span></button>
          <div className="topbar-div d-only" />
          <button className="btn btn-primary btn-lg" onClick={onExport} aria-label="Export"><Icons.download /><span className="btn-label">Export</span></button>
        </div>
      </header>

      <div className={'editor-body' + (mobile ? ' mobile' : '')}>
        {drawerOpen && <div className="ed-scrim" onClick={closeDrawers} />}
        <nav className={'rail' + (railOpen ? ' open' : '')} aria-label="Sections">
          <div className="rail-progress">
            <div className="rail-progress-top">
              <span className="eyebrow">Completion</span>
              <span className="rail-pct">{pct}%</span>
            </div>
            <div className="rail-bar"><div className="rail-bar-fill" style={{ width: pct + '%' }} /></div>
          </div>
          <div className="rail-list">
            {SECTIONS.map((s) => {
              const I = Icons[s.icon as IconName];
              const done = sectionFilled(resume, s.id);
              return (
                <button key={s.id} className={'rail-item' + (active === s.id ? ' active' : '')}
                  aria-current={active === s.id ? 'step' : undefined}
                  onClick={() => pickSection(s.id)}>
                  <span className="rail-ico"><I /></span>
                  <span className="rail-text">
                    <span className="rail-label">{s.label}</span>
                    <span className="rail-hint">{s.hint}</span>
                  </span>
                  {done && <span className="rail-done" aria-label="Done"><Icons.check /></span>}
                </button>
              );
            })}
          </div>
          <button className="btn btn-ghost rail-foot" onClick={onBack}><Icons.check /> Done editing</button>
        </nav>

        <main className="canvas" ref={formScrollRef}>
          <div className="canvas-inner view-fade" key={active}>
            <div className="canvas-head">
              <div className="canvas-eyebrow eyebrow">Section {idx + 1} of {SECTIONS.length}</div>
              <h1 className="canvas-title">{meta.label}</h1>
              <p className="canvas-desc">{SECTION_DESC[active]}</p>
            </div>
            <Form r={resume} set={patch} openMap={openMap} toggle={toggle} notify={notify} />

            <div className="canvas-nav">
              <button className="btn btn-ghost" disabled={idx === 0} aria-label={idx > 0 ? `Back: ${SECTIONS[idx - 1].label}` : 'Back'}
                onClick={() => setActive(SECTIONS[idx - 1].id)}><Icons.chevL /> {idx > 0 ? SECTIONS[idx - 1].label : ''}</button>
              {idx < SECTIONS.length - 1 ? (
                <button className="btn btn-primary" onClick={() => setActive(SECTIONS[idx + 1].id)}>
                  Next: {SECTIONS[idx + 1].label} <Icons.chevR />
                </button>
              ) : (
                <button className="btn btn-primary" onClick={onExport}><Icons.download /> Export résumé</button>
              )}
            </div>
          </div>
        </main>

        {showPreview && <PreviewPane resume={resume} zoom={zoom} setZoom={setZoom} onClose={() => setShowPreview(false)} />}
      </div>
    </div>
  );
}
