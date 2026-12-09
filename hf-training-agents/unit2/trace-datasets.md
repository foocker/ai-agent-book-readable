# 轨迹数据集

> 译自 <https://huggingface.co/learn/training-agents-course/unit2/trace-datasets>

TRL 的 `SFTTrainer` 在你于[一条轨迹的解剖](../unit1/anatomy-of-a-trace.md)里见过的消息格式上训练对话。一个给 Agent 用的轨迹数据集需要两列（我们的还多留了一个 `task_id`）：

- `messages`：对话，含 `user`、`assistant` 和 `tool` 消息。调用工具的 assistant 消息带一个 `tool_calls` 字段。
- `tools`：Agent 当时可用的工具的 JSON schema，与运行时传给模型的那份相同。

我们数据集里的一行长这样（有删节）。user 消息是轨迹脚本和第 1 单元评估脚本都会发的那个提示：一小段规则、任务和一道示例测试。第 1 单元的例子只展示了其中任务那部分。

```python
{
    "messages": [
        {
            "role": "user",
            "content": "You are an expert Python programmer solving a task inside a live Python session.\n\n"
            "Rules:\n1. Use the tool `run_python` to write and test your code. ...\n\n"
            "Task: Write a function to reverse words in a given string.\n\n"
            'Example test: assert reverse_words("python program")==("program python")\n',
        },
        {
            "role": "assistant",
            "content": "",
            "tool_calls": [
                {
                    "type": "function",
                    "function": {
                        "name": "run_python",
                        "arguments": {"code": "def reverse_words(s):\n    return \" \".join(s.split()[::-1])"},
                    },
                }
            ],
        },
        {"role": "tool", "content": "<function create_function.<locals>.new_func at 0x7fe3f80e0180>"},
        # ... more turns ...
        {"role": "assistant", "content": "The function `reverse_words` has been defined correctly ..."},
    ],
    "tools": [{"type": "function", "function": {"name": "run_python", "description": "...", "parameters": {...}}}],
}
```

## 从消息到 token

训练器看不到这些字典。它用模型的 chat template 渲染每一行（工具也一并传入），然后在得到的文本上训练。对 Qwen3 来说就是第 1 单元里那个格式：工具 schema 进入 system prompt，每次工具调用变成一个内含 JSON 的 `<tool_call>` 块，每个工具结果回到一个 `<tool_response>` 块里。

这就是为什么记录轨迹时必须用与 Agent 相同的工具 schema 和相同的提示。模型学的是它在推理时会看到、会写出的确切文本。如果你用一个工具描述训练、用另一个服务，模型就得去泛化到它从未训练过的格式上。

## 两个必须做对的细节

**把工具调用参数存成字典。** 一个 OpenAI 兼容的服务器（比如服务教师模型的 vLLM）会把工具调用的参数作为 JSON 字符串返回。Transformers 里的 chat template 期望一个字典，由它自己转成 JSON。Qwen3 的模板也接受字符串并原样拷贝，但不是每个模型的模板都这样，所以脚本保存前用 `json.loads` 转换参数。这样数据集对任何模板都能用。

**绝不要把密钥存进轨迹。** 一条轨迹包含模型写的一切和工具返回的一切。如果模型运行的代码能读到某个 API token（例如从环境变量里），这个 token 就可能落进轨迹，再从那里进入 Hub 上的数据集。课程脚本启动编码环境时不在其环境中放任何 token，把任何看起来像凭据的东西替换成 `<REDACTED>`，并且如果仍能匹配到 `hf_...` 之类的模式就拒绝推送数据集。在你自己的项目里也要这么做，即使是私有数据集。

---

[← 上一篇：从轨迹中学习](learning-from-traces.md) · [课程索引](../README.md) · [下一篇：只在 assistant 轮次上训练 →](completion-only-loss.md)
