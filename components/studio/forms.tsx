import React from 'react';
import { Icons, IconName } from './icons';
import type { Notify } from './StudioApp';
import { Resume, ResumePatch, SectionId } from '@/lib/studio/types';
import { uid, dateRange } from '@/lib/studio/data';

type SetFn = (patch: ResumePatch) => void;
type OpenMap = Record<string, boolean>;
type Toggle = (id: string, force?: boolean) => void;

interface FormProps {
  r: Resume;
  set: SetFn;
  openMap: OpenMap;
  toggle: Toggle;
  notify: Notify;
}

/* ---------- form atoms ---------- */
const Field = ({ label, children, hint, full }: { label: string; children: React.ReactNode; hint?: string; full?: boolean }) => (
  <label className={'field' + (full ? ' field-full' : '')}>
    <span className="field-label">{label}{hint && <span className="field-hint">{hint}</span>}</span>
    {children}
  </label>
);

const TextInput = ({ value, onChange, placeholder, icon, label, type = 'text' }: {
  value?: string; onChange: (v: string) => void; placeholder?: string; icon?: IconName; label?: string; type?: string;
}) => {
  const I = icon ? Icons[icon] : null;
  return (
    <div className={'input-wrap' + (I ? ' has-icon' : '')}>
      {I && <I className="input-icon" />}
      <input className="input" type={type} value={value || ''} placeholder={placeholder} aria-label={label}
        onChange={(e) => onChange(e.target.value)} />
    </div>
  );
};

const TextArea = ({ value, onChange, placeholder, rows = 4 }: { value?: string; onChange: (v: string) => void; placeholder?: string; rows?: number }) => (
  <textarea className="input textarea" rows={rows} value={value || ''} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
);

const BulletEditor = ({ bullets, onChange }: { bullets: string[]; onChange: (b: string[]) => void }) => {
  const set = (i: number, v: string) => { const n = [...bullets]; n[i] = v; onChange(n); };
  const add = () => onChange([...bullets, '']);
  const remove = (i: number) => onChange(bullets.filter((_, x) => x !== i));
  return (
    <div className="bullets">
      {bullets.map((b, i) => (
        <div className="bullet-row" key={i}>
          <span className="bullet-dot" />
          <textarea className="input bullet-input" rows={2} value={b} aria-label={`Highlight ${i + 1}`}
            placeholder="Describe an accomplishment — start with a verb…"
            onChange={(e) => set(i, e.target.value)} />
          <button className="icon-btn bullet-del" onClick={() => remove(i)} aria-label={`Remove highlight ${i + 1}`} title="Remove"><Icons.x /></button>
        </div>
      ))}
      <button className="btn btn-sm add-bullet" onClick={add}><Icons.plus /> Add bullet</button>
    </div>
  );
};

const MoveButtons = ({ first, last, onUp, onDown, name }: { first: boolean; last: boolean; onUp: () => void; onDown: () => void; name: string }) => (
  <>
    <button className="icon-btn" disabled={first} onClick={onUp} aria-label={`Move ${name} up`} title="Move up"><Icons.arrowUp /></button>
    <button className="icon-btn" disabled={last} onClick={onDown} aria-label={`Move ${name} down`} title="Move down"><Icons.arrowUp style={{ transform: 'rotate(180deg)' }} /></button>
  </>
);

const RepeatCard = ({ title, subtitle, onRemove, onUp, onDown, first, last, children, open, onToggle }: {
  title: string; subtitle?: string; onRemove: () => void; onUp: () => void; onDown: () => void;
  first: boolean; last: boolean; children: React.ReactNode; open: boolean; onToggle: () => void;
}) => (
  <div className={'rcard' + (open ? ' open' : '')}>
    <div className="rcard-head" onClick={onToggle}>
      <div className="rcard-titles">
        <div className="rcard-title">{title}</div>
        {subtitle && <div className="rcard-sub">{subtitle}</div>}
      </div>
      <div className="rcard-actions" onClick={(e) => e.stopPropagation()}>
        <MoveButtons first={first} last={last} onUp={onUp} onDown={onDown} name={title} />
        <button className="icon-btn danger" onClick={onRemove} aria-label={`Delete ${title}`} title="Delete"><Icons.trash /></button>
        <button className={'icon-btn rcard-chev' + (open ? ' up' : '')} onClick={onToggle}
          aria-label={open ? `Collapse ${title}` : `Edit ${title}`} aria-expanded={open}><Icons.chevD /></button>
      </div>
    </div>
    {open && <div className="rcard-body">{children}</div>}
  </div>
);

/* ---------- list helper ---------- */
type ListKey = 'experience' | 'education' | 'skills' | 'projects';

