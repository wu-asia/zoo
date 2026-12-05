export const OBSTACLES = [
  { type: "rock", name: "棱岩", color: "#6e7971", width: 72, height: 45, deadly: true },
  { type: "crate", name: "补给箱", color: "#b87b45", width: 72, height: 52, deadly: true },
  { type: "log", name: "倒木", color: "#734a31", width: 112, height: 35, deadly: true },
  { type: "tree", name: "风树", color: "#3e7950", width: 100, height: 85, deadly: true },
  { type: "mud", name: "泥潭", color: "#75533d", width: 130, height: 46, deadly: false },
  { type: "river", name: "浅河", color: "#4d9fc7", width: 190, height: 44, deadly: true }
];

export const makeObstacle = (lane, y, difficulty) => {
  const pool = difficulty < 2 ? OBSTACLES.slice(0, 5) : OBSTACLES;
  const kind = pool[Math.floor(Math.random() * pool.length)];
  return { ...kind, x: lane + (Math.random() - .5) * 35, y, hit: false };
};
