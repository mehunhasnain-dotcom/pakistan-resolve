#!/usr/bin/env node
// Scaffold a new content file with the correct front matter.
// Usage: npm run new -- <system|explainer|glossary|institution> <slug> "Title"
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const [kind, slug, ...rest] = process.argv.slice(2);
const title = rest.join(' ');
const dirs = { system: 'systems', explainer: 'explainers', glossary: 'glossary', institution: 'institutions' };

if (!dirs[kind] || !/^[a-z0-9-]+$/.test(slug || '') || !title) {
  console.error('Usage: npm run new -- <system|explainer|glossary|institution> <slug-with-hyphens> "Title"');
  process.exit(1);
}
const today = new Date().toISOString().slice(0, 10);
const q = (s) => `"${s.replace(/"/g, '\\"')}"`;
const common = `status: draft
published: ${today}
updated: ${today}
draft_note: New draft. Claims have not been checked against sources yet, so do not cite this page.`;
// Start with no sources rather than a placeholder link. The commented example
// shows the shape to copy once a real document has been found and read. A source
// stays "to-collect" until then; "cited" requires a real https URL and publisher.
const sourcesStub = `sources: []
# Example source, once a real document has been found:
# sources:
#   - title: Specific document title
#     url: https://
#     publisher: Publishing organisation
#     type: primary
#     status: to-collect
#     note: What this document should be used to check.`;
const relatedStub = `related_systems: []
related_explainers: []
related_institutions: []
glossary: []`;

const templates = {
  system: `---
title: ${q(title)}
summary: One or two sentences for cards and search.
why: Why this system matters to ordinary people.
topic: Topic name
${common}
flow:
  - label: Stage one
    note: What happens here.
  - label: Stage two
    note: What happens next.
institutions:
  - name: Institution name
    type: Type
    role: What it does. Unverified until checked against its mandate or another primary source.
    status: unverified
figures: []
planned_data:
  - A dataset you intend to add, with its unit, period and source
${relatedStub}
${sourcesStub}
---

## What the system does

Write a short, plain-language overview.

## How it works

::: todo Research needed
Describe the process stage by stage. Name the institution responsible at each stage and cite each claim.
:::
`,
  explainer: `---
title: ${q(title)}
summary: One sentence for cards and search.
question: The question this explainer answers?
short_answer: A two-sentence answer a reader can use immediately.
${common}
takeaways:
  - First takeaway
${relatedStub}
${sourcesStub}
---

## The explanation

::: todo Research needed
Write the main explanation here. Link it to its wider system and cite each factual claim.
:::
`,
  glossary: `---
title: ${q(title)}
summary: A one-sentence definition.
status: draft
updated: ${today}
draft_note: New draft definition. It has not been checked against a cited source yet.
${relatedStub}
${sourcesStub}
---

A plain-language explanation, with an example if useful.

::: todo Research needed
Check this definition against a cited source and explain how the term is used in Pakistan.
:::
`,
  institution: `---
title: ${q(title)}
summary: What this body is and does, in one sentence.
topic: Topic name
${common}
${relatedStub}
${sourcesStub}
---

## Mandate

::: todo Research needed
State the legal or official mandate and cite the founding law, licence or official document.
:::

## Role in the systems it touches

::: todo Research needed
Explain what this institution decides, operates, regulates or pays for, with sources.
:::
`,
};
const file = path.join(ROOT, 'content', dirs[kind], `${slug}.md`);
if (fs.existsSync(file)) {
  console.error(`Already exists: ${path.relative(ROOT, file)}`);
  process.exit(1);
}
fs.mkdirSync(path.dirname(file), { recursive: true });
fs.writeFileSync(file, templates[kind]);
console.log(`Created ${path.relative(ROOT, file)}. Edit it, then run: npm run build`);
