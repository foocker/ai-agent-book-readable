# 实验 3-5：BM25 检索（可选）

看清分词、倒排索引、IDF 与词频怎样组成一个文档分数。最小入口只用 Python 标准库，不下载模型。

在本目录运行：

```bash
python cli.py --query "model distillation" --explain
python cli.py --query cat
```

第一条输出逐词评分；第二条演示关键词匹配的限制：语料中的相关短文用的是 `kitten` 与 `feline`，没有 `cat`，候选列表为空。

按 `cli.py` → `bm25_engine.py` 的顺序读代码即可。`cli.py` 带有十篇短文，也支持 `--eval` 查看小型标注集的检索指标。

本目录还保留原稿的可选 Web 服务与 SPLADE 路径，它们需要额外依赖；理解 BM25 不需要安装或运行这些部分。

[返回五项实验](../../实验索引.md)
