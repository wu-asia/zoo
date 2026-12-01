export const CONFIG = Object.freeze({
  width: 1280,
  height: 720,
  lanes: [-310, -155, 0, 155, 310],
  playerY: 520,
  captureSeconds: 8,
  saveKey: "wildbound-zoo-save-v1",
  colors: {
    ink: "#17302c", cream: "#fff8e7", mint: "#b9d99c", gold: "#f7c84b",
    coral: "#eb705e", sky: "#8ed5d0", grass: "#5aa968", darkGrass: "#34744d"
  },
  upgrades: [
    { id: "habitat", name: "栖息地", icon: "⌂", description: "每只动物的游客价值 +20%", baseCost: 100 },
    { id: "park", name: "园区等级", icon: "✦", description: "解锁更稀有的荒野来客", baseCost: 250 },
    { id: "income", name: "游客中心", icon: "◉", description: "离线与即时收益 +35%", baseCost: 180 }
  ]
});

export const rarityColor = { 常见: "#75b96f", 少见: "#5baee2", 稀有: "#aa76de", 传说: "#f3a739" };
