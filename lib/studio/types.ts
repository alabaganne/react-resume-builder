export type TemplateId =
  | 'ravenna'
  | 'halden'
  | 'marlow'
  | 'soren'
  | 'atlas'
  | 'verona';

export type AccentId = 'forest' | 'ink' | 'navy' | 'claret' | 'amber' | 'plum';

export type FontChoice = 'serif' | 'sans';

export type PaperSize = 'letter' | 'a4';

export type SectionId =
  | 'personal'
  | 'summary'
  | 'experience'
  | 'education'
  | 'skills'
  | 'projects';

export interface Personal {
  name: string;
  role: string;
  email: string;
  phone: string;
  location: string;
  linkedin: string;
  github: string;
  website: string;
}

export interface Experience {
  id: string;
  role: string;
  company: string;
  location: string;
  start: string;
  end: string;
  current: boolean;
  bullets: string[];
}

export interface EducationItem {
  id: string;
  degree: string;
  school: string;
  location: string;
  start: string;
  end: string;
  note: string;
}

export interface SkillGroup {
  id: string;
  category: string;
  /** comma-separated list of skills */
  items: string;
}

export interface ProjectItem {
  id: string;
  name: string;
  link: string;
  description: string;
  bullets: string[];
}

export interface Resume {
  id: string;
  title: string;
  template: TemplateId;
  accent: AccentId;
  font: FontChoice;
  paper: PaperSize;
  updatedAt: number;
  personal: Personal;
  summary: string;
  experience: Experience[];
  education: EducationItem[];
  skills: SkillGroup[];
  projects: ProjectItem[];
}

export type ResumePatch = Partial<Resume> | ((current: Resume) => Partial<Resume>);

export interface SectionMeta {
  id: SectionId;
  label: string;
  icon: string;
  hint: string;
}

export interface TemplateMeta {
  id: TemplateId;
  name: string;
  family: string;
  desc: string;
  /** single-column layouts are the safest for ATS parsers */
  atsSafe: boolean;
}

export interface AccentMeta {
  id: AccentId;
  label: string;
  value: string;
}
