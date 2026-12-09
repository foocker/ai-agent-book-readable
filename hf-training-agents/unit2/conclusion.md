# 小结

> 译自 <https://huggingface.co/learn/training-agents-course/unit2/conclusion>

本单元你学到了：

- 如何为 Agent 构建一个 SFT 数据集：在同一个 harness 里运行一个更强的**教师**，只保留通过测试的运行（**拒绝采样**）。
- **轨迹数据集**长什么样（`messages` 和 `tools`），以及 chat template 如何把它变成 token。
- 为什么 loss 只算 **assistant 轮次**，以及 TRL 是如何找到它们的。
- SFT 在一个作业里把 Agent 的得分从 0.480 提高到 0.719，提升 0.239、95% 区间远在 0 以上；而在我们的评估中，它**从错误中恢复的频率**比训练前更低，这与「轨迹里几乎从不含错误」相符。

因为 SFT 是在别人的运行上训练，学生永远看不到自己的错误，也几乎没有练习修错的机会。下一个单元里，学生自己写尝试，教师则为它尝试的每个 token 给出概率。

## 延伸阅读

- [SFT on agent traces（直播）](https://www.youtube.com/watch?v=rNgUoH7Wbv8&t=2460s)：41:00 起，用纯 PyTorch 写出 SFT 的 loss 与掩码，然后看 Trackio 里的训练曲线。它那里的掩码只覆盖 user 轮次，而本课程也把工具结果掩掉
- [OpenEnv 教程：SFT warmup](https://openenv.github.io/OpenEnv/main/tutorials/sft-warmup)
- [SFT Trainer 文档](https://huggingface.co/docs/trl/sft_trainer)
- [Post-Training AI](https://www.oreilly.com/library/view/post-training-ai/0642572382193/)，Ben Burtenshaw 著（O'Reilly，早期版本），沿着一个模型走完用 TRL 做 SFT、偏好学习和 RL 的全过程

---

[← 上一篇：进阶](advanced.md) · [课程索引](../README.md) · [下一篇：Unit 3 蒸馏（待译） →](../README.md)
