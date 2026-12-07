# 实验 10-2：书籍翻译的分工（可选）

用小型样书理解四类职责：术语整理、章节翻译、审校、管理。交接的是术语表、当前章节和审校问题，避免每个成员都携带整本书与全部历史。

安装根目录轻量依赖后，在本目录运行：

```bash
python demo.py --dry-run
```

它读取随书 `sample_book/`，显示角色分工与 token 预算，不调用模型。沿 `demo.py` → `agents.py` 查看材料怎样传递；术语检查在 `consistency.py` 与 `consistency_auditor.py`。

如需实际翻译少量样例，配置该项目支持的模型环境变量，再运行 `python demo.py --skip-single`；这会调用模型。无需翻译整本技术书，也无需重复完整单 Agent 对照。

`validation/` 保留原稿对照记录；`run_official_experiment.py` 使用固定的 `fixtures/source_book/` 两章原文，历史压缩包及结果不变。字符串匹配能发现术语疑点，具体应不应该改，仍需结合对应原文审校。

[返回五项实验](../../实验索引.md)
