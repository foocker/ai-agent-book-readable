# 可选实验说明

本版只保留 5 个实验，代码、必要样例和原有结果记录都在仓库内。阅读正文无需安装 Python 环境；需要动手再选一个入口。

## 先跑一个离线例子

BM25 只用 Python 标准库，不需要模型或密钥：

```bash
cd chapter3/sparse-embedding
python cli.py --query "model distillation" --explain
```

其他保留项目使用 Python 3.11–3.13。在仓库根目录安装轻量共享依赖即可：

```bash
python -m pip install -e .
```

使用 uv 时可改为 `uv sync --locked --python 3.12`，再使用该环境的 Python。默认依赖不包含 PyTorch、训练框架或本地模型服务。

| 项目目录 | 入口 | 是否调用模型 |
| --- | --- | --- |
| `chapter2/local_llm_serving` | `python minimal_agent.py` | 是；配置 `LLM_BASE_URL`、`LLM_API_KEY`、`LLM_MODEL`，也可只读代码 |
| `chapter3/sparse-embedding` | `python cli.py --explain` | 否 |
| `chapter9/trajectory-verifier` | `python demo.py` | 否；默认确定性验证 |
| `chapter9/self-evolution-eval` | `python demo.py --profile all` | 否；默认参考 Agent |
| `chapter10/book-translation` | `python demo.py --dry-run` | 否；只查看角色与预算 |

命令在各自目录运行。后四项的默认入口不会发出模型请求；第 2 章最小例子的工具使用固定数据，展示调用流程。真实模型对照与完整结果记录留作参考，不要求重新跑一遍。

## 来源

原始代码来自 [bojieli/ai-agent-book](https://github.com/bojieli/ai-agent-book/tree/2290708c011a17436af18dd67487747952c240f7)，版本 `2290708c011a17436af18dd67487747952c240f7`。`experiments.json` 记录保留项目，`experiment-files.json` 记录文件哈希与适配文件。最小循环直接取自本版第二章；翻译对照所需的两章原文固定保存在该项目的 `fixtures/source_book/`。

删去的实验及其外部框架不再随本版分发，需要查阅时可回原仓库。本版正文引用的原稿运行结果也按该来源版本追溯。

维护时可运行 `python scripts/verify_experiments.py --hashes` 检查代码、样例与正文编号是否一致。

[实验索引](实验索引.md) · [返回阅读目录](README.md)
