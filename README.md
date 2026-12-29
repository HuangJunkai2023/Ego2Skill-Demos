# Ego2Skill

[Watch the simulations](https://huangjunkai2023.github.io/Ego2Skill-Demos/?lang=en) · [中文版](https://huangjunkai2023.github.io/Ego2Skill-Demos/?lang=zh) · [Results](https://huangjunkai2023.github.io/Ego2Skill-Demos/?lang=en&cohort=matched#pairResults) · [Experiment archive](EXPERIMENTS.md)

A five-finger robot hand follows instructions in simulation. Watch it shut off a tap, carry two parcels past a puddle and try again when a grasp misses.

[![Scene and wrist view of a two-parcel delivery in simulation](media/screening/recover.jpg)](https://huangjunkai2023.github.io/Ego2Skill-Demos/?lang=en&run=recover#complete)

## What to watch

- [Why the hand stops before release](https://huangjunkai2023.github.io/Ego2Skill-Demos/?lang=en#releaseCheck) · [纸箱到了，为何不松手？](https://huangjunkai2023.github.io/Ego2Skill-Demos/?lang=zh#releaseCheck). Switch between close-ups, full scenes and wrist cameras from two separate development checks. All six attempts in one layout stopped before release. Both runs on a different layout delivered both parcels. These examples are outside the benchmark totals.

- [Five views at once](https://huangjunkai2023.github.io/Ego2Skill-Demos/?lang=en#demos) · [仿真视频墙](https://huangjunkai2023.github.io/Ego2Skill-Demos/?lang=zh#demos). Select a RUABench clip to see its layout, clock, camera and score for the full run. The wall highlights selected examples. It does not estimate a success rate.
- [A missed grasp and a second attempt](https://huangjunkai2023.github.io/Ego2Skill-Demos/?lang=en&run=recover#complete) · [双机位重抓回放](https://huangjunkai2023.github.io/Ego2Skill-Demos/?lang=zh&run=recover#complete). In development layout 46 the test held the fingers open during the first attempt. The next visual decision requested a slower grasp with more closure. The benchmark awarded **100/100** after both parcels arrived dry.
- [One table, three outcomes](https://huangjunkai2023.github.io/Ego2Skill-Demos/?cohort=fresh&recording=05&lang=en#twoParcels) · [同一桌面，三种结果](https://huangjunkai2023.github.io/Ego2Skill-Demos/?cohort=fresh&recording=05&lang=zh#twoParcels). On new layout 05, A delivered both parcels for 100. B scored 20 after it could not confirm carton support. C placed the carton and chose to stop for a total of 50. All three new-layout comparisons use the paused clock.
- [Same score, different finish](https://huangjunkai2023.github.io/Ego2Skill-Demos/?cohort=matched&recording=02&lang=en#twoParcels) · [三组同分，结局不同](https://huangjunkai2023.github.io/Ego2Skill-Demos/?cohort=matched&recording=02&lang=zh#twoParcels). All three groups earned 100 in real-time layout 02. A and B placed both parcels under control. C’s mailer slipped into the target. A had a connection error after the verdict.
- [Watch three pilot runs side by side](https://huangjunkai2023.github.io/Ego2Skill-Demos/?lang=en&cohort=pilot#twoParcels) · [双包裹试跑同步回放](https://huangjunkai2023.github.io/Ego2Skill-Demos/?lang=zh&cohort=pilot#twoParcels). In layout 03 one group chose to stop after delivering the carton. In layout 05 the hand stopped when it could not verify a lift. In [real-time layout 02](https://huangjunkai2023.github.io/Ego2Skill-Demos/?lang=en&cohort=pilot&recording=02#twoParcels), only the fixed rules stopped before releasing the carton.
- [First study, three decisions about one carton](https://huangjunkai2023.github.io/Ego2Skill-Demos/?lang=en#matched) · [同一布局，三组决策](https://huangjunkai2023.github.io/Ego2Skill-Demos/?lang=zh#matched). Compare the scene and wrist footage with the grasp choices, lift traces and final scores.
- [Two ways to lose the last parcel](https://huangjunkai2023.github.io/Ego2Skill-Demos/?lang=en#retake) · [扁包交付复测](https://huangjunkai2023.github.io/Ego2Skill-Demos/?lang=zh#retake). Two development layouts each show a **50/100** run and a **100/100** repeat. Several decisions changed between runs.
- [Twenty sorting instructions](https://huangjunkai2023.github.io/Ego2Skill-Demos/?lang=en#commands) · [分拣指令与动作回放](https://huangjunkai2023.github.io/Ego2Skill-Demos/?lang=zh#commands). Choose a request to compare how the agents answered and see the corresponding demonstration.
- [After the first press fails](https://huangjunkai2023.github.io/Ego2Skill-Demos/?lang=en#lookup) · [查阅手册后再尝试](https://huangjunkai2023.github.io/Ego2Skill-Demos/?lang=zh#lookup). Replay four simulated probe trajectories with synchronized force and lid-angle measurements. The online example used a live manual lookup and previously collected video evidence. The test covered two distinct bins.

All robot scenes are simulated. The local RUABench examples below use the same task under different test conditions. Development examples and formal comparisons have separate denominators.

[What opens the lid?](https://huangjunkai2023.github.io/Ego2Skill-Demos/?lang=en#mechanism) · [踏板与桶盖](https://huangjunkai2023.github.io/Ego2Skill-Demos/?lang=zh#mechanism)

Scrub four simulated probe replays and switch conditions at the same instant. The full view, close-up and traces share the recorded timeline. Expand the comparison for 54 more tests on two bins. [Two presses](https://huangjunkai2023.github.io/Ego2Skill-Demos/?lang=en#contact) reached the same peak force to two decimal places, but only one raised the lid. These are separate from the robot trials. The replays use the [projectsim by Kaedim bin](https://huggingface.co/datasets/projectsim/simready-assets/tree/eb84f166d4946dd875f78736f56cffb7770138f1/pedal_trash_can) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), with [changes to appearance, scene and linkage](https://huangjunkai2023.github.io/Ego2Skill-Demos/credits.html#bin).

[When did the lid first open?](https://huangjunkai2023.github.io/Ego2Skill-Demos/?lang=en#firstOpening) · [176 段仿真视频逐段对照](https://huangjunkai2023.github.io/Ego2Skill-Demos/?lang=zh#firstOpening)

On the same 88 opening videos, the first choice fell within 0.20 seconds of the first opening in **45/88** cases before and **57/88** after the update, a gain of **13.6 percentage points**. Neither version picked a time in any of the other 88 videos. This measures timing in simulation videos. The study involved no robot actions.

[Finding the moment a lid opens](https://huangjunkai2023.github.io/Ego2Skill-Demos/?lang=en#moments) · [两秒选片复核](https://huangjunkai2023.github.io/Ego2Skill-Demos/?lang=zh#moments)

Across the same 47 third-party videos, the full search found 35 clear examples. The first selection found 22 under the original readings and 24 on repeat review. The same AI assistant judged both rounds. Only derived outcomes appear here. The source recordings remain with [HumanoidDojo RW3](https://huggingface.co/datasets/HumanoidLab/HumanoidDojo/tree/3bab9ea32580505f18322ba97bb3046299e677cc/Humanoid-Real/maching/throw_trash_long_dis/30hz).

## Both parcels · 90 trials on known layouts

[Compare all scores](https://huangjunkai2023.github.io/Ego2Skill-Demos/?lang=en&cohort=matched#pairResults) · [逐布局对照](https://huangjunkai2023.github.io/Ego2Skill-Demos/?lang=zh&cohort=matched#pairResults) · [Download 90 outcomes](two-parcels.csv)

The hand earned 100 points in **81/90** scored runs of the local RUABench leak task, D-LEAK-02-DEX. The formal study started over on the same 15 layouts as the earlier carton study. It excludes every pilot run. Dry carton deliveries changed from 48/90 to 84/90. Several actions changed and the hand also attempted the mailer. These results measure the whole task and cannot isolate any one change. A controlled finish also requires evidence of lift, support and an executed release for each parcel. **79/90** runs met this stricter criterion.

| Decision setting | Native pass · paused | Native pass · real time | All native passes | Controlled finishes | Mean score /100 |
|---|---:|---:|---:|---:|---:|
| A · Fixed rules | 15/15 | 14/15 | 29/30 | 29/30 | 97.3 |
| B · One visual plan | 14/15 | 14/15 | 28/30 | 28/30 | 94.7 |
| C · Replanning allowed | 15/15 | 9/15 | 24/30 | 22/30 | 87.0 |

## Both parcels · 90 trials on new layouts

[Compare all scores](https://huangjunkai2023.github.io/Ego2Skill-Demos/?lang=en&cohort=fresh#pairResults) · [逐布局对照](https://huangjunkai2023.github.io/Ego2Skill-Demos/?lang=zh&cohort=fresh#pairResults) · [Download 90 outcomes](two-parcels-fresh.csv)

The hand earned 100 points in **81/90** scored runs of the local RUABench leak task, D-LEAK-02-DEX. The second formal study used 15 new arrangements of the same objects. Each study has its own layout numbers and scores. A controlled finish also requires evidence of lift, support and an executed release for each parcel. **80/90** runs met this stricter criterion.

| Decision setting | Native pass · paused | Native pass · real time | All native passes | Controlled finishes | Mean score /100 |
|---|---:|---:|---:|---:|---:|
| A · Fixed rules | 14/15 | 14/15 | 28/30 | 27/30 | 94.7 |
| B · One visual plan | 13/15 | 15/15 | 28/30 | 28/30 | 94.7 |
| C · Replanning allowed | 13/15 | 12/15 | 25/30 | 25/30 | 88.7 |

## Both parcels · Interrupted pilot

[Compare all scores](https://huangjunkai2023.github.io/Ego2Skill-Demos/?lang=en&cohort=pilot#pairResults) · [逐布局对照](https://huangjunkai2023.github.io/Ego2Skill-Demos/?lang=zh&cohort=pilot#pairResults) · [Download 69 outcomes](two-parcels-pilot.csv)

The hand earned 100 points in **57/69** scored runs of the local RUABench leak task, D-LEAK-02-DEX. The pilot stopped after 45 trials with the clock paused and 24 in real time. The remaining 21 have no score. These early runs are separate from formal comparisons.

| Decision setting | Clock paused | Real time | Both clocks | Mean score /100 |
|---|---:|---:|---:|---:|
| A · Fixed rules | 15/15 | 3/8 | 18/23 | 82.6 |
| B · One visual plan | 14/15 | 6/8 | 20/23 | 90.9 |
| C · Replanning allowed | 13/15 | 6/8 | 19/23 | 88.7 |

[Watch 30 formal clips on known layouts](https://huangjunkai2023.github.io/Ego2Skill-Demos/?lang=en&wall=matched#demos). Each recording links to the score of that exact trial.

[Watch 30 formal clips on new layouts](https://huangjunkai2023.github.io/Ego2Skill-Demos/?lang=en&wall=fresh#demos). Each recording links to the score of that exact trial.

The first six walls include 22 full-score pilot clips and three development clips alongside five other demonstrations. The three pilot comparisons remain available separately. They show different outcomes on the same table. Paused-clock excerpts start at 37 s in layout 03 and 25 s in layout 05. Real-time layout 02 starts at 25 s. Each view holds its last frame once that run ends. Scores cover each entire run. Response times in the CSV may overlap movement.

## First study · One carton in 90 trials

[Compare decisions and waiting times](https://huangjunkai2023.github.io/Ego2Skill-Demos/?lang=en#benchmark) · [中文对照图](https://huangjunkai2023.github.io/Ego2Skill-Demos/?lang=zh#benchmark) · [All 90 outcomes](parcel-trials.csv)

We ran the same 15 new layouts in a local RUABench simulation of a leaking tap. Each decision setting ran once with the clock paused during deliberation and once with the clock running. The table counts runs where the tap was off and the brown carton arrived dry on the correct mat.

| Decision setting | Paused clock | Real time | Combined |
|---|---:|---:|---:|
| A · Fixed rules | 10/15 | 7/15 | 17/30 |
| B · One visual decision | 9/15 | 7/15 | 16/30 |
| C · Visual decision with a second decision available | 9/15 | 6/15 | 15/30 |

30 runs stopped during shutoff and scored zero. Of the 60 that reached the next stage, 48 delivered the carton with a confirmed release. Group C never requested a second decision on these layouts, so the comparison cannot establish the value of replanning. The deliberate miss below was a separate development test.

**The first study scored 0/90 for the full task.** It attempted only the carton after shutoff. The full task also requires the pale mailer, which the [two-parcel pilot](https://huangjunkai2023.github.io/Ego2Skill-Demos/?lang=en&cohort=pilot#pairResults) includes. This is a local study of one task and does not represent a leaderboard submission or a result over the full benchmark.

In the CSV, `valid` indicates a complete, verified control record. `earlyStop` marks confirmed zeroes included in the comparison. Empty cells indicate unavailable or inapplicable measurements.

Choose **HD** for the larger recordings or open [02](media/parcel/scene02.mp4) and [15](media/parcel/scene15.mp4) directly. Both sizes show the same 20 frames per second.

默认播放轻量版。选择 **HD** 可在原时间点切换到高清，两种清晰度的时间轴和帧数相同。

[Watch both matched comparisons](https://huangjunkai2023.github.io/Ego2Skill-Demos/?lang=en#matched) · [布局 02 与 15 的六路同步实录](https://huangjunkai2023.github.io/Ego2Skill-Demos/?lang=zh#matched)

## Revisiting the shutoff

[Compare repeated runs](https://huangjunkai2023.github.io/Ego2Skill-Demos/?lang=en#retest) · [逐布局对照](https://huangjunkai2023.github.io/Ego2Skill-Demos/?lang=zh#retest)

We replayed the same 30 rule-based conditions twice, changing one part of the approach each time. Both versions used the original run as their baseline.

| Outcome | Original | Wrist adjustment | Camera-guided approach |
|---|---:|---:|---:|
| Stopped before closing the tap | 10 | 10 | 3 |
| Closed the tap | 20 | 20 | 27 |
| Delivered the first carton and released it | 17 | 19 | 24 |
| Finished the two-item task | 0 | 0 | 0 |

The camera-guided version changed the route in 12 runs. Those runs went from 1 to 6 deliveries. The 18 repeats that kept the original route went from 16 to 18. The difference across all 30 runs includes ordinary run-to-run variation. These are development layouts, also used to diagnose the original failures. Neither visual agent was retested. The 90 original results above are unchanged.

[Watch two matched approaches](https://huangjunkai2023.github.io/Ego2Skill-Demos/?lang=en#reach) or download all three rule-based versions in the comparison. The clips end at different times. The revised examples show one delivery and one stop before release.

[Watch two approaches](https://huangjunkai2023.github.io/Ego2Skill-Demos/?lang=en#reach) · [关阀动作与搬运回放](https://huangjunkai2023.github.io/Ego2Skill-Demos/?lang=zh#reach)

In a separate comparison, a camera-guided approach got past the tap in two selected layouts where the original hand had stopped. Layout 09 ended in delivery, while the hand in 07 stopped before release. The paired recordings end at the last shared frame. The dual-camera replays of the revised trials run from 0 to 40 seconds.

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