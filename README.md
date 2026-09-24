# Resume Studio

A résumé builder that runs in your browser. Write your résumé, pick a template, and export it as PDF or Word. There is no account: your résumés are saved in your browser's local storage.

## Features

- Six templates, six accent colours, and serif or sans type
- Live preview that shows the page count and where each page starts
- PDF export that matches the preview, with real text that ATS software can read and clickable links
- Word (DOCX) export with a plain, editable layout
- US Letter or A4 paper
- Undo for deleted résumés and entries
- Works on phones

## Run locally

```sh
git clone https://github.com/alabaganne/resume-studio.git
cd resume-studio
npm ci
npm run dev
```

Open http://localhost:3000. Run `npm run build` to build a static site into `out/`.

## Structure

- `components/studio/`: dashboard, editor, forms, modals and the résumé templates (`ResumeDoc.tsx`).
- `lib/studio/data.ts`: sample résumé, templates, helpers and local storage.
- `lib/studio/export.ts`: PDF and DOCX export.
- `app/studio.css`: all styles, including the print rules used for PDF export.

## Notes

- PDF export opens the browser's print window. Choose "Save as PDF". Chrome and Edge give the best results.
- Single-column templates are the safest for ATS. Sören uses two columns.
- Résumés live in one browser. Clearing the site's data deletes them.

## Demo

[Open the demo](https://ats-react-resume-builder.vercel.app).

![Resume Studio screenshot](https://raw.githubusercontent.com/alabaganne/Portfolio/main/public/projects/ats-resume-builder-demo.png)
