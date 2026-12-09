# 环境准备

> 译自 <https://huggingface.co/learn/training-agents-course/unit0/setup>

读完本页，你会有 `hf` 命令行工具和课程脚本，会在 HF Jobs 上跑完第一个作业，并看到 Trackio 里的训练曲线长什么样。

## 1. 安装 uv 和 hf CLI

课程脚本用 [uv](https://docs.astral.sh/uv/) 运行，它会自动安装每个脚本的依赖。按 [uv 安装指南](https://docs.astral.sh/uv/getting-started/installation/)安装它。

然后安装 `hf` 命令行工具，并用你的 Hugging Face 账号登录：

```bash
curl -LsSf https://hf.co/cli/install.sh | bash
hf auth login
```

`hf auth login` 会要求一个 access token。请专门为这门课创建一个，只给课程需要的权限，用完后删掉：

1. 打开[token 设置](https://huggingface.co/settings/tokens)，点 **Create new token**，选择 **Fine-grained**。
2. 在 **Repositories** 下勾选 **Read contents of your repos**、**Write contents/settings of your repos** 和 **Create repos and read/write/manage repos created by this token**。你的作业会创建仓库、把模型和数据集推送上去、创建存放曲线的私有 Trackio Space，并读回你的私有模型来做评估。证书还需要你把一个模型设为公开，这会修改仓库设置。gated repo 相关权限不要勾。
3. 在 **Jobs** 下勾选代表你启动和管理 Jobs 的权限。
4. 其余全部不勾：不要组织权限，不要 gated repos，不要 Inference Providers。课程里唯一调用 Inference Providers 的地方是第 6 单元的一个可选示例，用到时会注明。

> **注意**
> 这份清单未必覆盖课程里的每条命令。如果某条命令报 401 或 403，说明 token 缺少某个权限。在 [token 设置](https://huggingface.co/settings/tokens)里编辑该 token，补上报错指向的权限，再重新运行命令。

经典的可写 token 也能用，但一旦泄露它能做的事多得多。第 1 单元用不到写权限，因为它的作业只下载一个公开模型和数据集。从第 2 单元起，你的训练作业会把模型和数据集推送到你的账号。那些命令会传 `-s HF_TOKEN`，把你登录用的 token 作为 secret 交给作业。评估作业不会拿到它——它们把你的私有模型作为卷挂载来读取，平台会用你的权限挂载，所以作业内部没有任何东西持有 token。

检查是否成功：

```bash
hf auth whoami
```

它会打印你的用户名。

> **警告**
> **让 token 远离模型写的代码。** 在这门课里，模型会写代码，而你的作业会运行这些代码。代码能读到的东西，就可能出现在日志、轨迹或数据集里。以下几个习惯能保住你的 token：
>
> - 绝不要把它传进运行模型生成代码的环境。课程脚本启动该环境时不带任何 token，你修改脚本时也请保持这一点。
> - 在分享日志或轨迹、或推送由 Agent 输出构成的数据集之前，先在其中搜索 `hf_`、`sk-`、`ghp_`、`AKIA` 这类 token 模式以及私钥标记（`-----BEGIN`），把找到的东西删掉。

## 2. 获取课程脚本

动手练习运行的是[课程仓库](https://github.com/huggingface/training-agents-course)里的脚本。克隆它，并始终在它的根目录下执行课程命令：

```bash
git clone https://github.com/huggingface/training-agents-course
cd training-agents-course
```

## 3. 跑第一个作业

这个作业在一个基础 CPU 上运行一行 Python，花费不到一美分：

```bash
hf jobs run --flavor cpu-basic python:3.12 python -c "print('Hello from HF Jobs')"
```

命令会打印作业 ID 和一个作业页面链接，然后流式输出日志。稍等片刻你应该看到：

```text
Hello from HF Jobs
```

下面这些命令帮你管理作业：

```bash
hf jobs ps                 # 列出正在运行的作业
hf jobs logs <job_id>      # 打印某个作业的日志
hf jobs inspect <job_id>   # 状态，失败时还有错误信息
hf jobs cancel <job_id>    # 停止一个作业
```

课程脚本用 `hf jobs uv run` 运行，这是 `hf jobs run` 的一个变体：它运行一个 Python 脚本，并安装文件顶部列出的依赖。第 1 单元你会第一次用到它。

## 4. 在 Trackio 里看一条曲线

把下面这段脚本存成 `first_run.py`，位置随意，比如仓库根目录。它不训练任何东西，只是记录一条人为构造的、持续下降的 loss，让你看看 Trackio 里的训练曲线是什么样：

```python
# /// script
# dependencies = ["trackio"]
# ///

import math

import trackio

trackio.init(project="training-agents-course", name="setup-check")
for step in range(50):
    trackio.log({"loss": 2.0 * math.exp(-step / 15) + 0.1})
trackio.finish()
```

顶部的注释块列出了脚本依赖，uv 会读它来安装。运行脚本，然后打开面板（`uvx` 会在不安装的情况下运行 `trackio` 命令）：

```bash
uv run first_run.py
uvx trackio show --project "training-agents-course"
```

浏览器会打开面板，里面有一个名为 `setup-check` 的运行记录和它的 `loss` 曲线。跑在 HF Jobs 上的训练作业没法在你的机器上打开面板，所以课程的训练脚本改为把曲线送到 Hub 上的一个私有 Space。第 2 单元会演示怎么做。

## 5. 配置你的代码 Agent（可选）

如果你用代码 Agent 工作，可以从 [Hugging Face Skills](https://github.com/huggingface/skills) 安装 `hf-cli` skill，它会教会 Agent 本课程用到的 `hf` 命令。这一步是可选的，很多 Agent 不用它也能处理 `hf` 命令。

**Claude Code：**

```bash
hf skills add hf-cli --claude
```

它会把 skill 安装到当前目录的 `.agents/skills` 下，并链接到 Claude Code 查找 skill 的位置。加上 `--global` 则装到用户级。

**Codex、OpenCode、Pi：**

```bash
hf skills add hf-cli
```

它会把 skill 安装到当前目录的 `.agents/skills` 下。加上 `--global` 则装到用户级。

不管装没装这个 skill，都检查一下你的 Agent 能否使用 `hf` CLI。问它：

```text
用 hf CLI 告诉我当前登录的是哪个 Hugging Face 账号。
```

它应该运行 `hf auth whoami`，并用你的用户名回答。

## 准备就绪

课程所需的一切你都已具备。如果之后作业失败，查看[故障排查](troubleshooting.md)页。在[第 1 单元](../unit1/introduction.md)里，你会了解当你要训练的模型是一个 Agent 时，什么发生了变化，并在任何训练之前测量一个小模型解决编程任务的能力。

---

[← 上一篇：入门引导](onboarding.md) · [课程索引](../README.md) · [下一篇：故障排查 →](troubleshooting.md)
