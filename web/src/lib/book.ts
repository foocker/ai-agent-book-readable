import type { MarkdownInstance } from 'astro';

export const repo = 'https://github.com/foocker/ai-agent-book-readable';
export const base = import.meta.env.BASE_URL.replace(/\/?$/, '/');
export const url = (path = '') => base + path.replace(/^\//, '');

const sources = import.meta.glob<MarkdownInstance<Record<string, unknown>>>('../../../*.md', { eager: true });
const courseSources = import.meta.glob<MarkdownInstance<Record<string, unknown>>>('../../../hf-training-agents/*/*.md', { eager: true });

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

/** 课程译文：按单元分组，单元内按官方 _toctree 顺序。 */
export const courseUnits = [
  {
    id: 'unit0',
    number: 0,
    title: 'Unit 0 · 欢迎',
    description: '课程概览、入门引导、环境准备与故障排查。',
    pages: [
      ['introduction', '欢迎来到「训练 Agent」课程', '课程主线、单元表、费用与时间、两张证书'],
      ['onboarding', '入门引导', '账号、HF Jobs 计费、Trackio、让 Agent 替你跑课'],
      ['setup', '环境准备', '安装 uv 与 hf CLI、细粒度 token、第一个作业'],
      ['troubleshooting', '故障排查', '超时、OOMKilled、vLLM 起不来、token 泄漏'],
    ],
  },
  {
    id: 'unit1',
    number: 1,
    title: 'Unit 1 · 基础',
    description: '训练一个 Agent 意味着什么，如何读轨迹、如何评估。',
    pages: [
      ['introduction', '基础', '从单个回答到循环；Qwen3-1.7B、MBPP 与 run_python'],
      ['from-responses-to-trajectories', '从回答到轨迹', '后训练简说、Agent 循环、rollout 与信用分配'],
      ['vocabulary', '关键术语', 'model、scaffolding、harness、trace；白盒与黑盒'],
      ['anatomy-of-a-trace', '一条轨迹的解剖', '消息列表与 token 序列、chat template、loss mask'],
      ['evaluating-agents', '评估 Agent', '噪声、恢复率、bootstrap 区间、遗忘与保持'],
      ['hands-on', '动手练习：测量基线', 'solve_one 全代码、运行命令、RESULT 行怎么读'],
      ['quiz', '测验', '8 道题，附答案与解析'],
      ['advanced', '进阶：再往深处走', '模板不一致、数据污染、pass@k、LLM 作评判'],
      ['conclusion', '小结', '要点回顾与延伸阅读'],
    ],
  },
  {
    id: 'unit2',
    number: 2,
    title: 'Unit 2 · 在 Agent 轨迹上做 SFT',
    description: '用教师模型取轨迹，只在 assistant 轮次上计算损失。',
    pages: [
      ['introduction', '在 Agent 轨迹上做 SFT', 'SFT 与对话模型微调的区别、本单元四个问题'],
      ['learning-from-traces', '从轨迹中学习', '教师 Qwen3-32B、同 harness、拒绝采样'],
      ['trace-datasets', '轨迹数据集', 'messages 与 tools 两列、别把密钥写进轨迹'],
      ['completion-only-loss', '只在 assistant 轮次上训练', 'loss mask、generation 标记、交叉熵公式'],
      ['hands-on', '动手练习：在轨迹上做 SFT', '生成轨迹、训练、loss 曲线与全部设置'],
      ['evaluate', '对基线做评估', '0.480 → 0.719，恢复率为何下降'],
      ['quiz', '测验', '5 道题，附答案与解析'],
      ['advanced', '进阶：再往深处走', '先 SFT 再 RL、LoRA、保留哪些轨迹'],
      ['conclusion', '小结', '要点回顾与延伸阅读'],
    ],
  },
] as const;

const courseDefinitions = courseUnits.flatMap((unit) =>
  unit.pages.map(([page, title, description]) => ({
    id: `course/${unit.id}/${page}`,
    file: `hf-training-agents/${unit.id}/${page}.md`,
    title,
    description,
    section: 'course' as const,
    unit: { id: unit.id, number: unit.number, title: unit.title },
  })),
);

const bookDefinitions = definitions.map(([id, file, title, description]) => ({
  id,
  file,
  title,
  description,
  section: 'book' as const,
  unit: undefined,
}));

export const documents = [...bookDefinitions, ...courseDefinitions].map((definition) => {
  const source =
    definition.section === 'course'
      ? courseSources[`../../../${definition.file}`]
      : sources[`../../../${definition.file}`];
  if (!source) throw new Error(`Missing source: ${definition.file}`);
  const raw = source.rawContent();
  const cjk = raw.match(/[\u3400-\u9fff]/g)?.length || 0;
  const words = raw.replace(/[\u3400-\u9fff]/g, ' ').split(/\s+/).filter(Boolean).length;
  const number = definition.id.startsWith('chapter') ? Number(definition.id.slice(7)) : undefined;
  return {
    ...definition,
    number,
    source,
    raw,
    href: url(definition.id + '/'),
    minutes: Math.max(1, Math.ceil(cjk / 400 + words / 220)),
  };
});

export const chapters = documents.filter((doc) => doc.number);
export const bookDocuments = documents.filter((doc) => doc.section === 'book');
export const courseDocuments = documents.filter((doc) => doc.section === 'course');
export type BookDocument = (typeof documents)[number];
