# Ego2Skill

**From Human Demonstrations to Dexterous Robotic Manipulation**

[English](https://huangjunkai2023.github.io/Ego2Skill-Demos/experiments.html?lang=en) · [中文](https://huangjunkai2023.github.io/Ego2Skill-Demos/experiments.html?lang=zh) · [Gallery](https://huangjunkai2023.github.io/Ego2Skill-Demos/experiments.html#gallery) · [Agent comparison](https://huangjunkai2023.github.io/Ego2Skill-Demos/experiments.html#agents) · [Results](https://huangjunkai2023.github.io/Ego2Skill-Demos/experiments.html#results) · [Object comparison](https://huangjunkai2023.github.io/Ego2Skill-Demos/experiments.html?lang=en#placements)

Explore seven simulated tasks and cases, including a missed grasp, a recovery during a 50-second hold, and a seven-step office sequence. The site includes 20 paired sorting trials and a library of 40 earlier evaluations. All results are from simulation. The office task uses a fixed sequence and known object locations.

## From first lift to stable placement

[Explore earlier comparisons](https://huangjunkai2023.github.io/Ego2Skill-Demos/experiments.html?lang=en#arc) · [Download trial results](arc-en.csv)

- **One-second grip tests** use a single layout per object. The count covers all passing grips in the selected set. The larger set includes the first 48.
- **Fifty-second retests** compare starting grips on six difficult objects. These trials also appear in the feedback comparison. Each trial appears once in the download.
- **Five-finger feedback** compares six grips across 20 objects and three layouts each. Select a stage to see which items passed under varying weight, friction and pushes.
- **Firmer starts** on three fresh layouts per object yielded 32/60 stable placements. Adjusted starting poses raised that to 35/60. The extra three came from the bowl.
- [**Single-object requests**](https://huangjunkai2023.github.io/Ego2Skill-Demos/experiments.html?lang=en&view=tasks#arc) show each instruction and the outcome in simulation. First attempts completed 4/6 requests. Two retries brought the total to 5/6. Open a request to see the reconstructed views.

## Holding the same object with different grips

[Inspect placements and finger loads](https://huangjunkai2023.github.io/Ego2Skill-Demos/experiments.html?lang=en#balance) · [中文交互图表](https://huangjunkai2023.github.io/Ego2Skill-Demos/experiments.html?lang=zh#balance) · [Results CSV](balance.csv)

Across 14 scaled objects with pushes, the fixed grip placed 57/84, five-finger touch placed 42/84 and blocking touch placed 47/84. The two highest fixed settings matched on every outcome. Average load for the lower of those two settings fell from 36.35 N to 33.25 N in the 45 attempts that all seven grips held for the full 50 seconds. The charts show the first layout of the first run, including misses.

In a separate retest on two new layouts, limiting grip relaxation brought stable placements with touch from 47/84 to 63/84. The fixed grip and load adjustment each also placed 63/84. All three kept every successfully lifted object up for 50 seconds in this test.

Five difficult objects were tested separately. Adjusted grips placed 3/15 compared with 0/15 for the earlier grips. In six new layouts on four flat objects, adjusting the fingers and wrist raised lifts from 4/24 to 14/24. Stable placements rose from 3/24 to 5/24. Nine lifts ended in an unstable hold. The download includes individual attempts and summary rows for separate comparisons.

## 50-second transfers under external pushes

[Compare 32 scaled objects](https://huangjunkai2023.github.io/Ego2Skill-Demos/experiments.html?lang=en#stress) in two layouts and four conditions. A stable placement requires a lift, an uninterrupted 50-second hold, a transfer and a release in one attempt. The final column shows the 95th percentile across 256 trials of the peak total contact force across the five fingers from hand closure through the end of the hold.

| Version | No push | Pushes | Heavier + pushes | Low friction + pushes | Placed overall | Peak contact force P95 (N) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Original | 27/64 | 25/64 | 26/64 | 18/64 | 96/256 | 27.929 |
| Updated | 35/64 | 31/64 | 30/64 | 20/64 | 116/256 | 27.929 |
| Firmer | 42/64 | 42/64 | 41/64 | 31/64 | 156/256 | 50.520 |
| Adaptive | 41/64 | 41/64 | 40/64 | 29/64 | 151/256 | 47.846 |

## Household transfers after a 50-second hold

[Compare all 16 objects](https://huangjunkai2023.github.io/Ego2Skill-Demos/experiments.html?lang=en#placements) at lift, after 50 seconds and after placement. In each set, the updated hand placed the cracker box four more times. The other 15 objects had the same final outcomes in both versions. These results cover scaled objects in simulation.

| Stable placements | Baseline | Updated |
| --- | ---: | ---: |
| Four repeat layouts per item, original starting grips | 40/64 | 44/64 |
| Four fresh layouts per item, standard starting grip | 36/64 | 40/64 |
| Separate recovery test, eight additional layouts per item | 68/128 | 68/128 |

Neither version attempted a regrasp in the recovery test. Compare versions within rows only. The earlier object tests below used different conditions.

## Earlier evaluations

| Matched evaluation | Baseline | Updated |
| --- | ---: | ---: |
| Transfer after a 50-second hold, six familiar geometries | 189/240 | 229/240 |
| Transfer on 32 held-out geometries | 128/160 | 141/160 |
| First lift, 16 scaled everyday objects | 50/64 | 64/64 |
| Stable placement of those objects | 13/64 | 15/64 |
| Stable placement, 12 native-size tools and toys | 0/24 | 0/24 |

[Trial scores](agents-en.csv) · [All metrics](results-en.csv) · [Scope and attribution](https://huangjunkai2023.github.io/Ego2Skill-Demos/experiments.html#scope)

## 灵巧手仿真成果

[观看 7 组任务回放](https://huangjunkai2023.github.io/Ego2Skill-Demos/experiments.html) · [Agent 对比](https://huangjunkai2023.github.io/Ego2Skill-Demos/experiments.html#agents) · [查看分项评测](https://huangjunkai2023.github.io/Ego2Skill-Demos/experiments.html?lang=zh#results) · [日用品逐件对比](https://huangjunkai2023.github.io/Ego2Skill-Demos/experiments.html?lang=zh#placements) · [下载成绩表](results.csv)

从一句分拣指令开始，观察灵巧手如何依次搬运方块和圆柱、抓空后重试，以及在快要滑落时重新抓取。拖动高度曲线跳到对应动作，滑动分隔线比较初版和新版。办公回放提供两个视角和七步进度。

## 同一场分拣，两位 Agent

[逐局回放](https://huangjunkai2023.github.io/Ego2Skill-Demos/experiments.html#agents) · [逐场成绩](agents.csv)

| Agent | 首次完成 | 允许一次重试后 | 新布局最终完成 | 回答耗时中位数 |
|---|---:|---:|---:|---:|
| GPT-6.3 Astra（High） | 20/20 | 20/20 | 16/16 | 16.88 秒 |
| Qwen2.5-VL 7B | 9/20 | 19/20 | 16/16 | 10.84 秒 |

执行前最多重答一次。两边都完成的 19 组动作相同，共享回放。第 04 场只有 Astra 进入执行。计时包含启动、通信与重试，运行环境不同。仅覆盖双物体分拣。

## 从抓起到放稳

[查看本轮对比](https://huangjunkai2023.github.io/Ego2Skill-Demos/experiments.html?lang=zh#arc) · [下载本轮成绩](arc.csv)

- **1 秒初筛**在每件物体的同一个布局上比较抓姿，按通过数计分。扩展组的成绩包含最初的 48 种。
- **50 秒复测**比较 6 件难抓物体更换抓姿前后的表现。这些场景来自五指反馈对照，在下载文件中每次只计一行。
- **五指反馈**对比 6 种抓法。20 件物体各测 3 个布局，改变质量、摩擦和推力。切换阶段可逐件查看通过情况。
- **加力起抓复测**使用每件物体的三个新布局，调整抓姿前后分别放稳 32/60 和 35/60。新增三次均来自碗。
- [**按指令搬运**](https://huangjunkai2023.github.io/Ego2Skill-Demos/experiments.html?lang=zh&view=tasks#arc)逐条列出单物体指令。首次完成 4/6，两次重试后累计完成 5/6。展开指令可查看俯视重建图。

## 外力干扰下的 50 秒搬运

[查看 32 件缩放物体的抗扰结果](https://huangjunkai2023.github.io/Ego2Skill-Demos/experiments.html?lang=zh#stress)。每件在两个布局下分别测试四种条件，各版均须一次完成抬起、连续保持 50 秒、搬运和放稳。表中列出放稳次数。接触力一列取每次从手指闭合到保持结束期间五指总接触力的峰值，再计算全部 256 次的第 95 百分位数。

| 版本 | 无外力 | 受外力 | 增重后受外力 | 低摩擦下受外力 | 合计 | 峰值接触力 P95 (N) |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 原版 | 27/64 | 25/64 | 26/64 | 18/64 | 96/256 | 27.929 |
| 更新版 | 35/64 | 31/64 | 30/64 | 20/64 | 116/256 | 27.929 |
| 加力版 | 42/64 | 42/64 | 41/64 | 31/64 | 156/256 | 50.520 |
| 自适应版 | 41/64 | 41/64 | 40/64 | 29/64 | 151/256 | 47.846 |

## 保持 50 秒后，日用品能否放稳？

[逐件比较 16 件缩放日用品](https://huangjunkai2023.github.io/Ego2Skill-Demos/experiments.html?lang=zh#placements)的抬起、保持和放稳成绩。两组测试各多放稳 4 次，新增成功全部来自同一款饼干盒。其余 15 件物体的最终成败均未改变。

| 最终放稳 | 初版 | 新版 |
| --- | ---: | ---: |
| 每件沿用 4 个已测布局和原有起抓姿势 | 40/64 | 44/64 |
| 每件换用 4 个新布局和统一的起抓姿势 | 36/64 | 40/64 |
| 独立恢复测试，每件另测 8 个布局 | 68/128 | 68/128 |

独立恢复测试中，两版均未重抓。只比较同一行内的两个版本。下表中的早期日用品测试采用了不同的场景条件。

## 早期评测

| 独立测试 | 初版 | 新版 |
|---|---:|---:|
| 已知几何配置，50 秒后搬运放稳 | 189/240 | 229/240 |
| 32 种留出几何配置，完整搬运 | 128/160 | 141/160 |
| 16 件缩放日用品，首次抬起 | 50/64 | 64/64 |
| 同组日用品，最终放稳 | 13/64 | 15/64 |
| 12 件原尺寸工具和玩具，最终放稳 | 0/24 | 0/24 |

全部为仿真，未验证真机。测试条件和分母按组列出，长时恢复测试允许一次重抓。视频为选定案例，部分回放加速或省略等待。办公任务按固定顺序完成，依赖已知场景信息。各组成绩不合并。

示范来自 [HOT3D](https://facebookresearch.github.io/hot3d/)，办公场景与机器人来自 [DexArena](https://github.com/SIPAIR-Elastic/DexArena)。日用品来自 [ll4ma-lab 的 YCB 扫描件](https://huggingface.co/datasets/ll4ma-lab/ycb-fixed-meshes)，使用 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) 许可，经过简化、调整大小、着色与渲染。
