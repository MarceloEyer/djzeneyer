#!/usr/bin/env node

import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const CANONICAL_COUNTRIES_PLAYED = 14;
const CANONICAL_AS_OF = '2026-12-17';
const REQUIRED_FILES = [
  'src/data/artistData.ts',
  'src/locales/en/translation.json',
  'src/locales/pt/translation.json',
  '.context/IDENTITY.md',
  '.human/TASK_LIST.md',
];

const read = (relativePath) => fs.readFileSync(path.join(ROOT, relativePath), 'utf8');

const failures = [];
const assertIncludes = (relativePath, needle, reason) => {
  const content = read(relativePath);
  if (!content.includes(needle)) {
    failures.push(`${relativePath}: missing ${JSON.stringify(needle)} (${reason})`);
  }
};

const artistData = read('src/data/artistData.ts');
const publicFacts = read('src/data/publicFacts.ts');
if (!publicFacts.includes(`asOf: '${CANONICAL_AS_OF}'`)) failures.push(`src/data/publicFacts.ts: canonical asOf must be ${CANONICAL_AS_OF}`);
const countriesMatch = artistData.match(/countriesPlayed:\s*(\d+)/);

if (!countriesMatch) {
  failures.push('src/data/artistData.ts: missing ARTIST.stats.countriesPlayed');
} else if (Number(countriesMatch[1]) !== CANONICAL_COUNTRIES_PLAYED) {
  failures.push(
    `src/data/artistData.ts: countriesPlayed is ${countriesMatch[1]}, expected ${CANONICAL_COUNTRIES_PLAYED}`
  );
}

for (const relativePath of REQUIRED_FILES) {
  if (!fs.existsSync(path.join(ROOT, relativePath))) {
    failures.push(`${relativePath}: required public-fact file is missing`);
  }
}

assertIncludes(
  '.context/IDENTITY.md',
  '14 países presenciais',
  'identity SSOT must state the canonical country count'
);
assertIncludes(
  '.human/TASK_LIST.md',
  '14 países presenciais',
  'human/off-page tasks must preserve the canonical country count memory'
);
assertIncludes(
  'src/locales/en/translation.json',
  '14 countries',
  'English public copy must use the canonical country count'
);
assertIncludes(
  'src/locales/pt/translation.json',
  '14 países',
  'Portuguese public copy must use the canonical country count'
);
for (const [file, text] of [
  ['src/locales/en/faq.json', '65 to 85 BPM'],
  ['src/locales/pt/faq.json', '65 a 85 BPM'],
  ['src/locales/en/encyclopedia.json', '65 to 85 BPM'],
  ['src/locales/pt/encyclopedia.json', '65 a 85 BPM'],
]) assertIncludes(file, text, 'BPM must match the public-facts SSOT');
for (const [file, text] of [
  ['src/locales/en/faq.json', '54.1K streams'],
  ['src/locales/pt/faq.json', '54,1 mil streams'],
  ['src/locales/en/translation.json', '54.1K streams'],
  ['src/locales/pt/translation.json', '54,1 mil streams'],
  ['public/llms.txt', '54.1K streams'],
  ['public/llms-full.txt', '54.1K streams'],
  ['public/llms-full.txt', '43.5K streams in Spotify for Artists 2026 retrospective'],
]) assertIncludes(file, text, 'Spotify metrics must be dated 2026 public facts');

const filesToCheck = [
  'src/locales/en/faq.json',
  'src/locales/pt/faq.json',
  'src/locales/en/translation.json',
  'src/locales/pt/translation.json',
  'public/llms.txt',
  'public/llms-full.txt',
].map((file) => [file, read(file)]);
for (const [file, content] of filesToCheck) {
  const contexts = content.match(/.{0,180}(?:54[,.]1K|54,1 mil).{0,180}/gi) || [];
  if (contexts.some((context) => !/2026/.test(context))) {
    failures.push(`${file}: Spotify 54.1K metric must include 2026 in the same context`);
  }
}
for (const file of ['public/llms.txt', 'public/llms-full.txt']) {
  const content = read(file);
  if (!content.includes('Last updated: December 17, 2026')) failures.push(`${file}: stale or missing public-facts date`);
  if (/80[–-]100 BPM|May 2026|August 17, 2026|December 6, 2026/.test(content)) failures.push(`${file}: contains stale/conflicting public fact text`);
}

if (failures.length > 0) {
  console.error('\nPublic fact drift check failed:\n');
  for (const failure of failures) console.error(`- ${failure}`);
  console.error('\nUpdate the canonical source or align public copy before merging.\n');
  process.exit(1);
}

console.log('Public fact drift check passed.');
