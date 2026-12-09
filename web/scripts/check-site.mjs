import assert from 'node:assert/strict';
import { readdir, readFile, stat } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { load } from 'cheerio';

const root = fileURLToPath(new URL('../dist/', import.meta.url));
const base = (process.env.BASE_PATH || '/').replace(/\/?$/, '/');
const origin = 'https://foocker.github.io';
const repositoryRoot = path.resolve(root, '../..');
const errors = [];
async function walk(directory) {
  const files = [];
  for (const item of await readdir(directory, { withFileTypes: true })) {
    const target = path.join(directory, item.name);
    if (item.isDirectory()) files.push(...await walk(target));
    else if (item.name.endsWith('.html')) files.push(target);
  }
  return files;
}
const files = await walk(root);
assert.equal(files.length, 38, 'Homepage, 36 reader documents (14 book + 22 course) and 404 must build');
const parsed = new Map();
for (const file of files) parsed.set(file, load(await readFile(file, 'utf8')));
let links = 0;
let images = 0;
let mathPages = 0;
for (const [file, $] of parsed) {
  const route = base + path.relative(root, file).replaceAll(path.sep, '/').replace(/index\.html$/, '');
  const context = new URL(route, origin);
  assert.equal($('html').attr('lang'), 'zh-CN');
  assert.equal($('main').length, 1);
  assert.equal($('h1').length, 1, `${route}: one document title`);
  assert.ok($('meta[name=description]').attr('content'));
  if ($('.katex').length) mathPages++;
  if ($('.katex-error').length) errors.push(`${route}: invalid TeX`);
  if (/\{\.unnumbered\}|\{height=\d+%\}/.test($('.prose').text())) errors.push(`${route}: print metadata leaked`);
  images += $('.prose figure img').length;
  for (const element of $('a[href], img[src], script[src], link[href]').toArray()) {
    const raw = $(element).attr('href') || $(element).attr('src');
    if (!raw || /^(mailto:|tel:|data:|javascript:)/.test(raw)) continue;
    const target = new URL(raw, context);
    const sourcePrefix = '/foocker/ai-agent-book-readable/blob/main/';
    if (target.origin === 'https://github.com' && target.pathname.startsWith(sourcePrefix)) {
      const source = path.join(repositoryRoot, decodeURIComponent(target.pathname.slice(sourcePrefix.length)));
      try { await stat(source); } catch { errors.push(`${route}: missing repository source ${raw}`); }
    }
    if (target.origin !== origin) continue;
    if (!target.pathname.startsWith(base)) { errors.push(`${route}: link escaped base ${raw}`); continue; }
    const local = path.join(root, decodeURIComponent(target.pathname.slice(base.length)));
    let resolved = local;
    try { if ((await stat(resolved)).isDirectory()) resolved = path.join(resolved, 'index.html'); await stat(resolved); }
    catch { errors.push(`${route}: missing target ${raw}`); continue; }
    if (target.hash && parsed.has(resolved)) {
      const id = decodeURIComponent(target.hash.slice(1));
      if (!parsed.get(resolved)('[id]').toArray().some((node) => parsed.get(resolved)(node).attr('id') === id)) errors.push(`${route}: missing fragment ${raw}`);
    }
    links++;
  }
}
assert.equal(images, 69, 'Every book figure must appear');
assert.ok(mathPages >= 4, 'Mathematical chapters must render KaTeX');
await stat(path.join(root, 'pagefind', 'pagefind.js'));
assert.deepEqual(errors, []);
console.log(`Verified ${files.length} pages, ${links} local links/assets, ${images} book figures, math on ${mathPages} pages, and the search index (base: ${base}).`);
