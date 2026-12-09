import { readFileSync } from 'node:fs';
import { posix } from 'node:path';
import { fileURLToPath } from 'node:url';

// Adapted from bojieli/ai-agent-book's web reader (Apache-2.0).
// Only the rendered view changes; the source Markdown and SVGs stay untouched.
export function readableMarkdown({ base = '/' } = {}) {
  const prefix = '/' + base.split('/').filter(Boolean).join('/');
  const path = (value) => (prefix === '/' ? '/' : prefix + '/') + value;
  const routes = { 'README.md': '', '实验索引.md': 'experiments/', '编订说明.md': 'about/' };
  const repository = 'https://github.com/foocker/ai-agent-book-readable';
  const root = fileURLToPath(new URL('../../../', import.meta.url)).replaceAll('\\', '/').replace(/\/$/, '');
  return (tree, file) => {
    if (tree.children[0]?.type === 'heading' && tree.children[0].depth === 1) tree.children.shift();
    // 课程译文放在 hf-training-agents/<unit>/ 下，相对链接要相对当前文件解析。
    const source = String(file.path || file.history?.[0] || '').replaceAll('\\', '/');
    const relative = source.startsWith(root + '/') ? source.slice(root.length + 1) : source;
    const directory = relative.includes('/') ? relative.slice(0, relative.lastIndexOf('/')) : '';
    const resolve = (name) => (name.startsWith('.') || directory ? posix.normalize(posix.join(directory, name)) : name);

    const walk = (node) => {
      if (node.type === 'heading') {
        const last = node.children?.at(-1);
        if (last?.type === 'text') last.value = last.value.replace(/\s*\{[^}]*\}\s*$/, '');
      }
      if (node.type === 'paragraph' && node.children?.length === 1) {
        const expression = node.children[0];
        const start = expression.position?.start.offset;
        if (expression.type === 'inlineMath' && start != null && String(file.value).slice(start).startsWith('$$')) {
          node.type = 'math';
          node.value = expression.value;
          node.data = { hName: 'pre', hChildren: [{ type: 'element', tagName: 'code', properties: { className: ['language-math', 'math-display'] }, children: [{ type: 'text', value: expression.value }] }] };
          delete node.children;
        }
      }
      if (node.children) node.children = node.children.filter((child, i, siblings) => !(child.type === 'text' && /^\{(?:height|width)=[\d.]+%\}$/.test(child.value.trim()) && siblings[i - 1]?.type === 'image'));
      if (node.type === 'paragraph' && node.children?.length === 1 && node.children[0].type === 'image') {
        node.data = { ...node.data, hName: 'figure' };
        node.children.push({ type: 'paragraph', data: { hName: 'figcaption' }, children: [{ type: 'text', value: node.children[0].alt || '' }] });
      }
      if (node.type === 'image' && node.url.startsWith('images/')) {
        const original = node.url;
        node.url = path(original);
        const svg = readFileSync(new URL('../../public/' + original, import.meta.url), 'utf8');
        const dimensions = svg.match(/viewBox="[\d.\s-]+\s([\d.]+)\s([\d.]+)"/);
        node.data = { ...node.data, hProperties: { ...node.data?.hProperties, loading: 'lazy', decoding: 'async', ...(dimensions ? { width: Number(dimensions[1]), height: Number(dimensions[2]) } : {}) } };
      }
      if (node.type === 'link' && !/^(?:[a-z][a-z\d+.-]*:|#|\/)/i.test(node.url)) {
        const [raw, fragment] = node.url.split('#');
        const name = resolve(raw);
        const suffix = fragment ? '#' + fragment : '';
        const course = name.match(/^hf-training-agents\/(unit\d+)\/([\w-]+)\.md$/);
        if (course) node.url = path(`course/${course[1]}/${course[2]}/`) + suffix;
        else if (name.startsWith('hf-training-agents/')) node.url = `${repository}/blob/main/${name.split('/').map(encodeURIComponent).join('/')}` + suffix;
        else if (name in routes) node.url = path(routes[name]) + suffix;
        else if (/^(chapter\d+|introduction|afterword)\.md$/.test(name)) node.url = path(name.replace('.md', '/')) + suffix;
        else if (name === 'LICENSE') node.url = 'https://github.com/foocker/ai-agent-book-readable/blob/main/LICENSE';
        else if (/^(?:chapter\d+\/|scripts\/|EXPERIMENTS\.md$|experiments\.json$|experiment-files\.json$)/.test(name)) node.url = 'https://github.com/foocker/ai-agent-book-readable/blob/main/' + name + suffix;
      }
      node.children?.forEach(walk);
    };
    walk(tree);
  };
}

export function chineseFootnotes() {
  return (tree) => {
    const walk = (node) => {
      if (node.type === 'element' && node.properties?.id === 'footnote-label') node.children = [{ type: 'text', value: '注释与来源' }];
      if (node.type === 'element' && typeof node.properties?.ariaLabel === 'string') node.properties.ariaLabel = node.properties.ariaLabel.replace('Back to reference', '返回正文');
      node.children?.forEach(walk);
    };
    walk(tree);
  };
}
