# Ego2Skill

[Watch the simulations](https://huangjunkai2023.github.io/Ego2Skill-Demos/?lang=en) · [中文版](https://huangjunkai2023.github.io/Ego2Skill-Demos/?lang=zh) · [Results](https://huangjunkai2023.github.io/Ego2Skill-Demos/?lang=en#results) · [Experiment archive](EXPERIMENTS.md)

A five-finger hand follows instructions to pick, hold and place objects in simulation. Watch what happens when a target moves, a grasp fails or the destination is already occupied.

[![Ego2Skill video highlights](media/reel.jpg)](https://huangjunkai2023.github.io/Ego2Skill-Demos/)

## Watch a complete run

| Recording | What to watch |
|---|---|
| [Moved target](media/runs/move.mp4) | The cube moves 22 mm after the cylinder is placed. |
| [Missed grasp](media/runs/miss.mp4) | The hand withdraws after an injected failure, then tries again. |
| [Blocked destination](media/runs/block.mp4) | The hand stops. The second placement stays unfinished. |
| [Reversed order](media/runs/ask.mp4) | The hand places the cube first and holds the cylinder for two seconds. |
| [Fixed sequence](media/runs/fixed.mp4) | The original sequence stops when the second object moves. |

These five recordings preserve the simulation clock, with brief pauses for event captions. The short reel also includes accelerated examples and a replay of recorded motion. The desk demonstration uses a fixed sequence. All results are from simulation.

## Selected comparisons

- In 96 trials on three familiar objects in new layouts, stable placements increased from 26 to 80. The task included two pushes during a 50-second hold.
- In a separate set of 40 paired sorting trials with predetermined orders, the hand recovered from 40 object shifts. Without recovery, all 40 stopped.
- In [20 paired language tasks](agents-en.csv), Astra completed 20 on the first response and Qwen completed 9. A second response brought Qwen to 19.
- In [15 paired RUABench simulations](https://huangjunkai2023.github.io/Ego2Skill-Demos/?study=RUABench#results), valve closure improved from 2 to 15. The revised motion took 10 seconds longer. Neither version completed the full delivery task. These were local, camera-free development trials.

[Explore the graphs and limitations](https://huangjunkai2023.github.io/Ego2Skill-Demos/#results) · [Earlier interactive evaluations](https://huangjunkai2023.github.io/Ego2Skill-Demos/experiments.html#results)

## Credits

Junkai Huang · [HOT3D](https://facebookresearch.github.io/hot3d/) human demonstrations · [DexArena](https://github.com/SIPAIR-Elastic/DexArena) robot and office assets · [ll4ma-lab / YCB](https://huggingface.co/datasets/ll4ma-lab/ycb-fixed-meshes) scans simplified, scaled, colored and rendered under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) · [Manrope](fonts/Manrope-OFL.txt).

This repository contains the public showcase only. The [earlier website](https://github.com/HuangJunkai2023/Ego2Skill-Demos/tree/v3.0.0) is preserved at v3.0.0.