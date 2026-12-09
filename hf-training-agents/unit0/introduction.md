# 欢迎来到「训练 Agent」课程

> 本页译自 Hugging Face 课程 *Training Agents* 的 Unit 0 引言页：
> <https://huggingface.co/learn/training-agents-course/unit0/introduction>
> 原文更新于 GitHub：`huggingface/training-agents-course` → `units/en/unit0/introduction.mdx`

本课程讲的是语言模型在预训练之后，如何被训练成能遵循指令、能解决任务的样子——这个阶段叫做**后训练（post-training）**。它的三种主要方法——监督微调、蒸馏和强化学习——既用来训练对话模型，也用来训练 Agent。

课程以一个 Agent 作为贯穿全程的示例。在第 1 到第 4 单元，你会拿一个小规模的开源模型，训练它借助一个能运行代码的工具去解决 Python 问题，并且每次训练后都测量它是否变得更好。第 5、6 单元则训练一个稍大一些的模型，让它回答关于数据文件的问题——在这类任务里，Agent 必须先分几轮查看数据，然后才能作答。Agent 会让训练的某些环节变得更难：模型要跨多轮工作，它读到的内容有一部分来自工具，而且它只有在最后才知道自己有没有把任务做成。后面几个单元专门处理这些难点。

## 为什么要训练自己的 Agent

多数情况下你并不需要这么做。如果一个前沿模型配上 Agent 运行框架（harness）就已经能在你可接受的成本下解决你的任务，那就从它开始。训练一个自己的小模型只在三种情况下划算：

- **数据不能离开你的机器。** 出于隐私要求，或者因为 Agent 必须在本地运行，你需要一个自己能跑起来的模型。
- **你跑这个 Agent 跑得太频繁。** 大模型的每 token 价格会累积起来，而小模型的推理成本要低得多。
- **任务很窄。** 针对该任务训练的小模型，可以在这一任务上追平甚至超过更大的通用模型。

