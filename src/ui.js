import { ANIMALS } from "./animals.js";
import { CONFIG, rarityColor } from "./config.js";
import { upgradeCost } from "./zoo.js";

const esc = (text) => String(text).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

export class UI {
  constructor(root, store, zoo, actions) { this.root = root; this.store = store; this.zoo = zoo; this.actions = actions; this.view = "menu"; this.render(); }
  coins() { return `<span class="coin">✦ ${this.store.state.coins.toLocaleString()}</span>`; }
  button(label, action, cls = "") { return `<button class="${cls}" data-action="${action}">${label}</button>`; }
  render(view = this.view) {
    this.view = view;
    const templates = { menu: () => this.menu(), zoo: () => this.zooView(), codex: () => this.codex(), settings: () => this.settings(), game: () => this.gameHUD(), over: () => this.gameOver(this.result) };
    this.root.innerHTML = templates[view](); this.bind();
  }
  menu() {
    const captured = this.store.state.captured.length;
    return `<section class="panel menu-panel">
      <div class="brand-kicker">WILDBOUND ZOO · 01</div><h1>荒野驯旅</h1><p class="tagline">骑上未知，带伙伴回家。</p>
      <div class="menu-art"><span>☀</span><i>♞</i><b>⌁</b></div>
      <div class="menu-buttons">${this.button("开始荒野远行", "start", "primary")}${this.button("参观我的动物园", "zoo")}${this.button("动物图鉴", "codex")}${this.button("设置", "settings")}</div>
      <footer><span>已收集 ${captured} / ${ANIMALS.length}</span>${this.coins()}<span>最远 ${this.store.state.highDistance} m</span></footer>
    </section>`;
  }
  header(title, subtitle = "") { return `<header class="subhead"><button class="back" data-action="menu" aria-label="返回">←</button><div><small>${subtitle}</small><h2>${title}</h2></div>${this.coins()}</header>`; }
  zooView() {
    const animals = this.zoo.capturedAnimals;
    const upgrades = CONFIG.upgrades.map(upgrade => {
      const level = this.store.state.upgrades[upgrade.id]; const cost = upgradeCost(upgrade, level);
      return `<article class="upgrade"><div class="upgrade-icon">${upgrade.icon}</div><div><h3>${upgrade.name} <em>Lv.${level}</em></h3><p>${upgrade.description}</p></div><button data-action="upgrade:${upgrade.id}" ${this.store.state.coins < cost ? "disabled" : ""}>${cost} ✦</button></article>`;
    }).join("");
    const cards = animals.map(animal => `<article class="animal-card" style="--animal:${animal.color}"><span class="rarity" style="color:${rarityColor[animal.rarity]}">${animal.rarity}</span><div class="animal-icon">${animal.icon}</div><h3>${animal.name}</h3><p>${animal.biome}</p><div class="mini-bars"><i style="width:${animal.speed}%"></i><i style="width:${animal.handling}%"></i></div></article>`).join("");
    return `<section class="panel zoo-panel">${this.header("我的动物园", "安静生长的地方")}
      <div class="income"><div><small>游客收入</small><strong>${this.zoo.passiveRate.toFixed(2)} 金叶 / 秒</strong><p>每 20 秒结算一次，离开期间也会累积。</p></div>${this.button("收取收入", "collect", "primary")}</div>
      <h3 class="section-title">伙伴栖居 <span>${animals.length} 位居民</span></h3><div class="animal-grid">${cards}</div>
      <h3 class="section-title">园区建设</h3><div class="upgrades">${upgrades}</div>
    </section>`;
  }
  codex() {
    const cards = ANIMALS.map(animal => {
      const known = this.store.state.discovered.includes(animal.id); const captured = this.store.state.captured.includes(animal.id);
      return `<article class="codex-card ${!known ? "unknown" : ""}" style="--animal:${animal.color}"><span class="animal-icon">${known ? animal.icon : "?"}</span><div><span class="rarity" style="color:${known ? rarityColor[animal.rarity] : "#82918a"}">${known ? animal.rarity : "未发现"}</span><h3>${known ? animal.name : "???"}</h3><p>${captured ? animal.description : known ? "已发现，尚未驯服。" : "继续向草原深处前行。"}</p>${captured ? `<small>速度 ${animal.speed} · 操控 ${animal.handling}<br>${animal.skill}</small>` : ""}</div></article>`;
    }).join("");
    return `<section class="panel codex-panel">${this.header("动物图鉴", "远行者档案")}<p class="lead">发现它们，跃上它们，把每一段野性带回园中。</p><div class="codex-grid">${cards}</div></section>`;
  }
  settings() { const shake = this.store.state.settings.shake; return `<section class="panel settings-panel">${this.header("设置", "旅途偏好")}<article class="setting"><div><h3>镜头震动</h3><p>动物狂暴时的轻微晃动。</p></div><button data-action="shake" class="toggle ${shake ? "on" : ""}" aria-label="切换镜头震动"><i></i></button></article><article class="control-guide"><h3>操作指南</h3><p><kbd>A</kbd> <kbd>←</kbd> 左移　 <kbd>D</kbd> <kbd>→</kbd> 右移</p><p><kbd>Space</kbd> 跳跃　 <kbd>E</kbd> 跃迁骑乘　 <kbd>Esc</kbd> 暂停</p></article></section>`; }
  gameHUD() { return `<div class="hud"><div class="hud-top"><div class="stat"><small>距离</small><strong id="distance">0 m</strong></div><div class="run-coin" id="run-coins">✦ 0</div><button class="pause" data-action="pause">Ⅱ</button></div><div class="animal-status"><div><small>当前坐骑</small><strong id="animal-name">曙原马</strong></div><div class="meter-wrap"><label>驯服 <span id="tame-label">0%</span></label><div class="meter tame"><i id="tame-meter"></i></div><label class="rage-label">狂暴 <span id="rage-label">平静</span></label><div class="meter rage"><i id="rage-meter"></i></div></div></div><div id="game-note" class="game-note"></div><div class="controls-hint">← → 移动　Space 跳跃　E 跃迁</div><div class="touch-controls"><button data-action="touch-left">←</button><button data-action="touch-jump">↑</button><button data-action="touch-right">→</button><button data-action="touch-switch">E</button></div></div>`; }
  gameOver(result) { return `<section class="panel result-panel"><div class="result-sun">☀</div><small>本次旅途结束</small><h2>撞上了${esc(result.cause)}</h2><p>你和${esc(result.animal.name)}跑过了一段漂亮的路。</p><div class="result-stats"><div><strong>${result.distance}</strong><span>米</span></div><div><strong>+${result.coins}</strong><span>金叶</span></div></div>${result.captured ? `<div class="capture-stamp">✦ 本局已驯服伙伴</div>` : ""}<div class="menu-buttons">${this.button("再次出发", "start", "primary")}${this.button("带伙伴回动物园", "zoo")}</div></section>`; }
  updateHUD(game) {
    const $ = (id) => document.getElementById(id); if (!$("distance")) return;
    $("distance").textContent = `${Math.floor(game.distance)} m`; $("run-coins").textContent = `✦ ${game.runCoins}`; $("animal-name").textContent = game.player.animal.name;
    const tame = Math.min(100, game.player.rideTime / CONFIG.captureSeconds * 100); const rage = Math.min(100, game.player.rideTime / game.player.animal.rage * 100);
    $("tame-label").textContent = game.lastCapture === game.player.animal.id ? "已驯服" : `${Math.floor(tame)}%`; $("tame-meter").style.width = `${tame}%`;
    $("rage-label").textContent = game.player.rage ? "狂暴！" : `${Math.floor(rage)}%`; $("rage-meter").style.width = `${rage}%`;
    $("game-note").textContent = game.messageTimer > 0 ? game.message : "";
  }
  bind() { this.root.querySelectorAll("[data-action]").forEach(button => button.addEventListener("click", () => this.actions[button.dataset.action]?.())); }
}
