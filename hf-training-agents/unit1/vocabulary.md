# 关键术语

> 译自 <https://huggingface.co/learn/training-agents-course/unit1/vocabulary>

Agent 相关的词汇还没有定型，不同项目会用同一个词指不同的东西。本页为每个术语固定一个含义，依据是 Hugging Face 博客上的 [agent glossary](https://huggingface.co/blog/agent-glossary) 一文。

## 运行一个 Agent

- **Model（模型）：** 就是那个 LLM。文本进，文本出。它可以写出「我想调用某个工具」，但它自己不能执行任何东西，也不在调用之间保留记忆。
- **Scaffolding（脚手架）：** 提供给模型作为工作依据的东西。系统提示、任务提示、工具描述，以及它的回答必须遵循的格式。
- **Harness（运行框架）：** 驱动模型的循环。它调用模型，把每个工具调用转交给执行方，把结果追加进对话，并决定何时停止。它也决定模型能看到此前哪些步骤的内容。我们的 harness 每一轮都把整段对话发回去。
- **Environment（环境）：** Agent 行动于其中的世界。它保存状态，执行 harness 交给它的工具调用，并能检查最终结果。
- **Agent：** 模型，加上围绕它、使它能够行动的一切。常见的简写是 *agent = model + harness*，这里的「harness」取广义，包含 scaffolding。

在贯穿示例里，每一个都对应动手脚本中一段具体的代码：

- scaffolding 是任务提示（`TASK_TEMPLATE`）和 `run_python` 工具的描述（`TOOLS`）；
- harness 是 [`scripts/unit1/evaluate.py`](https://github.com/huggingface/training-agents-course/blob/main/scripts/unit1/evaluate.py) 里的 `solve_one` 函数，约 50 行 Python：调用模型、把它的 `run_python` 调用交给环境、追加输出、重复，最多六次；
- environment 是编码环境服务器，它给每次 rollout 一个独立的实时 Python 会话，执行代码，并在最后运行该题的测试。

这个 harness 是我们自己写的，所以它是一个**白盒**：每个提示、每次工具调用、每个 token 我们都看得见。第 2 到第 5 单元通过白盒循环训练（我们的或 TRL 的），第 6 单元则讲如何通过 **黑盒** Agent（如 OpenCode）训练——在那里训练器只能看到它们发给模型的请求。第 6 单元有一张图对比两者。

> 插图：*White-box and black-box harnesses*（交互图）
> <https://training-agents-course-figures.static.hf.space/unit1-white-black-box.html>
> 图注：用我们的 harness，训练器能看到并控制每个提示、每次工具调用和每个 token。用 OpenCode 这类产品化的 harness，它只能通过代理看到发往模型的请求和最终结果。

Claude Code、Codex、OpenCode、Pi 这类产品，广义上说也是 harness，只是内置了自己的 scaffolding。训练时把它们区分开会有帮助：改 scaffolding 改变的是模型读到的文本，改 harness 改变的是它的回合如何被执行。

本课程说「训练一个 Agent」，指的是更新模型的权重，使它在自己的 harness 里表现更好。scaffolding、harness 和环境都不变。模型是从 Agent 运行时发生的事情里学习——连同工具和工具返回的结果——而不是从单个回答里学习。

## 训练一个 Agent

对 Agent 的一次运行，课程用三个词，各在特定语境下使用：

- **Rollout：** 让 Agent 在一个任务上跑一次，从任务开始到最终答案。
- **Trajectory（轨迹）：** 一次 rollout 的记录，由任务、每条模型消息和每个工具结果构成。
- **Trace：** 被存储或记录下来的 trajectory，通常作为数据集里的训练数据。本单元已经用它指你读到的示例运行；从第 2 单元起，trajectory 变成数据集，页面里多半直接说 trace。

再看几个训练本身的词：

- **Reward（奖励）：** 一个数字，表示某次 rollout 有多好。在贯穿示例里，它是该题测试通过的比例，也就是本单元称为「得分」的那个数。
- **Trainer（训练器）：** 拿到轨迹，以及（在方法需要时）奖励或教师的概率，去更新模型权重的代码。本课程的训练器来自 [TRL](https://huggingface.co/docs/trl)。

其他术语，如 episode、policy、attempt，会在课程首次使用它们的地方定义。

## 这些术语如何串起来

本课程的每种方法形状相同：rollout 产生 trajectory，训练器用它们更新模型权重。区别在于谁跑 rollout，以及训练器随之拿到什么信号。

- **监督微调（第 2 单元）：** 由一个更强的模型在训练之前跑一次 rollout。训练器拿到它的 trace，训练我们的模型写出相同的 assistant 轮次。测试只用来决定保留哪些 trace。训练期间没有奖励，trace 也不会变。
- **蒸馏（第 3 单元）：** 由我们的模型写出文本，一个更强的教师模型给出每个 token 的概率。训练器把我们的模型概率拉向教师的概率。
- **强化学习（第 4 到第 6 单元）：** 由我们的模型生成 rollout，每个 rollout 得到一个奖励，训练器让奖励更高的 rollout 更可能出现。然后循环重新开始，用更新后的模型。第 4 单元里一次 rollout 只是模型的第一轮，这样奖励简单，因为它只需运行一段代码。从第 5 单元起就是完整循环，由环境中的 harness 驱动。

下面这张图从强化学习循环开始，本页大多数术语都在那里一起出现。切换到 SFT 或蒸馏，就能看到哪些环节变了。

> 插图：*How the pieces fit together during training*（交互图，可切换 SFT / 蒸馏 / 强化学习）
> <https://training-agents-course-figures.static.hf.space/unit1-training-loop.html>
> 图注：强化学习的循环。在监督微调里，rollout 来自一个更强的模型，没有奖励。在蒸馏里，教师的 token 概率取代了奖励的位置。

---

[← 上一篇：从回答到轨迹](from-responses-to-trajectories.md) · [课程索引](../README.md) · [下一篇：一条轨迹的解剖 →](anatomy-of-a-trace.md)
