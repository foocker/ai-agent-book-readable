# 一条 Agent 轨迹的解剖

> 译自 <https://huggingface.co/learn/training-agents-course/unit1/anatomy-of-a-trace>

在拿轨迹做训练之前，先仔细看一条会有帮助。你会看到它两次：先是以你的代码看到的形式，然后是以模型看到的形式。

## 轨迹作为消息列表

下面是我们这个编码 Agent 在一道 MBPP 题上一次简短的示意 rollout，以聊天消息列表的形式给出。工具定义是单独传入的。

```python
tools = [{
    "type": "function",
    "function": {
        "name": "run_python",
        "description": "Run Python code in the live session. Variables and functions persist across calls.",
        "parameters": {
            "type": "object",
            "properties": {"code": {"type": "string", "description": "The Python code to execute."}},
            "required": ["code"],
        },
    },
}]

messages = [
    {"role": "user", "content": "Task: Write a function to find the shared elements from the given two lists.\n\nExample test: assert set(similar_elements((3, 4, 5, 6),(5, 7, 4, 10))) == set((4, 5))"},
    {"role": "assistant", "content": "", "tool_calls": [{"type": "function", "function": {
        "name": "run_python",
        "arguments": {"code": "def similar_elements(a, b):\n    return tuple(set(a) & set(b))\n\nprint(similar_elements((3, 4, 5, 6), (5, 7, 4, 10)))"},
    }}]},
    {"role": "tool", "content": "(4, 5)\n"},
    {"role": "assistant", "content": "The function returns the shared elements."},
]
```

这个列表里有三种消息：

- **`user`：** 任务。
- **`assistant`：** 模型产出的内容。要么是一次工具调用（带工具名和参数），要么是最终答案。
- **`tool`：** 环境执行调用之后返回的内容。由 harness 把它加进列表。

## 轨迹作为 token

模型从来见不到这个列表，它只见到文本。对话模型自带一个 **chat template**（对话模板），这是它 tokenizer 里的一个小程序，把一段对话格式化成模型训练时见过的确切文本布局。在训练或生成之前，chat template 把列表变成一个字符串。对 Qwen3-1.7B，在像我们贯穿示例那样关闭思考模式的情况下，它长这样：

```text
<|im_start|>system
# Tools

You may call one or more functions to assist with the user query.

You are provided with function signatures within <tools></tools> XML tags:
<tools>
{"type": "function", "function": {"name": "run_python", ...}}
</tools>

For each function call, return a json object with function name and arguments within <tool_call></tool_call> XML tags:
...<|im_end|>
<|im_start|>user
Task: Write a function to find the shared elements from the given two lists. ...<|im_end|>
<|im_start|>assistant
<tool_call>
{"name": "run_python", "arguments": {"code": "def similar_elements(a, b): ..."}}
</tool_call><|im_end|>
<|im_start|>user
<tool_response>
(4, 5)

</tool_response><|im_end|>
<|im_start|>assistant
<think>

</think>

The function returns the shared elements.<|im_end|>
```

这段文本里有四个细节对训练很关键：

- **工具定义变成了 system prompt 的一部分。** 模型是靠读它们的描述来知道有哪些工具的。
- **工具调用就是纯文本。** 模型在 `<tool_call>` 标签之间写一个 JSON 对象，由 harness 解析。模型写错了，调用就失败。
- **工具结果是从一个 `user` 轮次里回来的**，包在 `<tool_response>` 标签中。它是序列的一部分，但不是模型写的。
- **模板在不同轮次并不一致。** 关闭思考模式时，Qwen3 的模板只给最后一个 assistant 轮次加一个空的 `<think>` 块，所以这里较早的轮次看起来和模型当初写它们时的提示并不完全一样。[进阶页](advanced.md#模板不一致)解释了原因，以及这对训练意味着什么。

你可以用 `tokenizer.apply_chat_template(messages, tools=tools, tokenize=False, enable_thinking=False)` 复现这段文本。

## 从哪些 token 上学习

> 插图：*One trace, two views: the messages and the text the model sees*（交互图，可打开 token 视图与 loss mask）
> <https://training-agents-course-figures.static.hf.space/unit1-loss-mask.html>
> 图注：同一条轨迹，一边是聊天消息，一边是模型看到的文本。把鼠标悬停在某条消息上可以找到它的文本，再打开 token 视图，然后打开 loss mask。

只有 assistant 轮次是模型自己的输出。当你用一条轨迹训练时，你希望模型学会写这些轮次，而把其他一切（system prompt、任务、工具结果）当作它要读的上下文。这通过 **loss mask**（损失掩码）实现，它告诉训练该从哪些 token 上学习、该跳过哪些。把上面那张图的「Loss mask」打开：这条轨迹共 321 个 token，模型自己写的 79 个参与训练，其余 242 个是上下文。那 79 个不含角色标记和空的 think 块，因为模板会自己写这些。第 2 单元的[只在 assistant 轮次上训练](../unit2/completion-only-loss.md)会讲 TRL 如何构造这个掩码。

---

[← 上一篇：关键术语](vocabulary.md) · [课程索引](../README.md) · [下一篇：评估 Agent →](evaluating-agents.md)
