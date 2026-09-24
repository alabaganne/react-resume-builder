import {
  Resume,
  SectionMeta,
  TemplateMeta,
  AccentMeta,
  SectionId,
  AccentId,
  TemplateId,
  PaperSize,
} from './types';

export const SECTIONS: SectionMeta[] = [
  { id: 'personal', label: 'Personal', icon: 'user', hint: 'Name & contact' },
  { id: 'summary', label: 'Summary', icon: 'text', hint: 'Professional bio' },
  { id: 'experience', label: 'Experience', icon: 'briefcase', hint: 'Work history' },
  { id: 'education', label: 'Education', icon: 'cap', hint: 'Degrees' },
  { id: 'skills', label: 'Skills', icon: 'spark', hint: 'Tools & abilities' },
  { id: 'projects', label: 'Projects', icon: 'folder', hint: 'Selected work' },
];

export const SECTION_DESC: Record<SectionId, string> = {
  personal: 'Your name and how people reach you. This sits at the top of every template.',
  summary: 'A short headline paragraph. Keep it specific — what you do and who for.',
  experience: 'Work history, most recent first. Lead each bullet with a strong verb and a result.',
  education: 'Degrees and credentials. Brief is best.',
  skills: 'Group related tools and abilities so recruiters scan them fast.',
  projects: 'Selected work worth showing off. Optional, but powerful.',
};

export const TEMPLATES: TemplateMeta[] = [
  { id: 'ravenna', name: 'Ravenna', family: 'Editorial', desc: 'Centered serif masthead, classic and refined.', atsSafe: true },
  { id: 'halden', name: 'Halden', family: 'Modern', desc: 'Left-aligned with a quiet accent rule.', atsSafe: true },
  { id: 'marlow', name: 'Marlow', family: 'Minimal', desc: 'Maximum whitespace, hairline dividers.', atsSafe: true },
  { id: 'soren', name: 'Sören', family: 'Two-column', desc: 'Sidebar for contact & skills. Best for reading by people.', atsSafe: false },
  { id: 'atlas', name: 'Atlas', family: 'Bold', desc: 'Colour header block, confident scale.', atsSafe: true },
  { id: 'verona', name: 'Verona', family: 'Classic', desc: 'Traditional and plain. The safest pick for ATS.', atsSafe: true },
];

export const ACCENTS: AccentMeta[] = [
  { id: 'forest', label: 'Forest', value: 'oklch(0.5 0.1 162)' },
  { id: 'ink', label: 'Ink', value: 'oklch(0.28 0.012 250)' },
  { id: 'navy', label: 'Navy', value: 'oklch(0.42 0.1 250)' },
  { id: 'claret', label: 'Claret', value: 'oklch(0.46 0.13 18)' },
  { id: 'amber', label: 'Amber', value: 'oklch(0.58 0.12 65)' },
  { id: 'plum', label: 'Plum', value: 'oklch(0.45 0.12 320)' },
];

/** page size in CSS px at 96dpi */
export const PAPER: Record<PaperSize, { w: number; h: number; label: string }> = {
  letter: { w: 816, h: 1056, label: 'US Letter' },
  a4: { w: 794, h: 1123, label: 'A4' },
};

export const uid = () => Math.random().toString(36).slice(2, 10);
const rid = () => 'r-' + uid();

export const blankResume = (title = 'Untitled résumé'): Resume => ({
  id: rid(),
  title,
  template: 'ravenna',
  accent: 'forest',
  font: 'serif',
  paper: 'letter',
  updatedAt: Date.now(),
  personal: { name: '', role: '', email: '', phone: '', location: '', linkedin: '', github: '', website: '' },
  summary: '',
  experience: [],
  education: [],
  skills: [],
  projects: [],
});

