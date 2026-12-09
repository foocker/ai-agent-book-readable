# ai-agent-book-readable

AI Agent 可读精简版。

**[打开 Astro 在线阅读器](https://foocker.github.io/ai-agent-book-readable/)** · [本地运行与构建](web/README.md)

根据 [原稿 book](https://github.com/bojieli/ai-agent-book/tree/2290708c011a17436af18dd67487747952c240f7/book) 删节整理，以原文的定义、解释和例子为主体，合并重复讲解，删去旁支案例与扩展讨论。十章顺序保留，图表沿用原编号；实验仅留 5 个可选项。

从 [前言](introduction.md) 开始阅读；需要动手时查看 [实验索引](实验索引.md)。本次删节范围见 [编订说明](编订说明.md)。

| 章节 | 主要内容 |
| --- | --- |
| [第一章：AI Agent 入门](chapter1.md) | Agent 的组成、ReAct 循环、Harness、工作流与自主执行 |
| [第二章：上下文工程](chapter2.md) | 消息与工具调用、缓存、提示词、Skills、状态与压缩 |
| [第三章：用户记忆和知识库](chapter3.md) | 记忆表示与框架、RAG、OpenViking、知识更新 |
| [第四章：工具](chapter4.md) | 接口与参数设计、MCP、工具发现、感知与执行 |
| [第五章：Coding Agent 与通用 Agent](chapter5.md) | 开发流程、故障恢复、搜索与编辑、用代码完成任务 |
| [第六章：交互](chapter6.md) | 异步事件、语音、Computer Use、机器人控制 |
| [第七章：Agent 的评估](chapter7.md) | 成功标准、评估环境、评分、失败归因、成本与统计 |
| [第八章：模型后训练](chapter8.md) | 训练阶段、SFT、强化学习、环境与奖励设计 |
| [第九章：Agent 的持续进化](chapter9.md) | 从轨迹提炼经验，更新知识、指令、程序与参数 |
| [第十章：多 Agent 协作](chapter10.md) | 分工、上下文隔离、交接、审核、取消与恢复 |
| [后记](afterword.md) | 回到任务、行动与验证 |

另附 Hugging Face 官方课程《训练 Agent》的中文全译（Unit 0–2，22 页，每页一个文件，已并入在线阅读器），作为模型后训练方向的补充读物，见[课程索引](hf-training-agents/README.md)。

想先理解怎样搭建和检验一个 Agent，可以按第一、二、四、七章的顺序阅读，再按需要补其他章节。5 个可选实验的代码与必要样例已移植到本仓库，可通过[实验索引](实验索引.md)打开相应代码或指南，安装与来源见[实验说明](EXPERIMENTS.md)。

内容及插图沿用本仓库的 [许可证](LICENSE)。
