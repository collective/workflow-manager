// Checks the translations of an Aurora add-on.
//
// Plone Aurora has no message extraction: an add-on keeps one
// `locales/<language>/common.json` per language by hand. This checks that
//
// - every catalog is valid JSON,
// - every key the source uses with `t('<key>'...)` is in the English catalog,
// - every other language has the same keys as English, no more, no fewer.
//
// Usage: node scripts/check-locales.mjs <add-on folder>
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const [addonDir] = process.argv.slice(2);
if (!addonDir) {
  console.error('Usage: node scripts/check-locales.mjs <add-on folder>');
  process.exit(2);
}
const localesDir = join(addonDir, 'locales');
const SOURCE = /\.(js|jsx|ts|tsx)$/;
const SKIP = new Set(['node_modules', 'dist', 'build', 'locales']);
// `t('workflowManager.play'` or `t("workflowManager.play"`, with an optional `i18n.` prefix.
const T_CALL = /\bt\(\s*['"]([\w.-]+)['"]/g;

/** The dotted keys of the strings in a catalog. */
function keysOf(value, prefix = '') {
  if (value === null || typeof value !== 'object') return [prefix];
  return Object.entries(value).flatMap(([key, child]) =>
    keysOf(child, prefix ? `${prefix}.${key}` : key),
  );
}

/** The source files of the add-on, outside tests. */
function sourceFiles(dir) {
  return readdirSync(dir).flatMap((name) => {
    if (SKIP.has(name)) return [];
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return sourceFiles(path);
    return SOURCE.test(name) && !/\.(test|stories)\./.test(name) ? [path] : [];
  });
}

const problems = [];
const catalogs = {};
for (const language of readdirSync(localesDir).sort()) {
  const file = join(localesDir, language, 'common.json');
  try {
    catalogs[language] = new Set(
      keysOf(JSON.parse(readFileSync(file, 'utf-8'))),
    );
  } catch (error) {
    problems.push(`${relative(addonDir, file)}: ${error.message}`);
  }
}

const english = catalogs.en;
if (!english) {
  problems.push('locales/en/common.json: missing');
} else {
  const used = new Map();
  for (const file of sourceFiles(addonDir)) {
    for (const [, key] of readFileSync(file, 'utf-8').matchAll(T_CALL)) {
      if (!used.has(key)) used.set(key, relative(addonDir, file));
    }
  }
  for (const [key, file] of [...used].sort()) {
    if (!english.has(key)) problems.push(`en: missing "${key}" (used in ${file})`);
  }
  for (const [language, keys] of Object.entries(catalogs)) {
    if (language === 'en') continue;
    for (const key of english) {
      if (!keys.has(key)) problems.push(`${language}: missing "${key}"`);
    }
    for (const key of keys) {
      if (!english.has(key)) problems.push(`${language}: "${key}" is not in en`);
    }
  }
}

if (problems.length) {
  console.error(problems.join('\n'));
  console.error(`\n${problems.length} translation problems`);
  process.exit(1);
}
console.log(
  `Translations in sync: ${Object.keys(catalogs).length} languages, ${english.size} keys`,
);