/* the sample résumé shown on first visit — facts from alabaganne.com */
const seedResume = (): Resume => ({
  ...blankResume('Full-Stack Engineer'),
  personal: {
    name: 'Ala Baganne',
    role: 'Full-Stack Software Engineer',
    email: 'alabaganne9@gmail.com',
    phone: '+216 50 101 959',
    location: 'Monastir, Tunisia',
    linkedin: 'linkedin.com/in/alabaganne',
    github: 'github.com/alabaganne',
    website: 'alabaganne.com',
  },
  summary:
    'Full-stack software engineer with 5+ years of experience building SaaS products, AI features and online stores for international clients. I work across frontend, backend, integrations and deployment with React, Next.js, Node.js, FastAPI and PostgreSQL. Top Rated on Upwork with a 100% Job Success Score.',
  experience: [
    {
      id: uid(), role: 'Software Engineer', company: 'Retain Health, Inc.',
      location: 'Boston, MA (Remote)', start: 'Aug 2021', end: '', current: true,
      bullets: [
        'Core contributor to RetainYourBrain, an Alzheimer’s prevention platform with 25,000+ users.',
        'Built full-stack features with AngularJS, Express.js, Next.js, Node.js, TypeScript and MySQL.',
        'Designed a dynamic form system with conditional logic that powers personalized routines.',
        'Introduced automated testing (Jest, Cypress, Mocha, Supertest) and GA4/GTM analytics.',
      ],
    },
    {
      id: uid(), role: 'Full-Stack & AI Engineer', company: 'Wequity',
      location: 'Brussels, Belgium (Remote)', start: 'Oct 2025', end: 'May 2026', current: false,
      bullets: [
        'Built features for NORA, an AI platform for legal documents, with React, FastAPI and Supabase.',
        'Built a module that learns document changes from example pairs with LLM APIs and DSPy.',
        'Developed a RAG knowledge base that answers questions about documents with source citations.',
        'Set up background processing with Google Cloud Tasks and Pub/Sub; integrated the DeepL API.',
      ],
    },
    {
      id: uid(), role: 'Freelance Web Developer', company: 'Upwork (Top Rated)',
      location: 'Remote', start: 'Aug 2024', end: '', current: true,
      bullets: [
        'Top Rated with a 100% Job Success Score; seven contracts, each rated five stars.',
        'Built a booking system for Martinez Auto Detail with dynamic pricing and Square card storage.',
        'Developed Socialura, a WordPress site with Stripe checkout for selling digital services.',
      ],
    },
    {
      id: uid(), role: 'Full-Stack Developer Intern', company: 'satoripop',
      location: 'Sousse, Tunisia', start: 'Jul 2023', end: 'Aug 2023', current: false,
      bullets: [
        'Built a video meeting platform on my own with React, TypeScript, Express.js, MySQL and Jitsi.',
      ],
    },
    {
      id: uid(), role: 'Full-Stack Developer Intern', company: 'Realinflo',
      location: 'Hong Kong (Remote)', start: 'Feb 2021', end: 'May 2021', current: false,
      bullets: [
        'Built an admin dashboard with Vue.js and Node.js to manage and visualize real estate data.',
      ],
    },
    {
      id: uid(), role: 'Web Development Intern', company: 'satoripop',
      location: 'Sousse, Tunisia', start: 'Jul 2020', end: 'Aug 2020', current: false,
      bullets: [
        'Built Satoripop RH, a Vue.js and Laravel HR platform with role-based dashboards.',
      ],
    },
  ],
  education: [
    {
      id: uid(), degree: 'Engineer’s Degree, Software Engineering', school: 'ISSAT Sousse',
      location: 'Sousse, Tunisia', start: 'Sep 2021', end: 'Jun 2024',
      note: 'Admitted as one of the top computer science students.',
    },
    {
      id: uid(), degree: 'Bachelor’s Degree, Computer Science', school: 'ISSAT Sousse',
      location: 'Sousse, Tunisia', start: '2018', end: 'Jul 2021',
      note: 'Ranked in the top 5 of 90 students. Final project: Internly, a full-stack internship platform.',
    },
  ],
  skills: [
    { id: uid(), category: 'Frontend', items: 'React, Next.js, TypeScript, Vue.js, AngularJS, Tailwind CSS, React Native' },
    { id: uid(), category: 'Backend', items: 'Node.js, NestJS, Express.js, FastAPI, Laravel, PostgreSQL, MySQL, MongoDB, Supabase' },
    { id: uid(), category: 'AI', items: 'LLM integration, RAG, DSPy, OpenAI API, Vertex AI' },
    { id: uid(), category: 'Cloud & tools', items: 'AWS, GCP, Docker, Linux, Vercel, Git, Jest, Cypress' },
    { id: uid(), category: 'E-commerce', items: 'Shopify themes (Liquid), WordPress, Stripe, Square' },
    { id: uid(), category: 'Languages', items: 'English (fluent), Arabic (native), French (intermediate)' },
    { id: uid(), category: 'Certifications', items: 'Cisco CCNA ITN (2022); Microsoft MTA: Python, Databases, JavaScript, HTML & CSS' },
  ],
  projects: [
    {
      id: uid(), name: 'MenuMate', link: 'menumate.net',
      description: 'Restaurant SaaS for digital menus, QR codes and live orders, built with Next.js and Supabase.',
      bullets: [],
    },
    {
      id: uid(), name: 'Karta', link: 'karta.alabaganne.com',
      description: 'Gift card store for Tunisia with payment in dinars, built with Next.js, MySQL and Drizzle.',
      bullets: [],
    },
    {
      id: uid(), name: 'PromptStream', link: 'promptstream.alabaganne.com',
      description: 'Speech-to-text dictation app for macOS and Linux, built with Electron and React.',
      bullets: [],
    },
    {
      id: uid(), name: 'EXODIA Store', link: 'exodiatn.com',
      description: 'Custom Shopify theme for a Tunisian clothing brand, with collections, search and cart.',
      bullets: [],
    },
  ],
});

