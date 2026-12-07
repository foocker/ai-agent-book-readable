import type { MarkdownInstance } from 'astro';

export const repo = 'https://github.com/foocker/ai-agent-book-readable';
export const base = import.meta.env.BASE_URL.replace(/\/?$/, '/');
export const url = (path = '') => base + path.replace(/^\//, '');
const sources = import.meta.glob<MarkdownInstance<Record<string, unknown>>>('../../../*.md', { eager: true });
const definitions = [
  ['introduction', 'introduction.md', '前言', '阅读方法与实验入口'],
  ['chapter1', 'chapter1.md', 'AI Agent 入门', '从模型、上下文和工具，到一个完整的执行循环。'],
  ['chapter2', 'chapter2.md', '上下文工程', '组织消息、管理缓存，让模型看见这一步需要的信息。'],
  ['chapter3', 'chapter3.md', '用户记忆和知识库', '保存经验，用检索找回相关事实与知识。'],
  ['chapter4', 'chapter4.md', '工具', '设计清楚的接口，把决策落实为可靠的操作。'],
  ['chapter5', 'chapter5.md', 'Coding Agent 与通用 Agent', '用代码完成任务，也用代码创造新的能力。'],
  ['chapter6', 'chapter6.md', '交互：观测与动作空间的扩展', '从异步事件与语音，走向屏幕和物理世界。'],
  ['chapter7', 'chapter7.md', 'Agent 的评估', '定义成功、分析失败，用证据判断一次改进。'],
  ['chapter8', 'chapter8.md', '模型后训练', '理解监督微调、强化学习与奖励设计。'],
  ['chapter9', 'chapter9.md', 'Agent 的持续进化', '把运行经验转化成经过验证、可以复用的改进。'],
  ['chapter10', 'chapter10.md', '多 Agent 协作', '分配任务、交接信息，让多个成员共同完成工作。'],
  ['afterword', 'afterword.md', '后记', '回到任务、行动与验证'],
  ['experiments', '实验索引.md', '实验索引', '5 个可选实验与离线入口'],
  ['about', '编订说明.md', '关于本版', '来源、删节范围与编订说明'],
] as const;

export const documents = definitions.map(([id, file, title, description]) => {
  const source = sources[`../../../${file}`];
  if (!source) throw new Error(`Missing book source: ${file}`);
  const raw = source.rawContent();
  const cjk = raw.match(/[\u3400-\u9fff]/g)?.length || 0;
  const words = raw.replace(/[\u3400-\u9fff]/g, ' ').split(/\s+/).filter(Boolean).length;
  const number = id.startsWith('chapter') ? Number(id.slice(7)) : undefined;
  return { id, file, title, description, number, source, raw, href: url(id + '/'), minutes: Math.max(1, Math.ceil(cjk / 400 + words / 220)) };
});
export const chapters = documents.filter((doc) => doc.number);
export type BookDocument = (typeof documents)[number];
