# 入门引导

> 译自 <https://huggingface.co/learn/training-agents-course/unit0/onboarding>

在进入第一个单元之前，你需要几个账号和工具。本页说明每一样是做什么用的。下一页[环境准备](setup.md)会安装它们，并检查是否都能正常工作。

## 一个 Hugging Face 账号

你会用 [Hugging Face Hub](https://huggingface.co) 来下载模型和数据集、运行训练作业、存放训练好的模型，以及查看训练曲线。如果还没有账号，在 [hf.co/join](https://hf.co/join) 注册一个。

然后在 Hub 上关注[课程组织](https://huggingface.co/training-agents-course)——点它页面上的 **Follow** 按钮。这就是报名方式：该组织发布的内容会出现在你的 Hub 动态里，课程的数据集、模型和证书也都放在那里。

## 练习在哪里运行

训练一个模型，哪怕是小模型，也需要 GPU。在本课程里，你在 [HF Jobs](https://huggingface.co/docs/hub/jobs) 上运行练习：它在 Hugging Face 的硬件上跑一个脚本，脚本结束就停止。你不需要自己有 GPU。

开始之前需要知道几件事：

- **作业需要额度。** 任何[额度余额](https://huggingface.co/settings/billing)为正的账号都可以用。[PRO 订阅](https://huggingface.co/docs/hub/pro)附带的每月算力额度也可以计入。
- **按分钟计费**，且只在作业启动或运行期间计费。价格见[定价页](https://huggingface.co/docs/hub/jobs-pricing)。例如一张 A100（`a100-large`）每小时 2.50 美元，一个基础 CPU（`cpu-basic`）每小时 0.01 美元。
- **设置超时。** 课程里每条命令都带 `--timeout`，这样卡住的作业不会一直跑下去。你也可以随时用 `hf jobs cancel <job_id>` 停掉一个作业。

每个动手页都会说明该练习使用什么硬件、大致花多少钱。

## Trackio：训练曲线放在哪

模型训练时，你会想盯着 loss 或 reward 这类数字的升降。课程使用 [Trackio](https://huggingface.co/docs/trackio)，一个轻量的实验追踪器。TRL 的训练器可以直接往它记录。

Trackio 可以在你的机器上显示面板，也可以把面板发布到 Hub 上的一个 Space，这样你就能跟进跑在 HF Jobs 上的作业。默认情况下 Trackio 会把这个 Space 建成公开的；课程的训练脚本则建成私有，和模型仓库一样。只有当你用 `--trackio-space-id` 传入自己账号下某个 Space 的名字时（例如 `<you>/training-agents-course-trackio`），它们才会往 Trackio 记录。第一次请用一个尚不存在的名字，因为已存在的 Space 会保留它原本的可见性。后面的单元会记录到同一个 Space。第 2 单元会给出完整命令。

## 谁来启动练习

每个动手练习都有两种跑法：

- **你自己跑**，从页面上复制命令。
- **让你的代码 Agent 跑。** 你把页面指给它，它启动作业、跟进并汇报结果。每个页面都会告诉你该期待什么结果，所以你可以核对 Agent 做了什么。

任何能执行 shell 命令的代码 Agent 都能做这件事。四个常见选择：

- **[Claude Code](https://claude.ai/code)** 和 **[Codex](https://developers.openai.com/codex)**，分别由 Anthropic 和 OpenAI 出品，主要面向自家模型。通常需要付费订阅或 API key。
- **[OpenCode](https://opencode.ai)** 和 **[Pi](https://github.com/earendil-works/pi)**，开源 Agent，可搭配不同模型供应商。

你的 Agent 不需要任何额外配置就能跟课。它可以用 `hf` 命令行工具，读课程页面和 Hugging Face 文档。[环境准备页](setup.md)介绍了一个可选的 skill，用来教会它 `hf` 命令。

### 和你的 Agent 一起学这门课

你的 Agent 可以自己读课程。每个页面也提供纯 Markdown 版本，对 Agent 来说更好读。页面右上角的 **Copy page** 按钮会复制它，或者你可以在页面 URL 末尾加上 `.md`。课程还有一个全部页面的索引：[`llms.txt`](https://huggingface.co/learn/training-agents-course/llms.txt)。Hugging Face 的文档也是同样机制，例如 [TRL 文档](https://huggingface.co/docs/trl/llms.txt)。

下面是几种用法。它们只是示例，你可以按自己 Agent 的习惯改写措辞：

- **跑一个练习：** *"读 https://huggingface.co/learn/training-agents-course/unit1/hands-on.md，并在 HF Jobs 上运行这个练习。启动任何付费作业前先问我，并告诉我预估成本。跟进作业，最后告诉我得分。绝不要读取、打印或复制我的 HF token。"*
- **改造一个练习：** *"读第 1 单元的动手练习，换一个小一点的模型跑一遍。告诉我你改了哪些地方。绝不要读取、打印或复制我的 HF token。"*
- **问内容问题：** *"读第 1 单元，用课程的贯穿示例解释 harness 和 scaffolding 的区别。"*

你的 Agent 可以替你跑练习（我们用它测过第 1 单元的动手练习）。概念页自己读，把命令交给 Agent，你专注想清楚每种方法为什么有效。

## 获取帮助

- **作业失败时**：[故障排查](troubleshooting.md)页列出了作业的常见问题和解决办法。
- **Discord**：[Hugging Face Discord](https://discord.gg/huggingface) 的 `#courses` 频道。
- **课程内容的问题**：在[课程仓库](https://github.com/huggingface/training-agents-course/issues)开一个 issue。

---

[← 上一篇：欢迎](introduction.md) · [课程索引](../README.md) · [下一篇：环境准备 →](setup.md)
