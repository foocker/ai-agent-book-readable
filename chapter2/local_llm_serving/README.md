# 实验 2-1：最小 Agent 工具调用（可选）

只看清一个循环：模型请求工具，程序执行，把结果放回消息，再请模型回答。无需先部署本地模型。

[`minimal_agent.py`](minimal_agent.py) 直接取自正文第二章，包含两个工具定义、调用参数解析、结果回传和八轮上限。时间与天气使用固定的演示数据。

## 最小入口

在仓库根目录运行 `python -m pip install -e .`。将 `LLM_BASE_URL`、`LLM_API_KEY`、`LLM_MODEL` 导出到终端，指向已有的支持工具调用的兼容 API，再在本目录运行：

```bash
python minimal_agent.py
```

例如已有 Ollama 服务时，地址为 `http://localhost:11434/v1`，模型名为 `qwen3:0.6b`，密钥可用 `EMPTY`。这些变量由脚本直接读取终端环境，默认不读取 `.env`。

观察 `messages` 的两次追加：一次保存模型请求，一次保存带 `tool_call_id` 的结果。模型不再请求工具时，循环打印回答并退出。

## 原实现与记录

原稿的 Ollama/vLLM 客户端、流式处理和运行记录保留在本目录。需要比较本地实现时再读 `main.py`、`ollama_native.py` 与 `agent.py`；Ollama 客户端的附加依赖可在根目录用 `python -m pip install -e ".[local]"` 安装。`requirements.txt` 面向原本的完整本地部署，不是最小入口的安装要求。

[返回五项实验](../../实验索引.md)
