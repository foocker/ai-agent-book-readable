# 故障排查

> 译自 <https://huggingface.co/learn/training-agents-course/unit0/troubleshooting>

作业失败时，先跑这两条命令：

```bash
hf jobs inspect <job_id>          # 状态，失败时还有错误信息
hf jobs logs --tail 200 <job_id>  # 脚本最后打印的几行
```

然后在下表里找对应的情况：

- [作业在超时处停住](#作业在超时处停住)
- [作业被 "OOMKilled" 杀掉](#作业被-oomkilled-杀掉)
- [更换 token 之后作业失败](#更换-token-之后作业失败)
- [评估报 "vLLM server never came up"](#评估报-vllm-server-never-came-up)
- [训练后的模型看起来坏掉了](#训练后的模型看起来坏掉了)
- [第 6 单元出现 `ServerDisconnectedError ... retry 1/3`](#第-6-单元出现-serverdisconnectederror--retry-13)
- [日志、轨迹或数据集里出现了 token](#日志轨迹或数据集里出现了-token)
- [改过依赖版本后脚本失败](#改过依赖版本后脚本失败)

某个练习特有的问题，会在它的动手页里说明。

## 作业在超时处停住

作业恰好在 `--timeout` 处结束，日志在结果行之前就停了。运行时长每次都不太一样，有些改动会让它长很多（更多步数、打开思考模式、更大的模型、第 5 单元更长的回合）。沿用页面给出的超时值；把运行改长时相应调高；重新启动前先从日志里看它跑到了哪里。

## 作业被 "OOMKilled" 杀掉

`hf jobs inspect` 显示 `exit code: 137. Reason: OOMKilled`。机器内存（RAM，不是显存）不够了。请使用页面指定的 GPU。像 `a10g-small` 这样更小的规格，即使 GPU 性能接近，内存也比 `l4x1` 少。

## 更换 token 之后作业失败

某条命令之前能跑通，现在作业在加载数据集时或最后推送模型时失败。作业会一直持有启动时用的那个 token，所以如果你在它运行期间删除或替换了该 token，它之后的请求都会被拒。用新 token 重新登录（`hf auth login`）再启动一次。请在没有任何作业需要时替换 token——除非 token 已经泄露。

## 评估报 "vLLM server never came up"

脚本使用的推理引擎 vLLM 在启动时失败了，脚本会打印它的错误行。先读这些行。两个常见原因：

- **需要 CUDA 工具的可选加速，而 Jobs 镜像里没有。** 脚本会设置 `VLLM_USE_FLASHINFER_SAMPLER=0` 和 `VLLM_USE_DEEP_GEMM=0`。如果你自己写脚本，请保留这两项。
- **vLLM 所用 transformers 版本读不了的 tokenizer。** 用基座模型的 tokenizer 来服务训练后的模型，因为训练不会改变它。第 1 到第 4 单元里，给评估脚本传 `--tokenizer Qwen/Qwen3-1.7B`。第 5 单元的评估脚本已经统一用 `Qwen/Qwen3.5-2B` 的 tokenizer 来服务每个模型。

## 训练后的模型看起来坏掉了

训练后的模型得分远低于页面上的数字，工具调用里多出括号或 JSON 坏掉。原因可能出在 checkpoint 的服务方式上，所以用 `--print-samples 3` 跑几道题，看看模型到底写了什么。正因如此，训练脚本会修补保存下来的文件：把基座模型的 tokenizer 文件和一个顶层的 `rope_theta` 复制进 checkpoint 的 config，同时把依赖版本钉死。你改脚本时请保留这两点，并用 `--tokenizer Qwen/Qwen3-1.7B` 服务训练后的模型。

## 第 6 单元出现 `ServerDisconnectedError ... retry 1/3`

异步运行里出现几行这样的日志无害：到 vLLM 服务器的连接偶尔会断，客户端会重试。如果它们持续出现并且运行中断，重新启动即可。

## 日志、轨迹或数据集里出现了 token

你在作业打印或保存的某处发现了以 `hf_` 开头的字符串。先在 [token 设置](https://huggingface.co/settings/tokens)里吊销该 token，再做清理。私有仓库不是存放有效 token 的安全场所。在分享日志、或推送由 Agent 输出构成的数据集之前，搜索[环境准备](setup.md)里列出的 token 模式（`hf_`、`sk-`、`ghp_`、`AKIA` 和 `-----BEGIN`），或者运行 [`safeagents scrub`](https://github.com/huggingface/safeagents#publishing-trajectories)，它会遮盖 token、API key 和其他凭据。[环境准备](setup.md)里说明了如何让 token 远离模型写的代码。

## 改过依赖版本后脚本失败

在脚本头部改过某个版本之后，出现未知参数或某个包装不上。库在不同版本间会变（例如 transformers v5 移除了 `warmup_ratio`），而且彼此有依赖关系：TRL 的版本限制 vLLM，vLLM 又限制 transformers 和 PyTorch。请沿用钉死的版本，那是我们实际跑过的组合。如果你要改其中一个，就一起改，并用 `uv pip compile` 检查它们能否解析出可行组合。

---

[← 上一篇：环境准备](setup.md) · [课程索引](../README.md) · [下一篇：第 1 单元 基础 →](../unit1/introduction.md)
