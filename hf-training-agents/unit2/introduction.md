# 第 2 单元：在 Agent 轨迹上做 SFT

> 译自 <https://huggingface.co/learn/training-agents-course/unit2/introduction>

在第 1 单元里，你测量了 Agent 在任何训练之前解留出 MBPP 题的能力。本单元你第一次训练它，用的也是最直接的方法：给模型看 Agent 把任务做好的例子，训练它产出同样的文本。

这就是**监督微调（SFT）**，把基座模型变成对话模型用的也是这个方法。区别在例子的形态：不是单个回答，而是完整的 Agent 轨迹——包含模型的消息、它的工具调用和工具结果，从任务一直到最终答案。

> 插图：*Where each method sits*（交互图，可切换到 SFT / 蒸馏 / 强化学习）
> <https://training-agents-course-figures.static.hf.space/unit3-distillation-map.html?select=sft>
> 图注：SFT 在课程各方法中的位置。行是「学生从谁写的文本里学习」，列是「它从什么信号里学习」。可以选别的格子做对比。每个格子最后一行把这个方法和「学下棋」作类比。

本单元你会学到：

- 如何从一个更大的模型那里取得轨迹——它用与我们 Agent 相同的 [harness](../unit1/vocabulary.md) 解训练题，只保留通过全部测试的运行。
- 一个轨迹数据集长什么样，以及 TRL 如何把它变成训练用的 token。
- 为什么 loss 只算 assistant 轮次，不算提示和工具结果。
- SFT 擅长什么、漏掉了什么。它把得分提高很多，但最终 Agent 从自己错误中恢复的次数变少了。

> **提示**
> 如果 chat template 或 `SFTTrainer` 对你来说是新的，LLM 课程在 [Chat Templates](https://huggingface.co/learn/llm-course/chapter11/2) 和 [Supervised Fine-Tuning](https://huggingface.co/learn/llm-course/chapter11/3) 两节里讲过。

动手练习里，你会生成轨迹、用它训练 Qwen3-1.7B，并在同一个作业里对基座模型做评估。整个练习在 HF Jobs 上约 2.60 美元，含评估。

---

[← 上一篇：第 1 单元 小结](../unit1/conclusion.md) · [课程索引](../README.md) · [下一篇：从轨迹中学习 →](learning-from-traces.md)
