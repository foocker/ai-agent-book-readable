# 只在 assistant 轮次上训练

> 译自 <https://huggingface.co/learn/training-agents-course/unit2/completion-only-loss>

一条轨迹里的文本有三个来源：提示（我们写的）、工具结果（环境产生的）、assistant 轮次（模型写的）。只有最后一种是我们希望模型学会写的东西。

在每个 token 上训练，会教模型去预测提示和工具输出——而这些在推理时是给定的——并把大部分训练花在模型永远不会写的文本上。在我们的数据集里，大约三分之一的 token 是教师自己写的（占全部 token 的 34%，按 TRL 渲染轨迹的方式统计）；而在提示很长或工具输出很长的 Agent 轨迹里，这个比例要小得多——第 6 单元的 OpenCode 示例里只有 4% 到 8%。

所以我们只在 assistant 轮次上计算 loss。其他 token 留在序列里作为上下文，但不计入 loss。这种**掩码（masking）**你在[一条轨迹的解剖](../unit1/anatomy-of-a-trace.md)里见过：每个 token 得到一个 1 表示计入、0 表示不计入。下面是它作用在我们数据集里一条真实轨迹上的样子——就是[从轨迹中学习](learning-from-traces.md)里那条两次调用的 `reverse_words` 轨迹：

> 插图：*The loss mask on a real trace*（交互图，可开关掩码）
> <https://training-agents-course-figures.static.hf.space/unit2-loss-mask.html>
> 图注：课程数据集里的一条真实轨迹，每条消息一个块。只有教师在它自己轮次里写的内容计入 loss：438 个 token 中的 96 个。悬停或点击某个块可以看到它的确切文本，也可以关掉掩码做对比。

这条轨迹的占比低于数据集整体（这里是 22%，整体是 34%），因为教师的轮次很短：一行函数、一行测试、两句回答，而前面约 270 个 token 的工具描述、规则和任务是每条轨迹都有的、形式大同小异。

每个 assistant 轮次的角色标记被掩掉了，它后面那个空的 `<think></think>` 块也被掩掉了——它来自 TRL 自己那版 Qwen3 chat template（第 1 单元的[模板不一致](../unit1/advanced.md#模板不一致)解释了为什么这只是个小差别）。关闭思考时，Agent 运行时那个块已经在提示里了，所以模型从来不用写它。它之后的一切都计入，包括轮次结束 token `<|im_end|>`。harness 把这个 token 读作轮次结束，所以没学会它的模型会一直写下去。

在 TRL 里用一个选项就能打开这个掩码：

```python
from trl import SFTConfig

config = SFTConfig(assistant_only_loss=True, ...)
```

TRL 通过 chat template 找到 assistant 轮次，模板必须把它们包在 `{% generation %}` 和 `{% endgeneration %}` 标记里。训练模板中 assistant 部分的简化版本如下：

```jinja
{{- '<|im_start|>assistant\n<think>\n\n</think>\n\n' }}
{%- generation %}
{{- content }}{# the message text and its tool calls #}<|im_end|>
{%- endgeneration %}
```

角色标记和空的 think 块位于 `{% generation %}` 之前，所以它们不在 loss 里。多数模型的模板没有这些标记，所以对常见模型（包括 Qwen3），TRL 会换成带标记的训练版本。如果它在某条样本里找不到任何 assistant token，它会报错，而不是悄悄地在所有内容上训练。如果模板把轮次结束 token 漏在掩码之外，它也会警告你——否则你只会在推理时才发现。

> **提示**
> 在 Qwen3 的格式里，工具结果位于一个 `user` 轮次内。掩码来自模板里的 `{% generation %}` 标记，而不是你消息里的角色名，所以无论某个轮次在渲染文本里是什么角色，掩码都是对的。

## 计入 token 上的 loss

对每个被计入的 token \( x_t \)，模型读它之前的 token，并给词表里每个 token 一个概率。该位置的 loss 是 \( -\log p(x_t \mid x_1, \ldots, x_{t-1}) \)，即它给轨迹里实际那个 token 的概率的负对数。概率为 1 时它是 0，概率越小它越大。训练 loss 是对 \( N \) 个计入 token 的平均：

$$\text{loss} = -\frac{1}{N} \sum_{t \,\in\, \text{counted}} \log p(x_t \mid x_1, \ldots, x_{t-1})$$

这就是**交叉熵**损失，也叫**负对数似然**，与预训练模型时用的是同一个。掩码只决定哪些位置进入求和。TRL 是在整个批次的所有计入 token 上平均，而不是逐条轨迹平均，所以长轨迹的权重比短轨迹大。这就是训练器记录的那个数。我们在[动手页](hands-on.md)上的运行最后约为 0.18，意思是模型给教师的 token 平均约 0.84 的概率（\( e^{-0.18} \)，几何平均）。

## 自测

在 `assistant_only_loss=True` 时，下面哪些 token 计入 loss？（多选）

- A. 模型写出的 `<tool_call>` 块
- B. 结束 assistant 轮次的 `<|im_end|>`
- C. 带代码输出的 `<tool_response>`
- D. assistant 轮次开头那个空的 `<think></think>` 块
- E. user 提示里的任务

**答案：A、B。** A 属于 assistant 轮次的一部分。B 在 generation 标记内部，模型正是靠它学会停下。C 留在序列里作为上下文，但不是模型写的，被掩掉。D 在关闭思考时是作为提示的一部分送给 Agent 的，模型从不写它，TRL 把它排除在 loss 之外。E 是上下文，被掩掉。

---

[← 上一篇：轨迹数据集](trace-datasets.md) · [课程索引](../README.md) · [下一篇：动手练习 →](hands-on.md)
