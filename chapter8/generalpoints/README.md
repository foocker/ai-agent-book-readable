# 实验 8-11：GeneralPoints——SFT 与 RL 的泛化对照

[返回实验索引](../../实验索引.md) · [阅读第八章](../../chapter8.md)

实现来自 `bojieli/SFTvsRL`，固定版本 `fef0a4a3367260a0934be1e40b01e4021698e023`，已移植到 [../SFTvsRL](../SFTvsRL/README.md)。实验 8-11 与 8-12 共用这份源码。

先阅读[上游环境与数据说明](../SFTvsRL/README.md)，按其中的训练环境要求准备 Python、GPU、模型和数据。在仓库根目录核验来源：

```bash
python scripts/verify_experiments.py --experiment 8-11
```

进入实现目录运行原有脚本：

```bash
cd chapter8/SFTvsRL
# 纯文本与视觉训练，按需要选择一条；先配置脚本里的模型、数据和输出路径。
bash scripts/gp_training/language_train.sh
bash scripts/gp_training/vl_train.sh
```

[训练入口](../SFTvsRL/scripts/gp_training/)与[评估入口](../SFTvsRL/scripts/gp_evaluation/)分别保留原始代码。按训练配置选择相应的分布内、规则变化和视觉变化评估脚本，对照成功率与感知表现。运行方式、权重和数据需求以固定版本 README 与脚本为准；本次移植没有重新执行 GPU 训练。

导航任务的同源入口见[实验 8-12](../SpatialReasoning/README.md)。