function makeList<T extends { id: string }>(items: T[], key: ListKey, label: string, set: SetFn, notify: Notify) {
  const put = (next: T[]) => set({ [key]: next } as Partial<Resume>);
  return {
    update: (i: number, patch: Partial<T>) => put(items.map((it, x) => (x === i ? { ...it, ...patch } : it))),
    remove: (i: number) => {
      const item = items[i];
      put(items.filter((_, x) => x !== i));
      notify(`${label} removed`, () =>
        set((cur) => {
          const list = cur[key] as unknown as T[];
          return { [key]: [...list.slice(0, i), item, ...list.slice(i)] } as Partial<Resume>;
        })
      );
    },
    move: (i: number, dir: number) => {
      const j = i + dir; if (j < 0 || j >= items.length) return;
      const n = [...items]; [n[i], n[j]] = [n[j], n[i]]; put(n);
    },
    add: (item: T) => put([...items, item]),
  };
}

/* ============================================================
   SECTION FORMS
   ============================================================ */
function PersonalForm({ r, set }: FormProps) {
  const p = r.personal;
  const sp = (k: keyof typeof p, v: string) => set((cur) => ({ personal: { ...cur.personal, [k]: v } }));
  return (
    <div className="form-grid">
      <Field label="Full name"><TextInput value={p.name} onChange={(v) => sp('name', v)} placeholder="Ada Lovelace" icon="user" /></Field>
      <Field label="Role / headline"><TextInput value={p.role} onChange={(v) => sp('role', v)} placeholder="Full-Stack Developer" /></Field>
      <Field label="Email"><TextInput type="email" value={p.email} onChange={(v) => sp('email', v)} placeholder="you@email.com" icon="mail" /></Field>
      <Field label="Phone"><TextInput type="tel" value={p.phone} onChange={(v) => sp('phone', v)} placeholder="+1 555 000 0000" icon="phone" /></Field>
      <Field label="Location"><TextInput value={p.location} onChange={(v) => sp('location', v)} placeholder="City, Country" icon="pin" /></Field>
      <Field label="Website"><TextInput value={p.website} onChange={(v) => sp('website', v)} placeholder="yoursite.com" icon="globe" /></Field>
      <Field label="LinkedIn"><TextInput value={p.linkedin} onChange={(v) => sp('linkedin', v)} placeholder="linkedin.com/in/you" icon="link" /></Field>
      <Field label="GitHub"><TextInput value={p.github} onChange={(v) => sp('github', v)} placeholder="github.com/you" icon="link" /></Field>
    </div>
  );
}

function SummaryForm({ r, set }: FormProps) {
  const count = r.summary.trim().length;
  return (
    <div className="form-stack">
      <Field label="Professional summary" hint="2–4 sentences" full>
        <TextArea value={r.summary} onChange={(v) => set({ summary: v })} rows={6}
          placeholder="A short, punchy paragraph about who you are and the value you bring…" />
      </Field>
      <div className="form-foot">
        <span className={'counter' + (count > 320 ? ' over' : '')}>{count} characters · aim for 200–320</span>
      </div>
    </div>
  );
}

const DateFields = ({ start, end, onStart, onEnd, current, startHint, endHint }: {
  start: string; end: string; onStart: (v: string) => void; onEnd: (v: string) => void; current?: boolean; startHint: string; endHint: string;
}) => (
  <Field label="Dates">
    <div className="date-row">
      <TextInput value={start} onChange={onStart} placeholder={startHint} label="Start date" />
      <span className="date-sep">—</span>
      {current
        ? <div className="input date-present" aria-label="End date">Present</div>
        : <TextInput value={end} onChange={onEnd} placeholder={endHint} label="End date" />}
    </div>
  </Field>
);

function ExperienceForm({ r, set, openMap, toggle, notify }: FormProps) {
  const L = makeList(r.experience, 'experience', 'Experience', set, notify);
  return (
    <div className="rlist">
      {r.experience.map((e, i) => (
        <RepeatCard key={e.id}
          title={e.role || 'New role'} subtitle={[e.company, dateRange(e.start, e.end, e.current)].filter(Boolean).join(' · ')}
          first={i === 0} last={i === r.experience.length - 1}
          open={!!openMap[e.id]} onToggle={() => toggle(e.id)}
          onRemove={() => L.remove(i)} onUp={() => L.move(i, -1)} onDown={() => L.move(i, 1)}>
          <div className="form-grid">
            <Field label="Role"><TextInput value={e.role} onChange={(v) => L.update(i, { role: v })} placeholder="Software Engineer" /></Field>
            <Field label="Company"><TextInput value={e.company} onChange={(v) => L.update(i, { company: v })} placeholder="Acme Inc." /></Field>
            <Field label="Location"><TextInput value={e.location} onChange={(v) => L.update(i, { location: v })} placeholder="Remote" /></Field>
            <DateFields start={e.start} end={e.end} current={e.current} startHint="Jan 2021" endHint="Dec 2024"
              onStart={(v) => L.update(i, { start: v })} onEnd={(v) => L.update(i, { end: v })} />
          </div>
          <label className="toggle-line">
            <input type="checkbox" checked={e.current} onChange={(ev) => L.update(i, { current: ev.target.checked })} />
            <span className="toggle-box"><Icons.check /></span> I currently work here
          </label>
          <div className="bullets-label">Highlights</div>
          <BulletEditor bullets={e.bullets} onChange={(b) => L.update(i, { bullets: b })} />
        </RepeatCard>
      ))}
      <button className="btn add-entry" onClick={() => { const id = uid(); L.add({ id, role: '', company: '', location: '', start: '', end: '', current: false, bullets: [''] }); toggle(id, true); }}>
        <Icons.plus /> Add experience
      </button>
    </div>
  );
}

