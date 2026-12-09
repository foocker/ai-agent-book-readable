# 测验

> 译自 <https://huggingface.co/learn/training-agents-course/unit2/quiz>

这些题用于自测。不计分、不保存，也不计入证书。请自己作答，不要回翻页面、也不要问你的 Agent；做错的部分回去重读。有些题不止一个正确答案。

## Q1：本单元 SFT 数据集的轨迹是怎么产生的？

- A. Qwen3-1.7B 跑训练题，它失败的运行被手工修好
- B. Qwen3-32B 在我们的 harness 里跑训练题，通过任意一道测试的运行被保留
- C. Qwen3-32B 在我们的 harness 里跑训练题，完全通过全部测试的运行被保留
- D. 由人给每道题手写多轮解法，并配上真实工具输出

## Q2：为什么轨迹必须用与 Agent 相同的提示和工具 schema 生成？

- A. 工具 schema 与模型不一致时，`SFTTrainer` 会报错
- B. 提示不同会拉低教师的得分，于是保留下来的轨迹太少
- C. 没有它们教师无法调用 `run_python`，轨迹里就没有工具调用
- D. 模型学的是确切文本，推理时换个格式对它来说是新的

## Q3：SFT 之后，Agent 从工具错误中恢复的频率比训练前更低。最可能的原因是什么？

- A. 保留下来的轨迹里只有 4.7% 含工具错误，所以「修错」这件事很少被示范
- B. 工具结果在 loss 里被掩掉了，所以模型读不懂错误信息
- C. SFT 模型遇到工具错误频繁得多，所以它有更多错误要修
- D. 两个 epoch 让学生过拟合，丢掉了原有的通用能力

## Q4：下面哪些可以作为轨迹 SFT 的教师？（多选）

- A. 一个与学生同 tokenizer 的更大开源模型
- B. 一个 tokenizer 不同的开源模型
- C. 一个用与 Agent 不同的提示和工具 schema 运行的模型
- D. 一个藏在 API 后面、许可证允许用其输出训练的模型
- E. 一个许可证禁止用其输出训练的模型

## Q5：下面是保留下来的一条轨迹的片段，按关闭思考模式渲染。在 `assistant_only_loss=True` 时，哪些部分计入 loss？（多选）

```text
<|im_start|>assistant
<think>

</think>

<tool_call>
{"name": "run_python", "arguments": {"code": "print(is_even(4))"}}
</tool_call><|im_end|>
<|im_start|>user
<tool_response>
NameError: name 'is_even' is not defined
</tool_response><|im_end|>
<|im_start|>assistant
<think>

</think>

<tool_call>
{"name": "run_python", "arguments": {"code": "def is_even(n): ..."}}
</tool_call><|im_end|>
```

- A. 第一个 `<tool_call>` 块，尽管它的代码抛了 NameError
- B. 装着工具返回的 NameError 信息的 `<tool_response>` 块
- C. 结束每个 assistant 轮次的 `<|im_end|>`
- D. 每个轮次开头的 `<|im_start|>assistant` 标记
- E. 每个 assistant 标记之后那个空的 `<think></think>` 块

---

## 答案与解析

**Q1：C。** 这就是用教师模型做拒绝采样，每题四次尝试。A 错：本单元不用学生自己的运行，每条轨迹都来自教师。B 错：只有全部测试通过才保留，只通过一部分的运行会被拒。D 错：可以这么做，但几百条轨迹既慢又贵，所以本单元让教师模型来做。

**Q2：D。** 提示或工具描述不同时，模型就得泛化到它从未训练过的格式上。A 错：TRL 不检查这一点，保持一致是你自己的责任。B 错：教师的得分不是重点，学生学的是轨迹的确切文本。C 错：教师能用你给的任何描述调用任何工具，问题在于学生学到什么。

**Q3：A。** 教师很少出错，所以学生几乎没见过「读错误再试一次」的例子。B 错：被掩的 token 留在序列里作为上下文，模型会读它们，掩码只在算 loss 时跳过。C 错：它遇到工具错误更少——771 次运行里约 270 次，而基座模型约 385 次。D 错：本单元没有指向过拟合的证据，得分上升很多，恢复率的下降与轨迹所缺的东西吻合。

**Q4：A、B、D。** SFT 只需要教师的文本，所以 tokenizer 无所谓，藏在 API 后面也行——只要许可证允许。C 错：学生学到的会是推理时见不到的格式，应当让教师在 Agent 的 harness 里运行。E 错：技术上能训，因为只需要文本，但许可证不允许。

**Q5：A、C。** A 是模型写的，所以计入——对保留下来的轨迹，SFT 会训练它的每一个 assistant 轮次，包括失败的调用。C 在 generation 标记内部，模型正是靠它学会停下。B 是环境写的，留在序列里作为上下文但被掩掉。D 由模板写在 generation 标记之前，被掩掉。E 在关闭思考时属于 Agent 收到的提示，模型从不写它，也被掩掉。

---

[← 上一篇：对基线做评估](evaluate.md) · [课程索引](../README.md) · [下一篇：进阶 →](advanced.md)
