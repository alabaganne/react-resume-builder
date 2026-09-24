import React from 'react';
import { Resume, Personal, Experience, EducationItem, ProjectItem } from '@/lib/studio/types';
import { accentValue, dateRange } from '@/lib/studio/data';

type ContactKind = 'email' | 'phone' | 'text' | 'url';
interface ContactItem { text: string; kind: ContactKind }

const contact = (p: Personal) => {
  const items: ContactItem[] = [
    { text: p.email, kind: 'email' as const },
    { text: p.phone, kind: 'phone' as const },
    { text: p.location, kind: 'text' as const },
  ].filter((c) => c.text.trim());
  const links: ContactItem[] = [p.linkedin, p.github, p.website]
    .filter((t) => t.trim())
    .map((text) => ({ text, kind: 'url' as const }));
  return { items, links };
};

const hrefFor = ({ text, kind }: ContactItem) => {
  const t = text.trim();
  if (kind === 'email') return `mailto:${t}`;
  if (kind === 'phone') return `tel:${t.replace(/[^\d+]/g, '')}`;
  if (kind === 'url') return /^https?:\/\//i.test(t) ? t : `https://${t}`;
  return null;
};

/* links are only real anchors in the printed copy, so the preview can't navigate away */
const LinksOn = React.createContext(false);

const Contact = ({ item }: { item: ContactItem }) => {
  const on = React.useContext(LinksOn);
  const href = hrefFor(item);
  return on && href ? <a href={href}>{item.text}</a> : <>{item.text}</>;
};

const Bullets = ({ items }: { items: string[] }) => {
  const filled = items.filter((b) => b && b.trim());
  if (!filled.length) return null;
  return (
    <ul className="d-bullets">
      {filled.map((b, i) => <li key={i}>{b}</li>)}
    </ul>
  );
};

const ExperienceBlock = ({ items }: { items: Experience[] }) => (
  <section className="d-sec">
    <h3 className="d-sec-title">Experience</h3>
    {items.map((e) => (
      <div className="d-entry" key={e.id}>
        <div className="d-entry-head">
          <div>
            <div className="d-role">{e.role}</div>
            <div className="d-org">{[e.company, e.location].filter(Boolean).join(' · ')}</div>
          </div>
          <div className="d-dates">{dateRange(e.start, e.end, e.current)}</div>
        </div>
        <Bullets items={e.bullets} />
      </div>
    ))}
  </section>
);

const EducationBlock = ({ items }: { items: EducationItem[] }) => (
  <section className="d-sec">
    <h3 className="d-sec-title">Education</h3>
    {items.map((e) => (
      <div className="d-entry" key={e.id}>
        <div className="d-entry-head">
          <div>
            <div className="d-role">{e.degree}</div>
            <div className="d-org">{[e.school, e.location].filter(Boolean).join(' · ')}</div>
          </div>
          <div className="d-dates">{dateRange(e.start, e.end)}</div>
        </div>
        {e.note && <div className="d-note">{e.note}</div>}
      </div>
    ))}
  </section>
);

const SkillsBlock = ({ r }: { r: Resume }) => (
  <section className="d-sec">
    <h3 className="d-sec-title">Skills</h3>
    <div className="d-skills">
      {r.skills.map((s) => (
        <div className="d-skill-row" key={s.id}>
          <span className="d-skill-cat">{s.category}</span>
          <span className="d-skill-items">{s.items}</span>
        </div>
      ))}
    </div>
  </section>
);

const ProjectsBlock = ({ items }: { items: ProjectItem[] }) => (
  <section className="d-sec">
    <h3 className="d-sec-title">Projects</h3>
    {items.map((p) => (
      <div className="d-entry" key={p.id}>
        <div className="d-entry-head">
          <div className="d-role">
            {p.name}
            {p.link && <span className="d-proj-link"> · <Contact item={{ text: p.link, kind: 'url' }} /></span>}
          </div>
        </div>
        {p.description && <div className="d-note">{p.description}</div>}
        <Bullets items={p.bullets} />
      </div>
    ))}
  </section>
);

const SummaryBlock = ({ r, label = 'Summary' }: { r: Resume; label?: string }) =>
  r.summary.trim() ? (
    <section className="d-sec">
      <h3 className="d-sec-title">{label}</h3>
      <p className="d-summary">{r.summary}</p>
    </section>
  ) : null;

