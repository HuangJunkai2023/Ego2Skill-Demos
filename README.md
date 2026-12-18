# Ego2Skill · 灵巧手仿真成果

[观看 7 组任务回放](https://huangjunkai2023.github.io/Ego2Skill-Demos/) · [查看分项评测](https://huangjunkai2023.github.io/Ego2Skill-Demos/#results) · [下载成绩表](results.csv)

从一句分拣指令开始，观察灵巧手如何依次搬运方块和圆柱、抓空后重试，以及在快要滑落时重新抓取。可切换画面对比初版与新版，并从两个角度观看双臂办公。

| 独立测试 | 初版 | 新版 |
|---|---:|---:|
| 已知几何配置，50 秒后搬运放稳 | 189/240 | 229/240 |
| 32 种留出几何配置，完整搬运 | 128/160 | 141/160 |
| 16 件缩放日用品，首次抬起 | 50/64 | 64/64 |
| 同组日用品，最终放稳 | 13/64 | 15/64 |
| 12 件原尺寸工具和玩具，最终放稳 | 0/24 | 0/24 |

全部为仿真，未验证真机。测试条件和分母按组列出，长时恢复测试允许一次重抓。视频为选定案例，部分回放加速或省略等待。办公任务按固定顺序完成，依赖已知场景信息。各组成绩不合并。

示范来自 [HOT3D](https://facebookresearch.github.io/hot3d/)，办公场景与机器人来自 [DexArena](https://github.com/SIPAIR-Elastic/DexArena)。日用品来自 [ll4ma-lab 的 YCB 扫描件](https://huggingface.co/datasets/ll4ma-lab/ycb-fixed-meshes)，使用 [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) 许可，经过简化、调整大小、着色与渲染。
