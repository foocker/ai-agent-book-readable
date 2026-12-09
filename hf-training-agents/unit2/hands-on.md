# 动手练习：在 Agent 轨迹上做 SFT

> 译自 <https://huggingface.co/learn/training-agents-course/unit2/hands-on>

这个练习里，你在 Qwen3-32B 解 MBPP 训练题的轨迹上训练 Qwen3-1.7B。分两步，每步一个 HF Job：

1. **生成轨迹**，用 [`scripts/unit2/generate_traces.py`](https://github.com/huggingface/training-agents-course/blob/main/scripts/unit2/generate_traces.py)。它用 vLLM 服务教师，对每道训练题用课程的 harness 跑四次，保留通过全部测试的运行，并作为私有数据集推送到你的账号。
2. **训练学生**，用 [`scripts/unit2/train_sft.py`](https://github.com/huggingface/training-agents-course/blob/main/scripts/unit2/train_sft.py)。它在该数据集上运行 `SFTTrainer`，loss 只算 assistant 轮次，并把模型作为私有仓库推送。

然后用第 1 单元的脚本评估它，在下一页。

> **提示**
> 第 1 步是本单元最贵的部分。如果你想跳过它，就用我们生成的轨迹训练：[`training-agents-course/mbpp-teacher-traces`](https://huggingface.co/datasets/training-agents-course/mbpp-teacher-traces)，在第 2 步里把它作为 `--dataset` 传入。它们来自同一个脚本和同一个教师，发布前我们检查过是否有泄漏的 token。

## 运行它

在课程仓库根目录下生成轨迹。把 `<you>` 换成你的 Hub 用户名：

```bash
hf jobs uv run \
  --flavor h200 \
  --timeout 1h \
  -s HF_TOKEN \
  scripts/unit2/generate_traces.py \
  --teacher Qwen/Qwen3-32B \
  --samples-per-problem 4 \
  --push-to <you>/mbpp-teacher-traces
```

这个作业要跑一会儿。想把终端腾出来，在 `run` 后加 `--detach`，再用 `hf jobs logs -f <job_id>` 跟进日志，同[第 1 单元](../unit1/hands-on.md)。

在 H200（`h200`，每小时 5 美元）上约 20 分钟，约 1.70 美元。教师需要大 GPU 才装得下，这也是这一步最贵的原因。

结束后，用这些轨迹训练学生：

```bash
hf jobs uv run \
  --flavor a100-large \
  --timeout 1h \
  -s HF_TOKEN \
  scripts/unit2/train_sft.py \
  --dataset <you>/mbpp-teacher-traces \
  --push-to <you>/qwen3-1.7b-sft \
  --trackio-space-id <you>/training-agents-course-trackio
```

`--trackio-space-id` 把训练曲线送到你账号下的一个 Trackio Space。如果该 Space 还不存在，脚本会像建模型仓库那样把它建成私有（见 Unit 0 的 [Trackio](../unit0/onboarding.md#trackio训练曲线放在哪)）。在 Hub 上打开它，就能在作业运行时看 loss。训练结束时日志里会有一条警告说 Trackio 无法冻结该 Space，可以忽略——面板的自动冻结副本默认是公开的，所以被跳过了。第 7 单元会讲你想分享曲线时如何自己做一个。

在 A100（`a100-large`，每小时 2.50 美元）上约 12 分钟，约 0.50 美元。训练本身约 5 分钟，其余是装包和下载模型。

你也可以把这一页交给你的代码 Agent，它能读 `.md` 版本并运行同样的命令。参见[和你的 Agent 一起学这门课](../unit0/onboarding.md#和你的-agent-一起学这门课)。

## 该期待什么

轨迹作业每 100 次尝试打印一次进度，最后给出这样一段摘要：

```text
[traces] done in ... min: 1380/1856 attempts fully solved, 385/464 problems with at least one, 1.2 tool calls per kept trace
[traces] pushed 1380 traces to <you>/mbpp-teacher-traces (private)
```

你的数字会略有不同，因为教师在 temperature 1.0 下采样。

训练作业跑两个 **epoch**，也就是把轨迹完整过两遍。它大约做 170 个**优化步**（我们跑的是 174 步），每一步用 16 条轨迹组成的批次更新一次权重，每五步记录一次 loss。loss 是 assistant token 上的平均交叉熵，如[只在 assistant 轮次上训练](completion-only-loss.md)所述。在我们几次运行里，它遵循同样的形状：

- 开头几步约为 1.1 到 1.3，在第一个 epoch 的前四分之一内降到约 0.3。
- 第一个 epoch 结束时约 0.25。
- 第二个 epoch 开始时略微下降，因为模型现在看到的是它已经训练过的轨迹，最后收在约 0.17 到 0.18。

你可以在 Trackio Space 的 `train/loss` 曲线上跟进这些数字。如果你的运行结束得离这些很远，先检查轨迹数量，再看日志里关于掩码的警告。

> 插图：*SFT training loss*
> <https://training-agents-course-figures.static.hf.space/unit2-sft-loss.html>
> 图注：我们最近一次运行该脚本的训练 loss。灰色带是我们三次运行的范围。loss 在前 15 步下降很快，随后缓慢降到第 170 步的约 0.18。

## 脚本内部

`train_sft.py` 大部分代码在处理命令行参数、Trackio 和上传。训练本身是这些：

```python
from datasets import load_dataset
from trl import SFTConfig, SFTTrainer

dataset = load_dataset("<you>/mbpp-teacher-traces", split="train").select_columns(["messages", "tools"])
# Render the traces with thinking off, the way the agent runs at evaluation.
dataset = dataset.map(lambda _: {"chat_template_kwargs": {"enable_thinking": False}})

trainer = SFTTrainer(
    model="Qwen/Qwen3-1.7B",
    train_dataset=dataset,
    args=SFTConfig(
        assistant_only_loss=True,  # the loss mask: only the assistant turns are trained on
        num_train_epochs=2,
        learning_rate=1e-5,
        lr_scheduler_type="cosine",
        warmup_steps=0.05,  # a fraction of the total steps
        gradient_accumulation_steps=2,
        max_length=4096,
    ),
)
trainer.train()
```

每一行有一个 `messages` 列（对话）和一个 `tools` 列（工具的 schema）。`SFTTrainer` 用模型的 chat template 渲染两者、分词并构造 loss mask，所以数据集不需要任何其他准备。

## 训练设置

下面的设置用到几个新词。**学习率**决定每次更新的幅度；**余弦调度**在训练过程中平滑地降低它，之前有一个短暂的**预热（warmup）**，从零升上来。当一个批次装不进显存时，**梯度累积**在每次更新前把几个更小的批次加起来；**梯度检查点**通过重算部分数值而不是存下来，节省显存。**bf16** 是一种 16 位数字格式，显存占用比 32 位少一半。TRL 默认开启梯度检查点和 bf16，所以脚本没有显式设置。

脚本更新模型的每一个权重，这叫做**全量微调（full fine-tuning）**。1.7B 的模型能放进一张 A100，所以脚本没有用 LoRA——一种只训练一小组额外权重的更轻量方法。[进阶页](advanced.md)会讲什么时候该用它。

下面是 `train_sft.py` 相对 TRL 默认值所做的改动，这样你做实验时知道该改什么。Default 列是 TRL 1.18 中 `SFTConfig` 在未传入该设置时用的值：

| 设置 | 取值 | 默认值 | 原因 |
| --- | --- | --- | --- |
| `assistant_only_loss` | `True` | `False` | loss 只算模型写的内容 |
| `enable_thinking` | `False`，放在 `chat_template_kwargs` 列里 | `True`（Qwen3 chat template） | 按 Agent 运行的方式渲染轨迹，这样空的思考块属于提示，不计入 loss |
| `num_train_epochs` | 2 | 3 | 数据集小。我们没有和 1 个 epoch 做过对比 |
| `learning_rate` | 1e-5 | 2e-5 | 小模型全量微调的常见取值 |
| `lr_scheduler_type`、`warmup_steps` | cosine，总步数的 5% | linear，无预热 | 短暂预热后平滑衰减 |
| `gradient_accumulation_steps` | 2 | 1 | 每次更新 16 条轨迹，分两批各 8 条处理（默认每设备批大小为 8） |
| `max_length` | 4096 token | 1024 token | 最长轨迹约 3,800 token，一半在 500 以下（中位数 483） |

## 试一个改动

设置表里说我们没有比较两个 epoch 和一个 epoch。用 1 个 epoch、新仓库、新运行名再跑一次训练：

```bash
hf jobs uv run \
  --flavor a100-large \
  --timeout 1h \
  -s HF_TOKEN \
  scripts/unit2/train_sft.py \
  --dataset <you>/mbpp-teacher-traces \
  --push-to <you>/qwen3-1.7b-sft-1-epoch \
  --trackio-space-id <you>/training-agents-course-trackio \
  --run-name sft-1-epoch \
  --epochs 1
```

然后在与你第一个 SFT 模型相同的作业里评估新模型。作业把每个模型挂成独立的卷，一个模型一个 `-v`，见[下一页](evaluate.md)：

```bash
hf jobs uv run \
  --flavor l4x1 \
  --timeout 1h \
  -v hf://<you>/qwen3-1.7b-sft:/models/sft:ro \
  -v hf://<you>/qwen3-1.7b-sft-1-epoch:/models/sft-1-epoch:ro \
  scripts/unit1/evaluate.py \
  --models /models/sft /models/sft-1-epoch \
  --tokenizer Qwen/Qwen3-1.7B \
  --num-samples 3
```

读这一对的 `[compare]` 行。如果它的区间包含 0，说明第二遍过轨迹没有带来你能测出来的收益。这一步我们没跑过。训练约 0.50 美元，评估约 0.40 美元。

---

[← 上一篇：只在 assistant 轮次上训练](completion-only-loss.md) · [课程索引](../README.md) · [下一篇：对基线做评估 →](evaluate.md)
