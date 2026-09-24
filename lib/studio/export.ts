import { Resume, AccentId } from './types';
import { dateRange } from './data';

/** "Ala Baganne" → "Ala_Baganne_Resume"; accents become plain letters */
export const fileBase = (resume: Resume) => {
  const base = resume.personal.name.trim() ? `${resume.personal.name} Resume` : resume.title;
  return (
    base
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .trim()
      .replace(/\s+/g, '_')
      .replace(/[^\w-]/g, '')
      .replace(/_+/g, '_') || 'Resume'
  );
};

// prints the hidden .print-root copy (see StudioApp); browsers name the file after the page title
export function exportPdf(resume: Resume) {
  const prevTitle = document.title;
  document.title = fileBase(resume);
  const restore = () => { document.title = prevTitle; };
  window.addEventListener('afterprint', restore, { once: true });
  window.print();
}

/* DOCX needs hex, so these approximate the oklch accents */
const ACCENT_HEX: Record<AccentId, string> = {
  forest: '2E7D5B',
  ink: '2B2F36',
  navy: '2A4B7C',
  claret: '8E2B3F',
  amber: 'B5791F',
  plum: '7A3F86',
};

const PAGE_TWIPS = {
  letter: { width: 12240, height: 15840 },
  a4: { width: 11906, height: 16838 },
};

const toUrl = (t: string) => (/^https?:\/\//i.test(t) ? t : `https://${t}`);

export async function exportDocx(resume: Resume) {
  const docx = await import('docx');
  const {
    Document, Packer, Paragraph, TextRun, ExternalHyperlink, AlignmentType, BorderStyle, TabStopType,
  } = docx;

  const accent = ACCENT_HEX[resume.accent] || ACCENT_HEX.forest;
  const INK = '15171A';
  const SOFT = '555555';
  const margin = 720; // 0.5in in twips
  const page = PAGE_TWIPS[resume.paper];
  const rightTab = page.width - margin * 2;

  const children: InstanceType<typeof Paragraph>[] = [];
  const p = resume.personal;

  children.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 60 },
      children: [new TextRun({ text: p.name || 'Your Name', bold: true, size: 40, color: INK })],
    })
  );
  if (p.role) {
    children.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 80 },
        children: [new TextRun({ text: p.role, size: 22, color: accent, italics: true })],
      })
    );
  }

  const contactRuns: (InstanceType<typeof TextRun> | InstanceType<typeof ExternalHyperlink>)[] = [];
  const addContact = (text: string, link?: string) => {
    if (!text.trim()) return;
    if (contactRuns.length) contactRuns.push(new TextRun({ text: '   ·   ', size: 18, color: 'AAAAAA' }));
    const run = new TextRun({ text, size: 18, color: link ? accent : SOFT });
    contactRuns.push(link ? new ExternalHyperlink({ link, children: [run] }) : run);
  };
  addContact(p.email, `mailto:${p.email.trim()}`);
  addContact(p.phone);
  addContact(p.location);
  [p.linkedin, p.github, p.website].forEach((u) => addContact(u, toUrl(u.trim())));
  if (contactRuns.length) {
    children.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 240 },
        border: { bottom: { style: BorderStyle.SINGLE, size: 6, space: 8, color: 'DDDDDD' } },
        children: contactRuns,
      })
    );
  }

  const sectionTitle = (t: string) =>
    new Paragraph({
      spacing: { before: 220, after: 100 },
      keepNext: true,
      border: { bottom: { style: BorderStyle.SINGLE, size: 4, space: 4, color: 'E7E7E3' } },
      children: [new TextRun({ text: t.toUpperCase(), bold: true, size: 20, color: INK })],
    });

  const entryHead = (title: string, dates: string) =>
    new Paragraph({
      spacing: { before: 80, after: 10 },
      keepNext: true,
      tabStops: [{ type: TabStopType.RIGHT, position: rightTab }],
      children: [
        new TextRun({ text: title, bold: true, size: 22, color: INK }),
        ...(dates ? [new TextRun({ text: `\t${dates}`, size: 18, color: '888888' })] : []),
      ],
    });

  const bullet = (text: string) =>
    new Paragraph({
      bullet: { level: 0 },
      spacing: { after: 40 },
      children: [new TextRun({ text, size: 20, color: '3A3E40' })],
    });

  if (resume.summary.trim()) {
    children.push(sectionTitle('Summary'));
    children.push(new Paragraph({ spacing: { after: 80 }, children: [new TextRun({ text: resume.summary, size: 20, color: '33373A' })] }));
  }

  if (resume.experience.length) {
    children.push(sectionTitle('Experience'));
    resume.experience.forEach((e) => {
      children.push(entryHead(e.role, dateRange(e.start, e.end, e.current)));
      const org = [e.company, e.location].filter(Boolean).join(' · ');
      if (org) children.push(new Paragraph({ spacing: { after: 40 }, children: [new TextRun({ text: org, size: 19, color: SOFT })] }));
      e.bullets.filter((b) => b.trim()).forEach((b) => children.push(bullet(b)));
    });
  }

  if (resume.education.length) {
    children.push(sectionTitle('Education'));
    resume.education.forEach((e) => {
      children.push(entryHead(e.degree, dateRange(e.start, e.end)));
      const org = [e.school, e.location].filter(Boolean).join(' · ');
      if (org) children.push(new Paragraph({ spacing: { after: 20 }, children: [new TextRun({ text: org, size: 19, color: SOFT })] }));
      if (e.note) children.push(new Paragraph({ spacing: { after: 40 }, children: [new TextRun({ text: e.note, size: 18, color: SOFT, italics: true })] }));
    });
  }

  if (resume.skills.length) {
    children.push(sectionTitle('Skills'));
    resume.skills.forEach((s) => {
      children.push(
        new Paragraph({
          spacing: { after: 40 },
          children: [
            ...(s.category ? [new TextRun({ text: `${s.category}:  `, bold: true, size: 20, color: INK })] : []),
            new TextRun({ text: s.items, size: 20, color: '3A3E40' }),
          ],
        })
      );
    });
  }

  if (resume.projects.length) {
    children.push(sectionTitle('Projects'));
    resume.projects.forEach((pr) => {
      children.push(
        new Paragraph({
          spacing: { before: 80, after: 10 },
          keepNext: true,
          children: [
            new TextRun({ text: pr.name, bold: true, size: 22, color: INK }),
            ...(pr.link
              ? [
                  new TextRun({ text: '  ·  ', size: 19, color: 'AAAAAA' }),
                  new ExternalHyperlink({ link: toUrl(pr.link.trim()), children: [new TextRun({ text: pr.link, size: 19, color: accent })] }),
                ]
              : []),
          ],
        })
      );
      if (pr.description) children.push(new Paragraph({ spacing: { after: 40 }, children: [new TextRun({ text: pr.description, size: 19, color: SOFT, italics: true })] }));
      pr.bullets.filter((b) => b.trim()).forEach((b) => children.push(bullet(b)));
    });
  }

  const doc = new Document({
    title: p.name ? `${p.name} — Résumé` : resume.title,
    creator: p.name || undefined,
    styles: { default: { document: { run: { font: 'Calibri' } } } },
    sections: [
      {
        properties: {
          page: {
            size: page,
            margin: { top: margin, bottom: margin, left: margin, right: margin },
          },
        },
        children,
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${fileBase(resume)}.docx`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
