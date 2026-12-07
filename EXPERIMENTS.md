# 实验安装与源码说明

[实验索引](实验索引.md) · [阅读目录](README.md) · [机器可读清单](experiments.json)

精简版保留的 **40 项实验**已按编号移植。代码继续放在 `chapter1/` 至 `chapter10/`，保留项目原有路径、依赖声明、测试、输入文件和运行证据。`agentbook/` 提供共享模型接口，根目录 `pyproject.toml`、`uv.lock` 和 `.env.example` 提供原项目的依赖与配置基础。

## 获取与安装

通过 SSH 克隆本仓库：

```bash
git clone git@github.com:foocker/ai-agent-book-readable.git
cd ai-agent-book-readable
python scripts/verify_experiments.py
```

源码快照直接存放在本仓库，不需要另行初始化 Git 子模块，也不需要再克隆原书仓库。先打开[实验索引](实验索引.md)中的项目 README，按该项目要求选择依赖环境。

普通 Python 实验可以沿用原稿的统一环境，例如第一章：

```bash
uv sync --locked --python 3.12 --extra ch1
# macOS / Linux
source .venv/bin/activate
# Windows PowerShell 使用 .venv\Scripts\Activate.ps1
cd chapter1/context
python main.py --help
```

不使用 uv 时，可以在独立虚拟环境中执行 `python -m pip install -e ".[ch1]"`。`ch1` 至 `ch10` 等依赖组沿用原项目；共享环境涵盖的范围较宽，单个实验也可按自己的 `requirements.txt` 安装。先在仓库根目录安装共享包，再进入项目运行，避免找不到 `agentbook`。

Windows PowerShell 中建议先设置 `$env:PYTHONUTF8 = '1'`，让原实验中没有显式指定编码的文本读取也使用 UTF-8。

CUDA 训练、语音模型与机器人相关实验使用各项目要求的独立环境。模型权重、大型训练数据、Docker 镜像和物理硬件按原说明准备；这些资源未随源码重复分发。本次移植验证源码、依赖入口和离线行为，没有重新运行付费 API 任务、完整 GPU 训练或真机控制。历史实验记录保留原有条件与结论。

## 先运行几个离线入口

这些入口可以先帮助你理解实验，不需要模型 API：

```bash
# 实验 3-5：BM25 检索，仅使用标准库
cd chapter3/sparse-embedding
python cli.py

# 实验 4-1：工具发现的离线对照，需本项目依赖
cd ../../chapter4/active-tool-discovery
python demo.py --offline

# 实验 9-2：读取随书轨迹，重新汇总结果
cd ../..
python chapter9/tau2-escalation-experience/analyze.py --archived

# 实验 10-2：只观察翻译协作结构和预算，需本项目依赖
cd chapter10/book-translation
python demo.py --dry-run
```

离线模式中的脚本化模型用于理解机制，不代表重新测得了正文中的真实模型成绩。

## 已移植的外部源码

| 实验 | 本地源码 | 上游与固定版本 |
| --- | --- | --- |
| 6-9 | [Computer Use Demo](chapter6/claude-computer-use-native/upstream/computer-use-demo/README.md) | `anthropics/claude-quickstarts` · `9bcc95e316e5ef6542b4c9d0469f4078829eead5` |
| 6-11 | [XLeRobot software](chapter6/xlerobot-teleoperation/upstream/software/README.md) | `Vector-Wangel/XLeRobot` · `3d14695e40c9c68229c0aacffca6053c75cd3eb6` |
| 7-1、9-2 | [τ²-bench](chapter7/tau2-bench/README.md) | `sierra-research/tau2-bench` · `8d005b0e5b9e4af0bc055886fa7f95fc86d1710e` |
| 8-11、8-12 | [SFTvsRL](chapter8/SFTvsRL/README.md) | `bojieli/SFTvsRL` · `fef0a4a3367260a0934be1e40b01e4021698e023` |
| 8-13 | [SimpleVLA-RL](chapter8/SimpleVLA-RL/SimpleVLA-RL/README.md) | `PRIME-RL/SimpleVLA-RL` · `7c51662df27b586f9e8a1ab35fcf849f2b8852f9` |
| 8-14 | [veRL](chapter8/verl/README.md) 与 [SandboxFusion](chapter8/SandboxFusion/README.md) | `bojieli/verl` · `1593fc3a8cf894debdc3dece2a23ed739c282789`；`bojieli/SandboxFusion` · `4a0d573ebd64c98234c190a9d1d49e4276199a0c` |
| 8-16 | [RLVP](chapter8/RLVP/rlvp/README.md) | `19PINE-AI/rlvp` · `1ad30bc7e338911fb733739393d92c420f4d8bee` |

外部源码均通过 SSH 获取，按原稿注明的提交提取快照，并保留原许可证。τ²-bench 保留运行代码、任务数据、配置与测试，未纳入排行榜前端及约 1 GB 的上游历史结果转储；本书 7-1、9-2 自己的运行记录已保留。Computer Use 和 XLeRobot 只移植本实验所需的源码范围。其他包级依赖仍按各项目安装说明获取。

原指南中的 `git clone`、`git fetch`、`git checkout` 只用于说明来源，在本仓库内跳过这些步骤，直接进入已经提供的目录安装和运行。快照目录没有独立 `.git`；在其中执行 `git rev-parse HEAD` 得到的是本仓库提交，**来源版本应以 [experiments.json](experiments.json) 为准**。

## 对应关系与本地适配

- 3-1、3-2 的主体入口均为 `chapter3/user-memory/`，共用 `chapter3/user-memory-evaluation/` 的评估集；Mem0、Memobase 对照实现也一并保留。
- 8-11、8-12 共用 `chapter8/SFTvsRL/`，分别使用 `gp_*` 与 `virl_*` 训练和评估脚本。
- 7-6 的两个原始 AndroidWorld 日志已保留，可直接重新解析失败轨迹。
- 10-2 从归档中的 `source-snapshot.zip` 恢复了当时的两章英文输入，放入 `fixtures/source_book/`；正式运行器默认读取这两份文件。四章小样例仍在 `sample_book/`。
- 2-5 的隔离工作区统一按实验中的 POSIX 路径处理，修正 Windows 下 `/tmp/leaked.txt` 没有映射到工作区内的问题；原有目录越界检查保留。
- 项目说明中的正文链接已指向精简版，涉及未保留实验的交叉阅读链接指向原仓库固定版本。历史证据和其原有哈希清单不改写。

原书源码来自 `bojieli/ai-agent-book` 的 `2290708c011a17436af18dd67487747952c240f7`。移植文件、当前内容哈希与少量路径适配记录见 [experiment-files.json](experiment-files.json)。完整性核验不会调用模型、启动硬件或修改运行记录：

```bash
python scripts/verify_experiments.py --hashes
python scripts/verify_experiments.py --experiment 8-11
```

各外部项目沿用各自许可证；原书实验代码沿用根目录 Apache-2.0 许可证。
