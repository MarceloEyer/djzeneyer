import fs from 'node:fs';
import path from 'node:path';

const distDir = path.resolve('dist');
const manifestPath = path.join(distDir, '.vite', 'manifest.json');
const outputPath = path.join(distDir, 'build-assets-report.json');

if (!fs.existsSync(manifestPath)) {
  throw new Error(`Vite manifest not found: ${manifestPath}`);
}

const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
const files = new Map();

const addFile = (file, source) => {
  if (!file || files.has(file)) return;
  const absolutePath = path.join(distDir, file);
  if (!fs.existsSync(absolutePath)) return;
  files.set(file, {
    file,
    source,
    bytes: fs.statSync(absolutePath).size,
  });
};

for (const [source, entry] of Object.entries(manifest)) {
  addFile(entry.file, source);
  for (const imported of entry.imports ?? []) {
    addFile(manifest[imported]?.file, `${source} -> import`);
  }
  for (const css of entry.css ?? []) addFile(css, `${source} -> css`);
}

const report = {
  generatedAt: new Date().toISOString(),
  entries: Object.entries(manifest).map(([source, entry]) => ({
    source,
    file: entry.file,
    bytes: fs.existsSync(path.join(distDir, entry.file))
      ? fs.statSync(path.join(distDir, entry.file)).size
      : null,
    imports: (entry.imports ?? []).map((imported) => manifest[imported]?.file ?? imported),
    css: entry.css ?? [],
  })),
  referencedAssets: [...files.values()].sort((a, b) => b.bytes - a.bytes),
};

fs.writeFileSync(outputPath, `${JSON.stringify(report, null, 2)}\n`);
console.log(`Build asset report written to ${outputPath}`);
