/* global console, process */

import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, extname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const publicRoot = join(root, 'public');
const catalogSource = readFileSync(join(root, 'src', 'features', 'design-selection', 'designCatalog.ts'), 'utf8');
const modelSource = readFileSync(join(root, 'src', 'features', 'design-models', 'garmentDesignModels.ts'), 'utf8');
const manifest = JSON.parse(readFileSync(join(root, 'src', 'features', 'design-selection', 'designAssetMap.json'), 'utf8'));
const supportedExtensions = ['jpg', 'png', 'webp', 'jpeg'];

function legacyStem(value) {
  return value.trim().toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');
}

function slug(value) {
  return value.trim().toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

function normalizePublicPath(value) {
  const normalized = value.trim().replaceAll('\\', '/').replace(/^\/public\//, '/');
  return normalized.startsWith('design-assets/') ? `/${normalized}` : normalized;
}

function withoutExtension(value) {
  return value.replace(/\.(?:jpe?g|png|webp)$/i, '');
}

function unique(values) {
  return values.filter((value, index) => value && values.indexOf(value) === index);
}

function candidatesFor(family, categoryKey, optionKey) {
  const categoryMapKey = `${family}:${categoryKey}`;
  const folder = manifest.categoryFolders[categoryMapKey] ?? slug(categoryKey);
  const explicitPath = manifest.pathOverrides[categoryMapKey]?.[optionKey];
  const kebabStem = `/design-assets/${family}/${folder}/${slug(optionKey)}`;
  const underscoreStem = `/design-assets/${family}/${folder}/${legacyStem(optionKey)}`;
  const primaryStem = manifest.fileNameStyles[family] === 'legacy_underscore' ? underscoreStem : kebabStem;
  const exactPaths = unique([explicitPath].filter(Boolean).map(normalizePublicPath));
  const stems = unique([...exactPaths.map(withoutExtension), primaryStem, kebabStem, underscoreStem]);

  return unique([
    ...exactPaths,
    ...stems.flatMap((stem) => supportedExtensions.map((extension) => `${stem}.${extension}`)),
  ]);
}

function catalogAssetRecords() {
  const records = [];

  for (const family of manifest.catalogFamilies) {
    const familyBlock = new RegExp(`const ${family}Seeds: CategorySeed\\[\\] = \\[([\\s\\S]*?)\\n\\];`).exec(catalogSource);
    if (!familyBlock) throw new Error(`Could not read ${family} design catalog seeds.`);

    const categoryPattern = /\{\s*name:\s*'([^']+)'[\s\S]*?options:\s*\[([\s\S]*?)\][\s\S]*?\},/g;
    let categoryMatch;

    while ((categoryMatch = categoryPattern.exec(familyBlock[1])) !== null) {
      const categoryKey = legacyStem(categoryMatch[1]);
      const optionNames = Array.from(categoryMatch[2].matchAll(/'([^']+)'/g), (match) => match[1]);

      for (const optionName of optionNames) {
        const optionKey = legacyStem(optionName);
        records.push({
          id: `${family}:${categoryKey}:${optionKey}`,
          family,
          source: `${family} / ${categoryMatch[1]} / ${optionName}`,
          candidates: candidatesFor(family, categoryKey, optionKey),
        });
      }
    }
  }

  return records;
}

function modelAssetRecords() {
  const records = [];
  const modelCallPattern = /model\(\s*'([^']+)'\s*,\s*'(shirt|suit|pant|panjabi)'\s*,\s*'[^']*'\s*,\s*'[^']*'\s*,\s*'[^']*'\s*,\s*'([^']+\.(?:jpe?g|png|webp))'/g;
  let modelMatch;

  while ((modelMatch = modelCallPattern.exec(modelSource)) !== null) {
    const [, modelKey, family, fileName] = modelMatch;
    records.push({
      id: `model:${modelKey}`,
      family,
      source: `design model / ${modelKey}`,
      candidates: [`/design-assets/${family}/models/${fileName}`],
    });
  }

  const literalPaths = Array.from(modelSource.matchAll(/['"](\/design-assets\/[^/]+\/models\/[^'"]+)['"]/g), (match) => normalizePublicPath(match[1]));
  literalPaths.forEach((path) => records.push({
    id: `model:${path}`,
    family: path.split('/')[2] ?? 'model',
    source: 'design model',
    candidates: [path],
  }));

  return records.filter((record, index) => records.findIndex((candidate) => candidate.id === record.id) === index);
}

function diskPath(publicPath) {
  return join(publicRoot, publicPath.replace(/^\//, ''));
}

function listDesignAssets(directory) {
  if (!existsSync(directory)) return [];

  return readdirSync(directory).flatMap((name) => {
    const absolutePath = join(directory, name);
    if (statSync(absolutePath).isDirectory()) return listDesignAssets(absolutePath);
    if (!supportedExtensions.includes(extname(name).slice(1).toLowerCase())) return [];
    return [`/${relative(publicRoot, absolutePath).split(sep).join('/')}`];
  });
}

const records = [...catalogAssetRecords(), ...modelAssetRecords()];
const results = records.map((record) => ({
  ...record,
  resolvedPath: record.candidates.find((candidate) => existsSync(diskPath(candidate))) ?? null,
}));
const found = results.filter((record) => record.resolvedPath);
const missing = results.filter((record) => !record.resolvedPath);
const usedPaths = new Set(found.map((record) => record.resolvedPath));
const allAssets = listDesignAssets(join(publicRoot, 'design-assets')).sort();
const unused = allAssets.filter((path) => !usedPaths.has(path));
const foundByFamily = Object.entries(Object.groupBy(found, (record) => record.family))
  .map(([family, familyRecords]) => `${family}: ${familyRecords.length}`)
  .sort();

console.log(`Design assets required: ${records.length}`);
console.log(`Design assets found: ${found.length}`);
console.log(`Design assets missing: ${missing.length}`);
console.log(`Design assets unused: ${unused.length}`);
console.log(`Found by garment: ${foundByFamily.join(', ')}`);

if (missing.length > 0) {
  console.log('\nMissing files:');
  missing.forEach((record) => console.log(`- ${record.candidates[0]} (${record.source})`));
}

if (unused.length > 0) {
  console.log('\nUnused files:');
  unused.forEach((path) => console.log(`- ${path}`));
}

if (missing.length > 0) process.exitCode = 1;
