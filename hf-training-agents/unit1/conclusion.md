# 小结

> 译自 <https://huggingface.co/learn/training-agents-course/unit1/conclusion>

本单元你学到了：

- Agent 在一个循环里工作，而这个循环的记录就是 **trajectory**。训练 Agent 意味着在轨迹上训练，而不是在单个回答上训练。
- 课程的关键术语：model、scaffolding、harness、environment、agent、rollout、trajectory、trace、reward、trainer。
- 一条轨迹对你的代码来说是一个消息列表，对模型来说是由 **chat template** 构造出的单一 token 序列。只有 assistant 轮次是模型写的。
- 如何评估这个 Agent，以及你的**基线**：Qwen3-1.7B 在留出 MBPP 题上的得分，用与 Agent 运行时相同的 harness 测出。在我们的运行里它约为 0.49，有工具错误的 rollout 中有 26% 到 35% 仍然通过了全部测试。

改善这个 Agent 最简单的办法，是给它看一个更强的模型如何解决同类任务，再训练它照做。这就是在 Agent 轨迹上做监督微调，也是下一个单元的主题。

## 延伸阅读

- [A curriculum for post-training agents](https://huggingface.co/blog/huggingface/train-agents)，这门课所源自的博客文章
- [Train the agent, not just the model（演讲幻灯片）](https://huggingface.co/spaces/sergiopaniego/train-the-agent-slides)
- [LLM Evaluation Guidebook](https://huggingface.co/spaces/OpenEvals/evaluation-guidebook)，Hugging Face 的 LLM 评估指南，作者 Clémentine Fourrier（[GitHub](https://github.com/huggingface/evaluation-guidebook)）
- [Evaluation](https://rlhfbook.com/c/16-evaluation)，Nathan Lambert 的 RLHF 一书中的评估章节
- [τ-bench](https://huggingface.co/papers/2406.12045)，引入 pass^k（k 次尝试全部成功的概率）的 Agent 基准论文（参见[pass@k 与 pass^k](advanced.md#passk-与-passk)）
- [Agentic Evaluations Workshop](https://www.youtube.com/watch?v=UxMZfbWI3LY&t=3270s)：54:30 起是 Mahesh Sathiamoorthy 讲评分器、评分细则与 Agent 的 pass@k；22:20 起是 Arvind Narayanan 讲 Agent 的可靠性

---

[← 上一篇：进阶](advanced.md) · [课程索引](../README.md) · [下一篇：第 2 单元 在 Agent 轨迹上做 SFT →](../unit2/introduction.md)
