# 动手练习：测量你的基线

> 译自 <https://huggingface.co/learn/training-agents-course/unit1/hands-on>

这个练习里，你要测量 Qwen3-1.7B 在任何训练之前解留出 MBPP 题的能力。训练这个模型的各个单元，会在训练后模型旁边重新评估基座模型，而这次运行告诉你该对它期待什么。

## 脚本做了什么

评估脚本 [`scripts/unit1/evaluate.py`](https://github.com/huggingface/training-agents-course/blob/main/scripts/unit1/evaluate.py) 对每个模型做四件事：

1. 用 vLLM 服务该模型——一个面向 LLM 的快速推理服务器。
2. 在同一个作业里启动编码环境：一个小服务器，为每次运行提供独立的实时 Python 会话。
3. 对 MBPP `test` 划分里的 257 道题，各开一个新会话并运行 Agent 循环：调用模型、执行它发出的任何 `run_python` 调用、返回输出，最多六轮。
4. 在同一个会话里运行该题的测试（包含示例那道），记录通过的比例。

`solve_one` 函数就是我们这个 Agent 的全部 harness。下面是它，略有删减（省去了它记录的统计和清理部分）：

```python
def solve_one(client, model, problem, args):
    env = CodingEnv(base_url=args.env_url, message_timeout_s=300).sync()
    env.reset()  # a fresh Python session for this rollout
    messages = [{
        "role": "user",
        "content": TASK_TEMPLATE.format(task=problem["prompt"], example_test=problem["test_list"][0]),
    }]
    for _ in range(args.max_turns):  # up to six turns
        response = client.chat.completions.create(
            model=model,
            messages=messages,
            tools=TOOLS,
            temperature=args.temperature,
            max_tokens=args.max_tokens,
            extra_body={"chat_template_kwargs": {"enable_thinking": args.enable_thinking}},
        )
        message = response.choices[0].message
        messages.append(message.model_dump(exclude_none=True))
        if not message.tool_calls:  # a final answer ends the rollout
            break
        for call in message.tool_calls:
            try:
                code = json.loads(call.function.arguments)["code"]
                result = env.step(CodeAction(code=code))  # the environment runs the code
                output = (result.observation.stdout or "") + (result.observation.stderr or "")
                if not output.strip():
                    output = f"(no output, exit_code={result.observation.exit_code})"
            except Exception as e:
                output = f"(tool error: {type(e).__name__})"
            messages.append({"role": "tool", "tool_call_id": call.id, "content": output[:1000]})
    for imp in problem["test_imports"]:
        env.step(CodeAction(code=imp))
    passed = 0
    for test in problem["test_list"]:  # every test, in the same session
        result = env.step(CodeAction(code=test))
        passed += int(result.observation.exit_code == 0)
    return passed / len(problem["test_list"])
```

`TASK_TEMPLATE` 和 `TOOLS`——也就是 scaffolding——定义在脚本开头。

## 运行它

在课程仓库根目录（你在[环境准备](../unit0/setup.md)里克隆的那个文件夹）下执行：

```bash
hf jobs uv run \
  --flavor l4x1 \
  --timeout 45m \
  scripts/unit1/evaluate.py \
  --models Qwen/Qwen3-1.7B \
  --num-samples 3
```

`--num-samples 3` 让每道题跑三次并取平均，数字更稳。如果还想让日志显示一条完整轨迹，加上 `--print-samples 1`，可以拿去和[一条轨迹的解剖](anatomy-of-a-trace.md)对照。命令会打印作业 ID（`Job started with ID: ...`），然后持续输出日志直到作业结束。如果你想把终端腾出来，在 `run` 后加 `--detach`，再用 `hf jobs logs -f <job_id>` 跟进日志。

这条命令不传 token。作业只下载一个公开模型和一个公开数据集，什么也不推送，所以模型写的代码里没有 token 可找。

在 L4 GPU（`l4x1`，每小时 0.80 美元）上需要 10 到 15 分钟，约 0.20 美元。

你也可以把这一页交给你的代码 Agent：它能读 `.md` 版本并运行同样的命令。参见[和你的 Agent 一起学这门课](../unit0/onboarding.md#和你的-agent-一起学这门课)。

## 该期待什么

作业每 25 次运行打印一次当前的均值。接近结尾时会出现下面几行，要找的是 `RESULT`：

```text
[eval] Qwen/Qwen3-1.7B: 2667 model turns, 104 tokens per turn on average, 3 cut at --max-tokens
[eval] Qwen/Qwen3-1.7B: 385/771 runs hit a tool error, 116 of them still passed every test (30.1%)
[eval] RESULT Qwen/Qwen3-1.7B: mean fraction of hidden tests passed = 0.4855
```

各行的含义：

- 第一行统计**模型轮次**。257 道题各跑三次，共 771 次运行，每次运行就是一次 rollout。2,667 个模型轮次摊到 771 次 rollout 上约每次 3.5 轮，每轮约 104 个 token。`3 cut at --max-tokens` 表示有三个轮次达到每轮 2,048 个新 token 的上限而被截断。
- 第二行统计**工具错误**。约一半的 rollout 中，至少有一次 `run_python` 调用返回了错误。这些 rollout 里有 30.1% 最终仍然给出了通过全部测试的函数，所以模型很可能把自己的错误修好了。只要工具输出里含 `Error` 或 `Traceback`，脚本就记为一次工具错误。这就是 Agent 的**恢复率**，后面几个单元要比较的第二个数字。[评估 Agent](evaluating-agents.md#第二个数字恢复率)解释了它测到了什么、没测到什么。
- `RESULT` 行是得分，即各题隐藏测试通过比例的平均值。

之后作业会打印一个 `FINAL COMPARISON` 块，每个模型一行分数。只有一个模型时没有可比的东西，所以你还看不到 `[compare]` 行。它会在第 2 单元出现，那时你在同一个作业里评估两个模型。

我们对 Qwen3-1.7B 跑过五次这个评估，每次每题三次运行，得分在 **0.467** 到 **0.499** 之间，平均 **0.490**。之后的评估给出 0.465 到 0.511（上面输出里是 0.486）。在我们测过的每一次评估里，恢复率都在 25.7% 到 35.0% 之间。Agent 在 temperature 1.0 下采样，所以每次运行的数字都略有不同，如[评估 Agent](evaluating-agents.md)所述。如果你拿到约 0.46 到 0.52 之间的结果，说明你的运行是正常的。记下你的得分和恢复率。第 2 到第 4 单元会在与每个训练后模型相同的作业里重新评估基座模型并当场对比，所以这次运行既是环境自检，也是基座模型表现的参照。第 5 单元会为它自己的任务和模型测一条新基线。

## 如果看起来不对

- **出现 `[eval] retrying a problem after ConnectionClosedError (1/2)` 这类行。** 到编码环境的连接断了，脚本从头重跑了那道题。少量（一次运行里至多十来次）是正常的，不影响得分。
- **得分远低于 0.5。** 用 `--print-samples 3` 再跑一次，读读模型写了什么。如果它的工具调用是坏的，问题可能出在模型的服务方式而不是模型本身。很多轮次在 `--max-tokens` 处被截断，说明模型写的轮次比我们的长得多。
- **作业在评估任何东西之前就失败。** 在日志里找 "vLLM server ... never came up"。vLLM 是作业内服务模型的推理引擎，脚本会打印它的错误行。
- **你用了别的模型。** 脚本启动 vLLM 时用的是 Qwen3 格式的工具调用解析器（`--tool-call-parser hermes`），它把模型的文本变成工具调用。别的模型可能需要不同的解析器，你的数字也会和我们的不同，所以请把你训练的模型和你自己的基线比。

Unit 0 的[故障排查](../unit0/troubleshooting.md)页列了更多问题和解决办法。

> **如果模型先思考会怎样？**
> Qwen3 可以在每轮之前逐步推理，但课程是在关闭思考模式下运行的。你可以跑一次开启思考的版本看看差别。思考轮次长得多，所以要用更大的 GPU、每题只跑一次：
>
> ```bash
> hf jobs uv run \
>   --flavor a100-large \
>   --timeout 1h \
>   scripts/unit1/evaluate.py \
>   --models Qwen/Qwen3-1.7B \
>   --num-samples 1 \
>   --enable-thinking \
>   --max-tokens 8192
> ```
>
> 我们跑的时候，作业在 A100 上用了约 30 分钟，约 1.25 美元。每题只跑一次的情况下得分升到 **0.586**，而每轮用了约 1,190 个 token 而不是 104 个。思考让模型在没有任何训练的情况下就能更好地完成任务，但运行成本高得多，这也是贯穿示例里一直关掉它的原因。

---

[← 上一篇：评估 Agent](evaluating-agents.md) · [课程索引](../README.md) · [下一篇：测验 →](quiz.md)
