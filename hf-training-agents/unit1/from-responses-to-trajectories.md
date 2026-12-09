# 从回答到轨迹

> 译自 <https://huggingface.co/learn/training-agents-course/unit1/from-responses-to-trajectories>

## 后训练，简要版

一个**预训练**模型读过海量文本，学会了预测下一个 token。它能续写任何文本，但不能可靠地遵循指令或使用工具。**后训练**指预训练之后的所有训练阶段，把那个模型变成能遵循指令、能使用工具的模型。三种主要方法是**监督微调**、**蒸馏**和**强化学习**，本课程逐一覆盖。

这些方法不是固定配方。真实模型会以不同方式组合它们：有的要经过多轮监督微调和强化学习；小模型常常从大模型蒸馏而来；有些实验室先训练若干专家模型，再合并成一个。本课程按「最便于理解」的顺序逐个讲方法，而实验室会按适合自己模型的顺序组合它们。

如果你跟过 [LLM 课程](https://huggingface.co/learn/llm-course)，你已经在单个回答上做过后训练：提示进去，回答出来，训练让好的回答更可能出现。

本课程从 [Qwen3-1.7B](https://huggingface.co/Qwen/Qwen3-1.7B) 出发。这个模型已经经过后训练，会聊天、会调用工具、会在作答前逐步推理（它的「思考」模式）。推理本身也是可以后训练出来的能力。在贯穿示例里思考模式是关闭的，这样每一轮都短，训练也更便宜。你会进一步后训练这个模型，让它成为更好的编码 Agent。

> **那 mid-training 呢？**
> 你可能还听说过 **mid-training**（中期训练）。它位于预训练与后训练之间。模型仍像预训练那样继续学习预测下一个 token，但用的是更小、经过筛选的混合数据，瞄准模型构建者关心的能力，比如数学、代码、长文档或 Agent 轨迹。并非每个模型都有独立的中期训练阶段。本课程从预训练（以及若有的中期训练）完成之后开始。

## 换成 Agent 之后什么变了

让一个对话模型写一个函数，它回答一次，这个回答就是整条训练样本。而 Agent 是在循环里工作：

1. 模型读任务，写出一轮。一轮里可以有文本，也可以有一个或多个工具调用。这里它用函数的第一版调用 `run_python`。
2. 工具运行代码，把输出或错误发回来。
3. 模型读结果，决定下一步做什么。它可以修代码、再测一个用例，或者停下。
4. 循环重复，直到模型不调用工具直接作答，或达到轮次上限。

下面是一道 MBPP 题上的示意例子。模型的第一次尝试失败，它在第二轮修好了（错误信息有删节）：

```text
Task      Write a python function to identify non-prime numbers.
          Example test: assert is_not_prime(2) == False

Model     calls run_python:
              def is_not_prime(n):
                  for i in range(2, int(math.sqrt(n)) + 1):
                      if n % i == 0:
                          return True
                  return False
              print(is_not_prime(2), is_not_prime(10))

Tool      NameError: name 'math' is not defined

Model     calls run_python:
              import math
              print(is_not_prime(2), is_not_prime(10))

Tool      False True

Model     The function is defined and works on the examples.
```

第二次调用并没有重新定义 `is_not_prime`，却依然能用。第一次调用在报错发生之前就已经定义了这个函数，而 Python 会话在多次调用之间保留它，所以只要再 `import math` 就够了。

让 Agent 在一个任务上跑一次、从任务到最终答案，叫做一次 **rollout**。这次 rollout 的记录——由任务、每条模型消息和每个工具结果构成——是它的 **trajectory**。表示某次 rollout 有多好的数字是它的 **reward**。这里是隐藏测试通过的比例，而那些测试只在最后一轮之后才运行。

> 插图：*From a single answer to a loop*
> <https://training-agents-course-figures.static.hf.space/unit1-response-vs-trajectory.html>
> 图注：对话模型回答一次。Agent 的每一轮混合了文本与工具调用，循环一直持续到模型不调用工具直接作答为止。

下面这张图把术语映射到上面的例子：每一步由谁写、轨迹在哪里结束、奖励何时到来。

> 插图：*One rollout, turn by turn*
> <https://training-agents-course-figures.static.hf.space/unit1-trajectory.html>
> 图注：任务、每条模型消息和每个工具结果共同构成轨迹。奖励只在最后一轮之后才出现。

## 为什么这对训练重要

在轨迹而不是单个回答上训练，带来三个新问题：

- **有一部分文本不是模型写的。** 工具结果来自运行代码。模型应当学会读它们，而不是学会产出它们。所以当训练衡量模型的错误（**loss**，训练试图压低的就是它）时，不应该把这些部分算进去。
- **中间的错误也重要。** 在例子里，模型从第一次失败中恢复了过来。模型是否学会这样恢复，取决于它用什么数据训练。只用干净轨迹训练的模型从没见过可恢复的错误，而用自己 rollout 训练的模型见过。训练这个 Agent 的各个单元会测量它恢复的频率。
- **结果往往只在最后才到。** 只有最后一轮之后你才知道函数是否通过测试，而这一个结果并不能告诉你哪一轮起了作用。判断哪些步骤该为结果负责，叫做 **credit assignment**（信用分配）问题。

---

[← 上一篇：基础](introduction.md) · [课程索引](../README.md) · [下一篇：关键术语 →](vocabulary.md)