const MainColumn = ({ r }: { r: Resume }) => (
  <>
    <SummaryBlock r={r} />
    {r.experience.length > 0 && <ExperienceBlock items={r.experience} />}
    {r.education.length > 0 && <EducationBlock items={r.education} />}
    {r.skills.length > 0 && <SkillsBlock r={r} />}
    {r.projects.length > 0 && <ProjectsBlock items={r.projects} />}
  </>
);

const HeaderCentered = ({ p }: { p: Personal }) => {
  const { items, links } = contact(p);
  return (
    <header className="d-head d-head-center">
      <h1 className="d-name">{p.name || 'Your Name'}</h1>
      {p.role && <div className="d-headline">{p.role}</div>}
      {items.length > 0 && <div className="d-contact">{items.map((c, i) => <span key={i}><Contact item={c} /></span>)}</div>}
      {links.length > 0 && <div className="d-links">{links.map((c, i) => <span key={i}><Contact item={c} /></span>)}</div>}
    </header>
  );
};

const HeaderLeft = ({ p }: { p: Personal }) => {
  const { items, links } = contact(p);
  return (
    <header className="d-head d-head-left">
      <div>
        <h1 className="d-name">{p.name || 'Your Name'}</h1>
        {p.role && <div className="d-headline">{p.role}</div>}
      </div>
      <div className="d-contact-col">
        {items.map((c, i) => <span key={i}><Contact item={c} /></span>)}
        {links.map((c, i) => <span key={i} className="d-link"><Contact item={c} /></span>)}
      </div>
    </header>
  );
};

const HeaderBlock = ({ p }: { p: Personal }) => {
  const { items, links } = contact(p);
  return (
    <header className="d-head d-head-block">
      <h1 className="d-name">{p.name || 'Your Name'}</h1>
      {p.role && <div className="d-headline">{p.role}</div>}
      <div className="d-contact">{[...items, ...links].map((c, i) => <span key={i}><Contact item={c} /></span>)}</div>
    </header>
  );
};

export function ResumeDoc({ resume, links = false }: { resume: Resume; links?: boolean }) {
  const r = resume;
  const tpl = r.template;
  const style = { '--doc-accent': accentValue(r.accent) } as React.CSSProperties;
  const cls = `tpl tpl-${tpl} ${r.font === 'sans' ? 'doc-sans' : 'doc-serif'} paper-${r.paper}`;

  if (tpl === 'soren') {
    const { items, links: urls } = contact(r.personal);
    return (
      <LinksOn.Provider value={links}>
        <article className={cls} style={style}>
          <aside className="d-side">
            <h1 className="d-name">{r.personal.name || 'Your Name'}</h1>
            {r.personal.role && <div className="d-headline">{r.personal.role}</div>}
            {items.length + urls.length > 0 && (
              <div className="d-side-sec">
                <h4>Contact</h4>
                {[...items, ...urls].map((c, i) => <div className="d-side-line" key={i}><Contact item={c} /></div>)}
              </div>
            )}
            {r.skills.length > 0 && (
              <div className="d-side-sec">
                <h4>Skills</h4>
                {r.skills.map((s) => (
                  <div className="d-side-skill" key={s.id}>
                    <strong>{s.category}</strong>
                    <span>{s.items}</span>
                  </div>
                ))}
              </div>
            )}
            {r.education.length > 0 && (
              <div className="d-side-sec">
                <h4>Education</h4>
                {r.education.map((e) => (
                  <div className="d-side-skill" key={e.id}>
                    <strong>{e.degree}</strong>
                    <span>{[e.school, dateRange(e.start, e.end)].filter(Boolean).join(' · ')}</span>
                  </div>
                ))}
              </div>
            )}
          </aside>
          <div className="d-main">
            <SummaryBlock r={r} label="Profile" />
            {r.experience.length > 0 && <ExperienceBlock items={r.experience} />}
            {r.projects.length > 0 && <ProjectsBlock items={r.projects} />}
          </div>
        </article>
      </LinksOn.Provider>
    );
  }

  let Head = HeaderCentered;
  if (tpl === 'halden') Head = HeaderLeft;
  if (tpl === 'atlas') Head = HeaderBlock;

  return (
    <LinksOn.Provider value={links}>
      <article className={cls} style={style}>
        <Head p={r.personal} />
        <div className="d-body">
          <MainColumn r={r} />
        </div>
      </article>
    </LinksOn.Provider>
  );
}
