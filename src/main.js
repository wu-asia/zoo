import { RunGame } from "./game.js";
import { Renderer } from "./renderer.js";
import { SaveStore } from "./storage.js";
import { UI } from "./ui.js";
import { Zoo } from "./zoo.js";

const canvas = document.getElementById("game-canvas");
const store = new SaveStore();
const zoo = new Zoo(store);
const renderer = new Renderer(canvas);
let game; let ui; let lastTime = performance.now(); let paused = false;
const keys = { left: false, right: false };

const showGame = () => { paused = false; game.start(); ui.render("game"); };
const actions = {
  start: showGame,
  menu: () => { game?.running && (game.running = false); ui.render("menu"); },
  zoo: () => { game?.running && (game.running = false); zoo.collect(); ui.render("zoo"); },
  codex: () => ui.render("codex"),
  settings: () => ui.render("settings"),
  collect: () => { const gain = zoo.collect(); ui.render("zoo"); setTimeout(() => gain && window.alert(`收到 ${gain} 金叶游客收入！`), 0); },
  shake: () => { store.state.settings.shake = !store.state.settings.shake; store.commit(); ui.render("settings"); },
  pause: () => togglePause(),
  "touch-left": () => { game?.player && (game.player.targetX -= 130); },
  "touch-right": () => { game?.player && (game.player.targetX += 130); },
  "touch-jump": () => game?.jump(),
  "touch-switch": () => game?.switchAnimal()
};

for (const item of ["habitat", "park", "income"]) actions[`upgrade:${item}`] = () => { if (zoo.buy(item)) ui.render("zoo"); };

game = new RunGame(store, {
  onSwitch: () => {},
  onCapture: () => {},
  onGameOver: result => { paused = false; ui.result = result; ui.render("over"); }
});
ui = new UI(document.getElementById("ui-layer"), store, zoo, actions);

function togglePause() {
  if (!game.running) return; paused = !paused;
  const note = document.getElementById("game-note"); if (note) note.textContent = paused ? "已暂停 · 按 Esc 继续" : "";
}

window.addEventListener("keydown", event => {
  if (["ArrowLeft", "ArrowRight", "Space"].includes(event.code)) event.preventDefault();
  if (event.code === "ArrowLeft" || event.code === "KeyA") keys.left = true;
  if (event.code === "ArrowRight" || event.code === "KeyD") keys.right = true;
  if (!event.repeat && event.code === "Space" && game.running && !paused) game.jump();
  if (!event.repeat && event.code === "KeyE" && game.running && !paused) game.switchAnimal();
  if (!event.repeat && event.code === "Escape" && game.running) togglePause();
});
window.addEventListener("keyup", event => { if (event.code === "ArrowLeft" || event.code === "KeyA") keys.left = false; if (event.code === "ArrowRight" || event.code === "KeyD") keys.right = false; });

function loop(now) {
  const dt = Math.min(.05, (now - lastTime) / 1000); lastTime = now;
  if (game.running && !paused) { game.setInput(keys); game.update(dt); renderer.draw(game, dt); ui.updateHUD(game); }
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
