# 从轨迹中学习

> 译自 <https://huggingface.co/learn/training-agents-course/unit2/learning-from-traces>

SFT 需要你想要的行为的例子。对对话模型来说，这些是带示例回答的提示，通常由人撰写。对 Agent 来说，一个例子就是一整条轨迹，而手写几百条带真实工具输出的多轮轨迹既慢又贵。常用的捷径是让一个更强的模型去做这个任务，并把它做的事记录下来。

## 由教师模型写轨迹

这套做法有三步：

1. **选一个教师**，一个在这个任务上比你强的模型。本单元用 [Qwen3-32B](https://huggingface.co/Qwen/Qwen3-32B)，它在课程的 harness 里得分 0.873（每题跑一次），而 Qwen3-1.7B 约 0.49。

   Qwen3-32B 以 Apache 2.0 发布，所以它的输出可以用于训练。换别的教师之前，先看它的许可证或使用条款。商业模型的 API 条款常常限制用它们的输出做训练。

2. **在同一个 harness 里运行教师**——与你 Agent 相同的提示、相同的 `run_python` 工具、同样六轮的限、同样关闭思考。这样轨迹展示的正是你希望自己模型产出的那类运行。这个 harness 就是[第 1 单元的 `solve_one` 循环](../unit1/hands-on.md#脚本做了什么)。轨迹脚本跑的是它的一个副本（[`scripts/unit2/generate_traces.py`](https://github.com/huggingface/training-agents-course/blob/main/scripts/unit2/generate_traces.py) 里的 `run_one`），额外把每次运行的消息保存下来。

3. **只保留好的运行。** 每道训练题都有测试，所以我们在教师做完之后运行测试，只有全部测试通过才保留这条轨迹。这叫做**拒绝采样（rejection sampling）**：采多个尝试，把失败的拒掉。

放到[第 1 单元的训练循环](../unit1/vocabulary.md#这些术语如何串起来)里，这就是 SFT 的情形：rollout 来自教师，在训练之前跑一次，过滤之后不需要奖励。

> 插图：*Collecting traces from a teacher*
> <https://training-agents-course-figures.static.hf.space/unit2-rejection-sampling.html>
> 图注：教师对 464 道训练题各尝试四次，隐藏测试过滤这 1,856 次尝试，通过全部测试的 1,380 条成为 SFT 数据集。

学生随后就像用任何别的 SFT 数据集一样，在被保留的轨迹上训练。它不需要教师的其他东西，只要它的文本。这意味着教师可以是任何你能调用的模型，包括藏在 API 后面的那种——只要条款允许（见第 1 步）。

> **提示**
> 训练题来自 MBPP 的 `full` 训练与验证划分（464 道）。评估用的是 `sanitized` 测试划分，两者不共享题目。生成训练数据时务必检查这一点。如果评估题泄漏进了轨迹，得分会上升而模型并没有变好。

## 我们得到了什么

我们对 464 道训练题各用教师跑了四次，temperature 1.0。每次运行是一次**尝试（attempt）**——当一个模型有多次机会时，它对任务的一次尝试。1,856 次尝试中，**1,380 次通过全部测试**，覆盖 385 道题。剩下 79 道题对教师来说四次尝试都太难，所以学生永远看不到它们的解法。

保留下来的轨迹大多很短。其中 1,108 条（80%）里，教师在作答前只调用一次工具，因为 MBPP 的题目都很小（参见[贯穿全课的示例](../unit1/introduction.md#贯穿全课的示例)）。下面是数据集里三条真实的轨迹：一条单次调用，一条两次调用（教师先定义函数，再拿示例测试检查它），以及一条少见的、调用失败后教师把它修好的轨迹。

> 插图：*Three traces from the dataset*（交互图，可切换三条轨迹）
> <https://training-agents-course-figures.static.hf.space/unit2-trace-viewer.html>
> 图注：课程数据集里的三条轨迹，都是教师写下的原样。切换标签页可以看到单次调用、两次调用，以及一条带错误和修复的轨迹。

在那条两次调用的轨迹里，第一个工具结果是 `<function create_function.<locals>.new_func at 0x7fe3f80e0180>`。编码环境用 smolagents 的 Python 解释器运行代码，它会返回最后一条语句的值——这里是新函数对象和它的内存地址。纯 Python 对一个 `def` 什么都不会打印。这个输出意味着该函数现在存在于会话中。

## 轨迹没有展示的东西

一条教师代码失败、教师读错误并修好的轨迹，只有在修好之后才会被保留。而教师足够强，一开始就很少出错。1,380 条轨迹里只有 **65 条**（4.7%）出现过工具错误。

所以学生是从「大多一次就做对」的运行里学习的。它几乎看不到出错之后该怎么办的例子，而且它从未见过自己的错误，只见过教师的。[评估页](evaluate.md)会测量这造成了什么，并比较训练后的学生遇到工具错误的频率与它训练轨迹里出现错误的频率。

---

[← 上一篇：第 2 单元 引言](introduction.md) · [课程索引](../README.md) · [下一篇：轨迹数据集 →](trace-datasets.md)
