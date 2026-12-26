const trials = [
  ["Carton", "Valve closed", 15, 15, 15, "纸箱交付", "关阀成功"],
  ["Carton", "Valve and dry carton", 0, 15, 15, "纸箱交付", "关阀并交付干燥纸箱"],
  ["Carton", "Full task", 0, 0, 15, "纸箱交付", "完整任务"],
  [
    "Placement",
    "Lifted",
    48,
    92,
    96,
    "放稳",
    "成功抬起"
  ],
  [
    "Placement",
    "Held for 50 seconds",
    27,
    82,
    96,
    "放稳",
    "保持 50 秒"
  ],
  [
    "Placement",
    "Carried",
    27,
    82,
    96,
    "放稳",
    "完成搬运"
  ],
  [
    "Placement",
    "Placed and released",
    26,
    80,
    96,
    "放稳",
    "放稳并释放"
  ],
  [
    "Placed by object",
    "Lid",
    1,
    26,
    32,
    "按物体放稳",
    "锅盖"
  ],
  [
    "Placed by object",
    "Marker",
    0,
    23,
    32,
    "按物体放稳",
    "记号笔"
  ],
  [
    "Placed by object",
    "Peg board",
    25,
    31,
    32,
    "按物体放稳",
    "九孔板"
  ],
  [
    "Recovery",
    "Moved object · completed",
    0,
    40,
    40,
    "恢复",
    "物体移位 · 完成"
  ],
  [
    "Recovery",
    "Unchanged · completed",
    20,
    20,
    20,
    "恢复",
    "无扰动 · 完成"
  ],
  [
    "Recovery",
    "Blocked target · stopped",
    0,
    20,
    20,
    "恢复",
    "目标被占 · 正确停止"
  ],
  [
    "Agent",
    "First response",
    9,
    20,
    20,
    "智能体",
    "首次回答"
  ],
  [
    "Agent",
    "Up to two responses",
    19,
    20,
    20,
    "智能体",
    "最多两次回答"
  ],
  [
    "Load",
    "Above 34 N",
    8,
    2,
    48,
    "载荷",
    "超过 34 N"
  ],
  [
    "Load",
    "Placed and released",
    16,
    16,
    48,
    "载荷",
    "放稳并释放"
  ],
  [
    "Disturbance",
    "Lifted",
    66,
    66,
    72,
    "抗扰",
    "成功抬起"
  ],
  [
    "Disturbance",
    "Held for 50 seconds",
    59,
    53,
    72,
    "抗扰",
    "保持 50 秒"
  ],
  [
    "Disturbance",
    "Placed and released",
    58,
    53,
    72,
    "抗扰",
    "放稳并释放"
  ],
  [
    "RUABench",
    "Valve closed",
    2,
    15,
    15,
    "RUABench",
    "关阀成功"
  ],
  [
    "RUABench",
    "Valve closed on new seeds",
    0,
    9,
    9,
    "RUABench",
    "其中新种子关阀成功"
  ],
  [
    "RUABench",
    "Full task",
    0,
    0,
    15,
    "RUABench",
    "完整任务"
  ]
];
