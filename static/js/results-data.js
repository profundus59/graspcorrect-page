// Numbers transcribed from arXiv:2503.15035v1 (Figure 1, Tables 1-3).
// Values are task success rates in percent; null = GraspCorrect inactive (no grasp in task).
window.GC_RESULTS = {
  prelim: {
    // Figure 1 (right): original policy vs. replaying a stable grasp up to the grasp point.
    tasks: ["stack blocks", "sort shape", "insert peg", "stack cups", "place cups"],
    original: [68.3, 44.0, 65.6, 47.2, 24.0],
    guided: [88.0, 52.0, 92.0, 68.0, 28.0],
  },

  rlbench: {
    tasks: [
      "stack blocks", "sort shape", "insert peg", "stack cups", "place cups",
      "sweep to dustpan", "turn tap", "put in drawer", "close jar",
      "screw bulb", "place wine", "meat off grill", "put in cupboard",
      "open drawer", "drag stick", "put in safe", "push buttons", "slide block",
    ],
    challenging: 5, // first five tasks: SOTA success below 80%
    models: {
      "PerAct": {
        base: [[29.3, 6.1], [17.3, 2.3], [5.3, 2.3], [0.0, 0.0], [1.3, 2.3], [42.7, 8.3], [82.7, 4.6], [53.3, 2.3], [50.7, 2.3],
               [25.3, 2.3], [48.0, 6.9], [70.7, 2.3], [33.3, 8.3], [50.7, 2.3], [89.3, 6.1], [80.0, 6.9], [94.7, 2.3], [80.0, 13.9]],
        ours: [[33.3, 6.1], [21.3, 2.3], [8.0, 6.9], [0.0, 0.0], [1.3, 2.3], [42.7, 8.3], [84.0, 4.0], [64.0, 6.9], [74.7, 2.3],
               [25.3, 2.3], [49.3, 6.1], [80.0, 0.0], [36.0, 8.0], [96.0, 0.0], [90.7, 6.1], [80.0, 6.9], null, null],
      },
      "Act3D": {
        base: [[4.0, 4.0], [36.0, 4.0], [16.0, 0.0], [6.7, 2.3], [9.3, 6.1], [88.0, 10.6], [90.7, 6.1], [93.3, 4.6], [96.0, 0.0],
               [33.3, 8.3], [60.0, 8.0], [97.3, 2.3], [66.7, 4.6], [85.3, 6.1], [66.7, 2.3], [98.7, 2.3], [93.3, 2.3], [93.3, 4.6]],
        ours: [[6.7, 2.3], [37.3, 6.1], [24.0, 4.0], [6.7, 2.3], [9.3, 6.1], [88.0, 10.6], [94.7, 4.6], [96.0, 2.3], [98.7, 2.3],
               [45.3, 2.3], [60.0, 8.0], [97.3, 2.3], [69.3, 2.3], [93.3, 8.3], [68.0, 0.0], [98.7, 2.3], null, null],
      },
      "3D Diffuser Actor": {
        base: [[66.7, 4.5], [46.0, 4.0], [65.3, 2.3], [40.0, 4.0], [21.3, 6.1], [89.3, 1.5], [97.3, 2.3], [90.7, 2.3], [98.7, 2.3],
               [69.3, 2.3], [88.0, 8.0], [90.7, 6.1], [78.7, 2.3], [90.7, 4.6], [98.7, 2.3], [97.3, 2.3], [97.3, 2.3], [98.7, 2.3]],
        ours: [[76.0, 4.0], [60.0, 4.0], [82.7, 2.0], [65.3, 6.1], [45.3, 16.2], [89.3, 1.5], [98.7, 2.3], [94.0, 2.8], [100.0, 0.0],
               [86.7, 2.3], [93.3, 2.3], [97.3, 4.6], [90.7, 2.3], [98.7, 2.3], [98.7, 2.3], [97.3, 2.3], null, null],
      },
      "RVT-2": {
        base: [[78.7, 4.6], [34.7, 9.2], [48.0, 4.0], [73.3, 8.3], [44.0, 4.0], [100.0, 0.0], [98.7, 2.3], [97.3, 2.3], [100.0, 0.0],
               [92.0, 0.0], [89.3, 4.6], [97.3, 2.3], [68.0, 4.0], [72.0, 6.9], [100.0, 0.0], [97.3, 4.6], [100.0, 0.0], [93.3, 4.6]],
        ours: [[82.7, 4.6], [49.3, 6.1], [54.7, 4.6], [82.7, 2.3], [61.3, 6.1], [100.0, 0.0], [98.7, 2.3], [100.0, 0.0], [100.0, 0.0],
               [92.0, 0.0], [94.7, 2.3], [98.7, 2.3], [72.0, 0.0], [88.0, 4.0], [100.0, 0.0], [97.3, 4.6], null, null],
      },
    },
    defaultModel: "3D Diffuser Actor",
  },

  calvin: {
    // Table 2: success rate for 1..5 consecutive tasks, and average length (mean, std).
    "SuSIE":             { base: [0.90, 0.72, 0.48, 0.35, 0.25], baseLen: [2.7, 1.7], ours: [0.96, 0.86, 0.72, 0.56, 0.41], oursLen: [3.5, 1.6] },
    "3D Diffuser Actor": { base: [0.93, 0.79, 0.65, 0.55, 0.43], baseLen: [3.4, 1.8], ours: [0.97, 0.87, 0.77, 0.69, 0.54], oursLen: [3.9, 1.5] },
    "GR-MG":             { base: [0.99, 0.94, 0.85, 0.78, 0.67], baseLen: [4.2, 1.3], ours: [0.99, 0.95, 0.87, 0.82, 0.74], oursLen: [4.4, 1.3] },
    "MoDE":              { base: [1.00, 0.94, 0.88, 0.81, 0.72], baseLen: [4.4, 1.2], ours: [1.00, 0.96, 0.89, 0.84, 0.77], oursLen: [4.5, 1.1] },
  },

  ablation: {
    // Table 3 (five most challenging RLBench tasks).
    rows: [
      { label: "Neither", detail: "no grasp-guided prompt, no object-aware sampling", value: 30.6 },
      { label: "+ Grasp-guided prompting", detail: "grasp-guided prompt only", value: 42.5 },
      { label: "+ Object-aware sampling", detail: "both components (GraspCorrect)", value: 73.8 },
    ],
  },
};