训练本身也有成本：数据、算力，以及评估——用来确认模型在你的任务上变好了，而没有在别处变差（[第 1 单元](https://huggingface.co/learn/training-agents-course/unit1/evaluating-agents#measure-what-you-didnt-train-on)会教你如何测量这一点）。

## 这门课适合你吗

- **你想整体理解后训练。** 第 1 到第 4 单元讲的就是它（监督微调、蒸馏、强化学习），这些内容适用于任何语言模型，而不只是 Agent。
- **你已经懂后训练，只想要 Agent 那一侧。** 你可以略读第 1 到第 4 单元，把重点放在第 5、6 单元（RL 环境、通过 Agent 框架来训练）以及第 7 单元的结课项目上。
- **你想构建或使用 Agent，但不训练模型。** 这类需求有其他 Hugging Face 课程覆盖，例如讲如何把代码 Agent 用得更充分的 [Context 课程](https://huggingface.co/learn/context-course)，以及 [Agents 课程](https://huggingface.co/learn/agents-course)。

## 你将学到什么

| 单元 | 主题 | 你将学到 |
| --- | --- | --- |
| **Unit 0** | 欢迎 | 课程概览、入门引导、环境准备 |
| **Unit 1** | 基础 | 训练一个 Agent 意味着什么、如何读一条轨迹（trace）、如何评估一个 Agent |
| **Unit 2** | 在 Agent 轨迹上做 SFT | 通过复制更强模型的轨迹来教一个模型 |
| **Unit 3** | 蒸馏 | 从教师的 token 或概率中学习 |
| **Unit 4** | 用 GRPO 做强化学习 | 从模型自己答案上的得分中学习 |
| **Unit 5** | RL 环境 | 在环境中跨多轮行动来学习，任务是数据分析 |
| **Unit 6** | 框架与规模 | 异步训练、每次 rollout 一个沙箱、通过真实 Agent 的框架来训练 |
| **Unit 7** | 结课项目 | 用课程中任一方法在数据分析任务上训练 Qwen3.5-2B，并提交以获取结课证书 |

Unit 0 到 Unit 2 已经发布。Unit 3 到 Unit 7 即将上线，每上线一个，课程组织在 Hub 上的页面都会公告。

## 前置要求

本课程假定你了解 LLM 的工作方式。微调过一个模型会有帮助，但不是必需。如果微调对你来说是全新概念，[LLM 课程](https://huggingface.co/learn/llm-course)在「微调」和「构建推理模型」两章里讲过它。你还需要：

- Python 与命令行
- 一个 Hugging Face 账号（[hf.co/join](https://hf.co/join)）

你不需要是后训练专家。每个单元都从概念讲起，更进阶的内容放在可选的「Advanced」页面里。

## 如何完成动手练习

每个动手练习都是一个跑在 [HF Jobs](https://huggingface.co/docs/hub/jobs) 上的脚本，用的是 Hugging Face 的硬件，所以你自己不需要有 GPU。它需要你账号里有额度。把第 1 到第 6 单元的每个练习连同评估都做一遍，大约花费 21 到 22.50 美元。各单元大致如下：

| 单元 | 你要跑什么 | 大致费用 | 大致作业时长 | 学习时长 |
| --- | --- | --- | --- | --- |
| 0 | 在 CPU 上跑一个测试作业 | 不到 1 美分 | 几分钟 | 约 1 小时 |
| 1 | 评估基座模型 | $0.20 | 10 到 15 分钟 | 3 到 4 小时 |
| 2 | 用教师生成轨迹、SFT、评估 | $2.60（用我们的轨迹约 $0.90） | 约 1 小时（用我们的轨迹约 40 分钟） | 3 到 4 小时 |
| 3 | 在线策略蒸馏、评估 | $1.40 | 约 1 小时 | 3 到 4 小时 |
| 4 | GRPO、评估 | $1.90 到 $2.50 | 1 到 1.5 小时 | 4 到 5 小时 |
| 5 | 在环境中按回合做 GRPO、评估 | $5.50 到 $7（加上首轮对照约 $7 到 $8.50） | 2 到 3 小时（加首轮对照最长约 3.5 小时） | 5 到 6 小时 |
| 6 | 两张 GPU 上的异步 GRPO、评估 | $9 | 约 1.5 小时 | 5 到 6 小时 |
| 7 | 结课项目，你自己的训练与评估 | 约 $8 到 $16.50 | 每次训练连评估 1 到 3 小时 | 6 小时以上，随你 |

「作业时长」指各单元作业实际运行的时间，取自其动手页与评估页上的记录。作业跑起来后你不必一直盯着。「学习时长」包括阅读页面、做测验、跑动手练习并读它的结果，以及读每个单元末尾的部分延伸阅读。按每周 4 到 6 小时算，大约一周一个单元，那么整门课连同项目约需两个月。你想快就快、想慢就慢，课程会一直在线。

每个动手页都会给出该次运行的成本。如果你重跑或尝试可选练习，把它们的成本累加上去。练习你可以自己启动，也可以让你的代码 Agent 启动。[入门引导页](https://huggingface.co/learn/training-agents-course/unit0/onboarding)对两种方式以及 HF Jobs 的工作方式都有说明。

阅读课程、做测验不花钱，我们发布的轨迹数据集也不花钱，你可以在 Hub 上浏览它们。每个动手页还会展示作业打印了什么、我们得到了什么数字，所以即使不实际运行，你也能跟完一个单元。只有作业本身需要额度。走完第 4 单元拿到 Fundamentals 证书，作业费用约 $6.50。

## 课程导航方式

核心单元的结构一致：引言、概念页、动手练习、在同一个作业里对基座模型做评估、一个用于自测的短测验、可选进阶页，以及一个引向下一单元的总结。

这门课源自[一系列关于训练 Agent 的直播](https://www.youtube.com/playlist?list=PLo2EIpI_JMQvQZm-kVlz4wY1vWF0LBcf5)。那些直播，以及课程背后的演讲和文章，都在相关处给出了链接；其余的列在每个单元末尾的「Go deeper」一节里。

## 认证

课程有两张证书，都要检验一个你训练出来的模型。每个单元末尾的测验不计入认证，只是供你自测。

- **Fundamentals**，在第 4 单元之后。提交一个你在第 2 至第 4 单元中、从 `Qwen/Qwen3-1.7B` 出发训练出的模型，方法可以是 SFT、蒸馏或 GRPO。课程脚本推送的是完整模型；第 2 单元脚本的 `--lora` 选项会在推送前合并适配器，所以它推送的也是完整模型。脚本创建的仓库是私有的，而证书需要一个你自己账号下的公开仓库，第 4 单元演示了如何把它转为公开。你用自己的 Hugging Face 账号登录，填写仓库名，以及你自己评估得到的、相对基座模型的提升。随后我们会在课程从未使用过的 MBPP 题目上重新评估该模型，并在同一个作业里一并评估基座模型。当它相对基座模型的提升至少为 0.03，且该提升的 95% 区间在 0 以上，即通过。第 4 单元的证书页解释这条规则。约一小时后你能拿到结果，任意 24 小时内最多可做三次评估。
- **Final**，在第 7 单元的结课项目之后。提交一个从 `Qwen/Qwen3.5-2B` 出发、在第 5、6 单元的数据分析任务上训练出的模型，我们会在隐藏任务上评估它。第 7 单元会说明规则，以及模型如何通过：在同一个作业中评估，相对基座模型有明确提升。

## 讲师

- **Sergio Paniego**，Hugging Face 机器学习工程师（[Hugging Face](https://huggingface.co/sergiopaniego)、[X](https://x.com/sergiopaniego)、[LinkedIn](https://www.linkedin.com/in/sergio-paniego-blanco)）
- **Ben Burtenshaw**，Hugging Face 机器学习工程师（[Hugging Face](https://huggingface.co/burtenshaw)、[X](https://x.com/ben_burtenshaw)、[LinkedIn](https://www.linkedin.com/in/ben-burtenshaw)）

## 与社区联系

- **Discord**：[Hugging Face Discord](https://discord.gg/huggingface) 的 `#courses` 频道
- **反馈问题**：课程内容的问题请提到 [GitHub issues](https://github.com/huggingface/training-agents-course/issues)

---

[课程索引](../README.md) · [下一篇：入门引导 →](onboarding.md)
