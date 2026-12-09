# 第 1 单元：基础

> 译自 <https://huggingface.co/learn/training-agents-course/unit1/introduction>

当你微调一个对话模型时，每条训练样本通常只是对话中的一次回答：一个要模仿的回答、一对要比较优劣的回答，或给模型自己写的回答打个分。训练 Agent 用的是同一套工具，但 Agent 的输出是一个循环。它与工具协作——网页搜索、API 或代码解释器。模型请求一个工具，工具的结果回来，模型决定下一步做什么，如此往复直到任务完成。回来的东西取决于模型做过什么。例如一个编码 Agent，它会写一些代码、运行它、读错误、改代码，然后才作答。训练必须把这一整段序列纳入考虑。

本单元从「训练 Agent 与训练对话模型相比，什么变了」讲起，并给出后续全课程使用的关键术语（model、scaffolding、harness、environment、agent、rollout、trajectory、trace、reward、trainer）。这些词人们用得很随意，所以我们为每个词固定一个含义。

然后你会看到 Agent 轨迹长什么样——既包括你的代码看到的消息，也包括模型实际被训练的 token——以及如何评估一个 Agent，从而判断训练到底有没有帮助。

最后在动手练习里，你会测量自己的**基线**，也就是模型在任何训练之前的得分。训练这个模型的各个单元，会在与每个训练后模型相同的作业里重新评估它，并在那里做对比。

## 贯穿全课的示例

贯穿全课的是一个小的编码 Agent：

- **模型：** [Qwen3-1.7B](https://huggingface.co/Qwen/Qwen3-1.7B)，一个已经会调用工具的小型开源模型。
- **任务：** 来自 [MBPP](https://huggingface.co/datasets/google-research-datasets/mbpp)（Mostly Basic Python Problems）的 Python 题，约 1,000 道简短的入门级编程题。每题要求写一个函数，并附带测试，通常三道。提示里会把第一道测试作为示例给出，其余测试 Agent 看不到。课程脚本把它们称为**隐藏测试**，尽管第一道就在提示里。编程是很好的试验场，因为你可以通过运行测试来检验答案。
- **工具：** `run_python`，在一个实时的 Python 会话里运行代码。函数和变量在多次调用之间保留，所以模型可以写一个函数、试用它、再修好它。
- **得分：** 最终函数通过的测试比例，包含示例那一道。三道测试的情况下，一道题得分是 0、1/3、2/3 或 1。

我们刻意选了一个小任务。每次运行都短而便宜，一次完整评估在一张小 GPU 上 10 到 15 分钟跑完，得分就是一个简单的测试比例，所以你能看清每种训练方法改变了什么。代价是大多数回合都很短：一个强模型通常一次工具调用加一个回答就解掉一道 MBPP 题。实验室训练的 Agent 处理的任务要长得多。例如 [Kimi K3 的报告](https://huggingface.co/papers/2607.24653)把「百万 token 级 Agentic RL」列为其能力之一（[One sandbox per rollout](https://huggingface.co/blog/sergiopaniego/rl-environments-2026) 汇总了各家实验室的报告）。方法是同一套，而第 5、6 单元会在完整的多轮循环上训练，任务更长，Agent 必须先探查数据文件才能作答。

下面是 Agent 被评估用的那些 MBPP 题。每行给出题目描述、参考解和测试：

> 原文此处内嵌了 MBPP 数据集的浏览器视图：<https://huggingface.co/datasets/google-research-datasets/mbpp>

第 2 到第 4 单元训练的是同一个 Agent，因此你可以在同一个作业里把每种方法与基座模型做对比。第 5、6 单元换到一个后续回合更重要的任务上：用 Qwen3.5-2B 回答关于数据文件的问题，并为它测量一条新基线。下面这张图说明每个单元的方法从什么信号里学习。其中有些词你可能没见过，不必担心，每个单元都从头讲解自己的方法。

> 插图：*Five ways to train an agent, one per unit*（交互图）
> <https://training-agents-course-figures.static.hf.space/unit1-five-ways.html>
> 图注：第 2 到第 5 单元各用一种不同的信号训练 Agent，第 6 单元改变的是训练的运行方式。第 1 到第 4 单元用 Qwen3-1.7B 借助 `run_python` 解 Python 题，第 5、6 单元用 Qwen3.5-2B 回答关于数据文件的问题。

---

[← 上一篇：故障排查](../unit0/troubleshooting.md) · [课程索引](../README.md) · [下一篇：从回答到轨迹 →](from-responses-to-trajectories.md)
