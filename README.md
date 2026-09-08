# Resume Builder

A web resume editor built with Next.js, React and TypeScript. It includes personal information, summary, experience and skills sections, a live preview, and PDF import/export code.

## Run locally

```sh
git clone https://github.com/alabaganne/resume-builder.git
cd resume-builder
npm ci
npm run dev
```

Open http://localhost:3000. Run `npm run build` to build the app and `npm start` to serve the build.

## Structure

- `components/resume/`: editing forms, shared resume state and preview.
- `lib/pdf-generator.ts`: PDF generation.
- `lib/pdf-parser.ts`: PDF parsing.
- `lib/storage.ts`: browser storage helpers.

## Current status

Check exported formatting and imported content before sending a resume; this project does not guarantee acceptance by applicant tracking systems.

## Demo

[Open the demo](https://ats-react-resume-builder.vercel.app).

![resume-builder screenshot](https://raw.githubusercontent.com/alabaganne/Portfolio/main/public/projects/ats-resume-builder-demo.png)