function EducationForm({ r, set, openMap, toggle, notify }: FormProps) {
  const L = makeList(r.education, 'education', 'Education', set, notify);
  return (
    <div className="rlist">
      {r.education.map((e, i) => (
        <RepeatCard key={e.id}
          title={e.degree || 'New degree'} subtitle={[e.school, dateRange(e.start, e.end)].filter(Boolean).join(' · ')}
          first={i === 0} last={i === r.education.length - 1}
          open={!!openMap[e.id]} onToggle={() => toggle(e.id)}
          onRemove={() => L.remove(i)} onUp={() => L.move(i, -1)} onDown={() => L.move(i, 1)}>
          <div className="form-grid">
            <Field label="Degree"><TextInput value={e.degree} onChange={(v) => L.update(i, { degree: v })} placeholder="B.Sc. Computer Science" /></Field>
            <Field label="School"><TextInput value={e.school} onChange={(v) => L.update(i, { school: v })} placeholder="University of…" /></Field>
            <Field label="Location"><TextInput value={e.location} onChange={(v) => L.update(i, { location: v })} placeholder="City, Country" /></Field>
            <DateFields start={e.start} end={e.end} startHint="2017" endHint="2020"
              onStart={(v) => L.update(i, { start: v })} onEnd={(v) => L.update(i, { end: v })} />
          </div>
          <Field label="Note" hint="optional" full><TextInput value={e.note} onChange={(v) => L.update(i, { note: v })} placeholder="Honours, GPA, focus area…" /></Field>
        </RepeatCard>
      ))}
      <button className="btn add-entry" onClick={() => { const id = uid(); L.add({ id, degree: '', school: '', location: '', start: '', end: '', note: '' }); toggle(id, true); }}>
        <Icons.plus /> Add education
      </button>
    </div>
  );
}

function SkillsForm({ r, set, notify }: FormProps) {
  const L = makeList(r.skills, 'skills', 'Skill group', set, notify);
  return (
    <div className="rlist skills-list">
      {r.skills.map((s, i) => (
        <div className="skill-edit" key={s.id}>
          <input className="input skill-cat-input" value={s.category} placeholder="Category" aria-label="Skill group name"
            onChange={(e) => L.update(i, { category: e.target.value })} />
          <input className="input skill-items-input" value={s.items} placeholder="Comma-separated skills…" aria-label={`${s.category || 'Group'} skills`}
            onChange={(e) => L.update(i, { items: e.target.value })} />
          <div className="skill-actions">
            <MoveButtons first={i === 0} last={i === r.skills.length - 1} onUp={() => L.move(i, -1)} onDown={() => L.move(i, 1)} name={s.category || 'group'} />
            <button className="icon-btn danger" onClick={() => L.remove(i)} aria-label={`Delete ${s.category || 'group'}`} title="Delete"><Icons.trash /></button>
          </div>
        </div>
      ))}
      <button className="btn add-entry" onClick={() => L.add({ id: uid(), category: '', items: '' })}>
        <Icons.plus /> Add skill group
      </button>
    </div>
  );
}

function ProjectsForm({ r, set, openMap, toggle, notify }: FormProps) {
  const L = makeList(r.projects, 'projects', 'Project', set, notify);
  return (
    <div className="rlist">
      {r.projects.map((p, i) => (
        <RepeatCard key={p.id}
          title={p.name || 'New project'} subtitle={p.link}
          first={i === 0} last={i === r.projects.length - 1}
          open={!!openMap[p.id]} onToggle={() => toggle(p.id)}
          onRemove={() => L.remove(i)} onUp={() => L.move(i, -1)} onDown={() => L.move(i, 1)}>
          <div className="form-grid">
            <Field label="Project name"><TextInput value={p.name} onChange={(v) => L.update(i, { name: v })} placeholder="Clinic OS" /></Field>
            <Field label="Link"><TextInput value={p.link} onChange={(v) => L.update(i, { link: v })} placeholder="project.com" icon="link" /></Field>
          </div>
          <Field label="Description" full><TextInput value={p.description} onChange={(v) => L.update(i, { description: v })} placeholder="One line about the project…" /></Field>
          <div className="bullets-label">Highlights</div>
          <BulletEditor bullets={p.bullets} onChange={(b) => L.update(i, { bullets: b })} />
        </RepeatCard>
      ))}
      <button className="btn add-entry" onClick={() => { const id = uid(); L.add({ id, name: '', link: '', description: '', bullets: [''] }); toggle(id, true); }}>
        <Icons.plus /> Add project
      </button>
    </div>
  );
}

export const Forms: Record<SectionId, React.FC<FormProps>> = {
  personal: PersonalForm,
  summary: SummaryForm,
  experience: ExperienceForm,
  education: EducationForm,
  skills: SkillsForm,
  projects: ProjectsForm,
};
