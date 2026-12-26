# Ego2Skill

[Watch the simulations](https://huangjunkai2023.github.io/Ego2Skill-Demos/?lang=en) · [中文版](https://huangjunkai2023.github.io/Ego2Skill-Demos/?lang=zh) · [Results](https://huangjunkai2023.github.io/Ego2Skill-Demos/?lang=en#results) · [Experiment archive](EXPERIMENTS.md)

A five-finger hand follows instructions to pick, hold and place objects in simulation. Watch what happens when a target moves, a grasp fails or the destination is already occupied.

[See the carton lift from two cameras](https://huangjunkai2023.github.io/Ego2Skill-Demos/?lang=en#parcel) · [抓空后重试，双视角回放](https://huangjunkai2023.github.io/Ego2Skill-Demos/?lang=zh#parcel)

[![Ego2Skill video highlights](media/reel.jpg)](https://huangjunkai2023.github.io/Ego2Skill-Demos/)

## Watch the hand deliver a carton

The hand shuts off a tap and moves a carton to a dry mat. Open the [synchronized player](https://huangjunkai2023.github.io/Ego2Skill-Demos/?lang=en#parcel) to compare the room and wrist views with the carton height. Six development replays include a deliberately missed grasp, a second attempt without a reset, a wait while the clock runs, a cautious stop and a slip onto the mat. The score alone cannot tell an intentional release from that slip.

| Scene | What to look for |
|---|---|
| [Miss and retry](media/parcel/retry.mp4) | The fingers stay open on the first attempt. The hand withdraws and uses a different grip. |
| [Same layout, different outcome](media/parcel/side.mp4) | Both runs lift the carton. Only one leaves it on the mat. |
| [Loss of grip](media/parcel/slip.mp4) | The carton lands on the right mat even though the hand loses it. |

These are selected simulation recordings from development. A full task also requires delivering the pale mailer. [Scene and robot credits](credits.html).

## Watch a complete sorting run

| Recording | What to watch |
|---|---|
| [Moved target](media/runs/move.mp4) | The cube moves 22 mm after the cylinder is placed. |
| [Missed grasp](media/runs/miss.mp4) | The hand withdraws after an injected failure, then tries again. |
| [Blocked destination](media/runs/block.mp4) | The hand stops. The second placement stays unfinished. |
| [Reversed order](media/runs/ask.mp4) | The hand places the cube first and holds the cylinder for two seconds. |
| [Fixed sequence](media/runs/fixed.mp4) | The original sequence stops when the second object moves. |

These five recordings preserve the simulation clock, with brief pauses for event captions. The short reel also includes accelerated examples and a replay of recorded motion. The desk demonstration uses a fixed sequence. All results are from simulation.

## Selected comparisons

- On the same 15 development layouts, shutting off the tap scored 20/100. Adding a dry carton delivery brought the score to 50/100 in all 15. The hand did not attempt the second parcel. Neither version finished the full task.
- In 96 trials on three familiar objects in new layouts, stable placements increased from 26 to 80. The task included two pushes during a 50-second hold.
- In a separate set of 40 paired sorting trials with predetermined orders, the hand recovered from 40 object shifts. Without recovery, all 40 stopped.
- In [20 paired language tasks](agents-en.csv), Astra completed 20 on the first response and Qwen completed 9. A second response brought Qwen to 19.
- In [15 paired RUABench simulations](https://huangjunkai2023.github.io/Ego2Skill-Demos/?study=RUABench#results), valve closure improved from 2 to 15. The revised motion took 10 seconds longer. Neither version completed the full delivery task. These were local, camera-free development trials.

[Explore the graphs and limitations](https://huangjunkai2023.github.io/Ego2Skill-Demos/#results) · [Earlier interactive evaluations](https://huangjunkai2023.github.io/Ego2Skill-Demos/experiments.html#results)

## Credits

Junkai Huang · [HOT3D](https://facebookresearch.github.io/hot3d/) human demonstrations · [DexArena](https://github.com/SIPAIR-Elastic/DexArena) robot and office assets · [ll4ma-lab / YCB](https://huggingface.co/datasets/ll4ma-lab/ycb-fixed-meshes) scans simplified, scaled, colored and rendered under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) · [Manrope](fonts/Manrope-OFL.txt).

This repository contains the public showcase only. Earlier versions are preserved at [v4.0.0](https://github.com/HuangJunkai2023/Ego2Skill-Demos/tree/v4.0.0) and [v3.0.0](https://github.com/HuangJunkai2023/Ego2Skill-Demos/tree/v3.0.0).