export const duplicateResume = (src: Resume): Resume => ({
  ...structuredClone(src),
  id: rid(),
  title: src.title + ' (copy)',
  updatedAt: Date.now(),
});

const HOUR = 1000 * 60 * 60;

export const seedResumes = (): Resume[] => {
  const main: Resume = { ...seedResume(), template: 'halden', accent: 'navy', updatedAt: Date.now() - 2 * HOUR };
  const ats: Resume = { ...seedResume(), title: 'ATS version', template: 'verona', accent: 'ink', updatedAt: Date.now() - 26 * HOUR };
  const twoCol: Resume = { ...seedResume(), title: 'Two-column version', template: 'soren', font: 'sans', updatedAt: Date.now() - 4 * 24 * HOUR };

  return [main, ats, twoCol];
};

export const fmtAgo = (ts: number): string => {
  const m = Math.round((Date.now() - ts) / 60000);
  if (m < 1) return 'just now';
  if (m < 60) return m + ' min ago';
  const h = Math.round(m / 60);
  if (h < 24) return h + (h === 1 ? ' hour ago' : ' hours ago');
  const d = Math.round(h / 24);
  return d + (d === 1 ? ' day ago' : ' days ago');
};

export const greeting = (date = new Date()) => {
  const h = date.getHours();
  if (h < 12) return 'Good morning.';
  if (h < 18) return 'Good afternoon.';
  return 'Good evening.';
};

export const dateRange = (start: string, end: string, current = false) => {
  const to = current ? 'Present' : end.trim();
  const from = start.trim();
  if (from && to) return `${from} — ${to}`;
  return from || to;
};

export const accentValue = (id: AccentId) =>
  (ACCENTS.find((a) => a.id === id) || ACCENTS[0]).value;

export const templateMeta = (id: TemplateId) =>
  TEMPLATES.find((t) => t.id === id) || TEMPLATES[0];

export const sectionFilled = (resume: Resume, id: SectionId): boolean => {
  switch (id) {
    case 'personal': return !!(resume.personal.name && resume.personal.email);
    case 'summary': return resume.summary.trim().length > 20;
    case 'experience': return resume.experience.length > 0;
    case 'education': return resume.education.length > 0;
    case 'skills': return resume.skills.length > 0;
    case 'projects': return resume.projects.length > 0;
    default: return false;
  }
};

export const completeness = (resume: Resume): number =>
  Math.round(
    (SECTIONS.filter((s) => sectionFilled(resume, s.id)).length / SECTIONS.length) * 100
  );

/* ---------- localStorage persistence ---------- */
const STORAGE_KEY = 'resume-studio-v1';

/* fills fields added after a résumé was saved */
const normalize = (r: Partial<Resume>): Resume => {
  const base = blankResume();
  return {
    ...base,
    ...r,
    personal: { ...base.personal, ...r.personal },
    paper: r.paper === 'a4' ? 'a4' : 'letter',
  };
};

export const loadResumes = (): Resume[] => {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return seedResumes();
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map(normalize) : seedResumes();
  } catch {
    return seedResumes();
  }
};

/** returns false when the browser refuses to save (storage full or blocked) */
export const persistResumes = (resumes: Resume[]): boolean => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(resumes));
    return true;
  } catch {
    return false;
  }
};
