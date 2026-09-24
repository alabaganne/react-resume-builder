import React, { useEffect, useRef, useState } from 'react';
import { Icons } from './icons';
import { ResumeDoc } from './ResumeDoc';
import { Resume } from '@/lib/studio/types';
import { templateMeta, completeness, fmtAgo, greeting, PAPER } from '@/lib/studio/data';

function Thumb({ resume }: { resume: Resume }) {
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.3);
  const page = PAPER[resume.paper];
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const fit = () => setScale(el.clientWidth / page.w);
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, [page.w]);
  return (
    <div className="thumb" ref={ref} style={{ height: page.h * scale }} aria-hidden>
      <div className="thumb-scale" style={{ transform: `scale(${scale})`, width: page.w }}>
        <ResumeDoc resume={resume} />
      </div>
    </div>
  );
}

function ResumeCard({ resume, onOpen, onDuplicate, onDelete, onExport }: {
  resume: Resume; onOpen: () => void; onDuplicate: () => void; onDelete: () => void; onExport: () => void;
}) {
  const [menu, setMenu] = useState(false);
  const tpl = templateMeta(resume.template);
  const pct = completeness(resume);

  useEffect(() => {
    if (!menu) return;
    const k = (e: KeyboardEvent) => e.key === 'Escape' && setMenu(false);
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [menu]);

  const pick = (fn: () => void) => () => { setMenu(false); fn(); };

  return (
    <div className={'rc' + (menu ? ' menu-open' : '')}>
      <button className="rc-thumb" onClick={onOpen} aria-label={`Open ${resume.title}`}>
        <Thumb resume={resume} />
        <span className="rc-open" aria-hidden>Open editor <Icons.arrowR /></span>
      </button>
      <div className="rc-meta">
        <div className="rc-meta-l">
          <div className="rc-title">{resume.title}</div>
          <div className="rc-sub">
            <span>{tpl.name}</span>
            <span className="rc-dot" />
            <span>Edited {fmtAgo(resume.updatedAt)}</span>
          </div>
        </div>
        <div className="rc-menu-wrap">
          <button className="icon-btn" onClick={() => setMenu((v) => !v)}
            aria-label={`More actions for ${resume.title}`} aria-haspopup="menu" aria-expanded={menu}>
            <Icons.dots />
          </button>
          {menu && (
            <>
              <div className="menu-scrim" onClick={() => setMenu(false)} />
              <div className="menu" role="menu">
                <button role="menuitem" onClick={pick(onOpen)}><Icons.briefcase /> Open</button>
                <button role="menuitem" onClick={pick(onExport)}><Icons.download /> Export</button>
                <button role="menuitem" onClick={pick(onDuplicate)}><Icons.copy /> Duplicate</button>
                <div className="menu-div" />
                <button role="menuitem" className="menu-danger" onClick={pick(onDelete)}><Icons.trash /> Delete</button>
              </div>
            </>
          )}
        </div>
      </div>
      <div className="rc-foot">
        <div className="rc-progress" role="progressbar" aria-label="Completion" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
          <div style={{ width: pct + '%' }} />
        </div>
        <span className="rc-pct">{pct}%</span>
      </div>
    </div>
  );
}

export function Dashboard({ resumes, onOpen, onNew, onDuplicate, onDelete, onExport }: {
  resumes: Resume[];
  onOpen: (id: string) => void;
  onNew: () => void;
  onDuplicate: (id: string) => void;
  onDelete: (id: string) => void;
  onExport: (id: string) => void;
}) {
  const [q, setQ] = useState('');
  const filtered = resumes
    .filter((r) => r.title.toLowerCase().includes(q.trim().toLowerCase()))
    .sort((a, b) => b.updatedAt - a.updatedAt);

  return (
    <div className="dash view-fade">
      <header className="dash-top">
        <div className="dash-brand">
          <span className="dash-logo"><Icons.logo /></span>
          <span className="dash-word">Resume <em>Studio</em></span>
        </div>
      </header>

      <div className="dash-scroll">
        <main className="dash-inner">
          <section className="dash-hero">
            <div className="dash-hero-text">
              <div className="eyebrow">Your workspace</div>
              <h1 className="dash-h1">{greeting()}</h1>
              <p className="dash-lead">Craft a résumé worth reading. Pick up where you left off, or start something new.</p>
              <p className="dash-note">No account needed. Your résumés are saved in this browser only.</p>
            </div>
            <div className="dash-hero-actions">
              <button className="btn btn-primary btn-lg" onClick={onNew}><Icons.plus /> New résumé</button>
            </div>
          </section>

          <div className="dash-bar">
            <div className="dash-bar-l">
              <h2 className="dash-sec-title">All résumés <span className="count">{resumes.length}</span></h2>
            </div>
            <div className="search">
              <Icons.search className="search-ico" />
              <input className="search-input" type="search" placeholder="Search résumés…" aria-label="Search résumés"
                value={q} onChange={(e) => setQ(e.target.value)} />
            </div>
          </div>

          <div className="rc-grid">
            <button className="rc-new" onClick={onNew}>
              <span className="rc-new-plus"><Icons.plus /></span>
              <span className="rc-new-t">Blank résumé</span>
              <span className="rc-new-s">Start from scratch</span>
            </button>
            {filtered.map((r) => (
              <ResumeCard key={r.id} resume={r}
                onOpen={() => onOpen(r.id)} onDuplicate={() => onDuplicate(r.id)}
                onDelete={() => onDelete(r.id)} onExport={() => onExport(r.id)} />
            ))}
          </div>

          {filtered.length === 0 && q && <div className="dash-empty">No résumés match “{q}”.</div>}
        </main>
      </div>
    </div>
  );
}
