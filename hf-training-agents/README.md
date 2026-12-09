# 训练 Agent（Training Agents）

Hugging Face 官方课程 *Training Agents* 的中文译文，作为本仓库「Agent 训练」方向的补充读物。按单元分目录、每页一个文件，与原课程页面一一对应。

- 原课程：<https://huggingface.co/learn/training-agents-course>
- 源码仓库：<https://github.com/huggingface/training-agents-course>
- 译文依据 `units/en/` 下的原始 mdx 逐页翻译，段落对应原文，不删节；术语保留英文原词（SFT、蒸馏、GRPO、harness、trace、rollout 等）以便与论文和代码对照。
- 原文中的交互插图（托管在 `training-agents-course-figures.static.hf.space`）在译文里以链接加图注的形式保留，点开可看原图。

课程讲语言模型在预训练之后如何被训练成能遵循指令、能解决任务的形态，也就是**后训练**；三种主要方法是监督微调、蒸馏和强化学习，用一个 Agent 作为贯穿案例。

## 单元索引

| 单元 | 主题 | 状态 |
| --- | --- | --- |
| [Unit 0 欢迎](unit0/introduction.md) | 课程概览、入门引导、环境准备、故障排查 | 4 页已译 |
| [Unit 1 基础](unit1/introduction.md) | 训练 Agent 意味着什么、读轨迹、评估 Agent | 9 页已译 |
| [Unit 2 在 Agent 轨迹上做 SFT](unit2/introduction.md) | 拒绝采样取轨迹、loss 掩码、对基线评估 | 9 页已译 |
| Unit 3 蒸馏 | 从教师的 token 或概率中学习 | 原文即将上线 |
| Unit 4 用 GRPO 做强化学习 | 从模型自己答案上的得分中学习 | 原文即将上线 |
| Unit 5 RL 环境 | 在环境中跨多轮行动，数据分析任务 | 原文即将上线 |
| Unit 6 框架与规模 | 异步训练、每次 rollout 一个沙箱、真实 harness | 原文即将上线 |
| Unit 7 结课项目 | 在数据分析任务上训练 Qwen3.5-2B | 原文即将上线 |

> 译制时（2026 年 12 月）源仓库只有 Unit 0 至 Unit 2 的内容，Unit 3 至 Unit 7 尚未发布。

## 各页目录

**Unit 0 · 欢迎**

| # | 页面 | 内容 |
| --- | --- | --- |
| 1 | [欢迎来到「训练 Agent」课程](unit0/introduction.md) | 课程主线、为什么训练自己的 Agent、单元表、费用与时间、两张证书 |
| 2 | [入门引导](unit0/onboarding.md) | 账号、HF Jobs 与计费、Trackio、谁来启动练习、让 Agent 替你跑课 |
| 3 | [环境准备](unit0/setup.md) | 安装 uv 与 hf CLI、细粒度 token、第一个作业、Trackio 曲线、Agent skill |
| 4 | [故障排查](unit0/troubleshooting.md) | 超时、OOMKilled、vLLM 起不来、模型看起来坏掉、token 泄漏 |

**Unit 1 · 基础**

| # | 页面 | 内容 |
| --- | --- | --- |
| 1 | [基础](unit1/introduction.md) | 从单个回答到循环；贯穿示例：Qwen3-1.7B + MBPP + `run_python` |
| 2 | [从回答到轨迹](unit1/from-responses-to-trajectories.md) | 后训练简说、Agent 循环、rollout / trajectory / reward、信用分配 |
| 3 | [关键术语](unit1/vocabulary.md) | model、scaffolding、harness、environment、agent、trace、trainer；白盒与黑盒 |
| 4 | [一条轨迹的解剖](unit1/anatomy-of-a-trace.md) | 消息列表 vs token 序列、chat template、工具结果落在 user 轮次 |
| 5 | [评估 Agent](unit1/evaluating-agents.md) | 留出题、噪声、恢复率、`[compare]` 行与 bootstrap 区间、遗忘与保持 |
| 6 | [动手练习：测量基线](unit1/hands-on.md) | `solve_one` 全代码、运行命令、`RESULT` 行怎么读、开启思考的对照 |
| 7 | [测验](unit1/quiz.md) | 8 道题，附答案与解析 |
| 8 | [进阶](unit1/advanced.md) | 模板不一致、数据污染、pass@k 与 pass^k、LLM 作评判 |
| 9 | [小结](unit1/conclusion.md) | 要点回顾与延伸阅读 |

**Unit 2 · 在 Agent 轨迹上做 SFT**

| # | 页面 | 内容 |
| --- | --- | --- |
| 1 | [在 Agent 轨迹上做 SFT](unit2/introduction.md) | SFT 与对话模型微调的区别、本单元四个问题 |
| 2 | [从轨迹中学习](unit2/learning-from-traces.md) | 教师 Qwen3-32B、同 harness、拒绝采样、1,380/1,856 条 |
| 3 | [轨迹数据集](unit2/trace-datasets.md) | `messages` 与 `tools` 两列、参数存成字典、别把密钥写进轨迹 |
| 4 | [只在 assistant 轮次上训练](unit2/completion-only-loss.md) | loss mask、`{% generation %}` 标记、交叉熵公式 |
| 5 | [动手练习：SFT](unit2/hands-on.md) | 生成轨迹 + 训练两步、loss 曲线、全部训练设置与默认值对照 |
| 6 | [对基线做评估](unit2/evaluate.md) | 0.480 → 0.719、恢复率下降的五个作业数据 |
| 7 | [测验](unit2/quiz.md) | 5 道题，附答案与解析 |
| 8 | [进阶](unit2/advanced.md) | 先 SFT 再 RL、LoRA 与全量微调对比、保留哪些轨迹 |
| 9 | [小结](unit2/conclusion.md) | 要点回顾与延伸阅读 |

## 与本仓库正文的对应关系

课程偏「动手训练一个模型」，本仓库正文偏「理解并搭建一个 Agent」，两边的交集：

| 课程单元 | 可对照阅读 |
| --- | --- |
| Unit 1 基础、评估 | [第七章：Agent 的评估](../chapter7.md) |
| Unit 2 SFT | [第八章：模型后训练](../chapter8.md) |
| Unit 5 RL 环境、Unit 6 框架与规模 | [第八章](../chapter8.md)、[第九章：Agent 的持续进化](../chapter9.md) |
| Unit 7 结课项目 | [实验索引](../实验索引.md) 中的可选项 |

## 费用与时间（摘自课程原文）

做完第 1 至第 6 单元的全部练习与评估，作业费用约 21 到 22.50 美元；按每周 4 到 6 小时计，整门课连同结课项目约需两个月。阅读与测验不产生费用，只有提交到 HF Jobs 的作业消耗额度。Unit 1 的基线评估约 0.20 美元，Unit 2 的取轨迹加训练约 2.20 美元。

---

[返回阅读目录](../README.md)
