import { ANIMALS, animalById } from "./animals.js";
import { CONFIG } from "./config.js";
import { Player } from "./player.js";
import { makeObstacle } from "./obstacle.js";

export class RunGame {
  constructor(store, callbacks) { this.store = store; this.callbacks = callbacks; this.input = {}; this.running = false; }
  start() {
    this.player = new Player(animalById("dawn-mare"));
    this.objects = []; this.distance = 0; this.runCoins = 0; this.spawnTimer = .5; this.animalTimer = .4;
    this.slowMo = 0; this.message = "跟随风的方向，寻找新的伙伴"; this.messageTimer = 3; this.running = true;
    this.lastCapture = null; this.cameraShake = 0;
  }
  setInput(input) { this.input = input; }
  update(dt) {
    if (!this.running) return;
    const scale = this.slowMo > 0 ? .38 : 1;
    this.slowMo = Math.max(0, this.slowMo - dt);
    this.messageTimer = Math.max(0, this.messageTimer - dt);
    const difficulty = Math.min(4, Math.floor(this.distance / 700));
    const baseSpeed = this.player.animal.speed + difficulty * 4 + (this.player.rage ? 17 : 0);
    const speed = baseSpeed * scale;
    this.player.update(dt * scale, this.input);
    this.distance += speed * dt * .55;
    this.cameraShake = this.player.rage && this.store.state.settings.shake ? 2.5 : 0;
    this.spawnTimer -= dt * (1 + difficulty * .13);
    this.animalTimer -= dt;
    if (this.spawnTimer <= 0) { this.spawnObstacle(difficulty); this.spawnTimer = Math.max(.65, 1.55 - difficulty * .12) + Math.random() * .45; }
    if (this.animalTimer <= 0) { this.spawnAnimal(difficulty); this.animalTimer = 2.1 + Math.random() * 1.8; }
    for (const object of this.objects) object.y += speed * dt * 2.1;
    this.objects = this.objects.filter(object => object.y < CONFIG.height + 120 && !object.remove);
    this.checkCollisions(); this.checkTaming();
  }
  spawnObstacle(difficulty) { this.objects.push({ category: "obstacle", ...makeObstacle(CONFIG.lanes[Math.floor(Math.random() * CONFIG.lanes.length)], -90, difficulty) }); }
  spawnAnimal(difficulty) {
    const park = this.store.state.upgrades.park;
    const possible = ANIMALS.filter(a => a.unlock <= Math.max(0, Math.min(3, park + (difficulty > 2 ? 1 : 0))));
    const animal = possible[Math.floor(Math.random() * possible.length)];
    this.store.discover(animal.id);
    this.objects.push({ category: "animal", animal, x: CONFIG.lanes[Math.floor(Math.random() * CONFIG.lanes.length)], y: -80, wobble: Math.random() * 8 });
  }
  jump() { this.player.startJump(); }
  switchAnimal() {
    const target = this.objects.find(o => o.category === "animal" && Math.abs(o.y - CONFIG.playerY) < 90 && Math.abs(o.x - this.player.x) < 115);
    if (!target) return this.note("附近没有可以跃上的动物");
    const previous = this.player.animal.name;
    this.player.reset(target.animal); target.remove = true; this.slowMo = .46;
    this.note(`跃迁成功！${previous} → ${target.animal.name}`, 2); this.callbacks.onSwitch?.(target.animal);
  }
  checkTaming() {
    if (this.player.rideTime < CONFIG.captureSeconds || this.lastCapture === this.player.animal.id) return;
    this.lastCapture = this.player.animal.id;
    const fresh = this.store.capture(this.player.animal.id);
    const reward = fresh ? this.player.animal.reward : Math.floor(this.player.animal.reward * .35);
    this.runCoins += reward; this.note(fresh ? `驯服成功！+${reward} 金叶` : `默契提升！+${reward} 金叶`, 3.2);
    this.callbacks.onCapture?.(this.player.animal, fresh, reward);
  }
  checkCollisions() {
    for (const object of this.objects) {
      if (object.category !== "obstacle" || object.hit || Math.abs(object.y - CONFIG.playerY) > 38 || Math.abs(object.x - this.player.x) > (object.width / 2 + 38)) continue;
      object.hit = true;
      if (object.type === "mud") { this.note("陷进泥潭，速度暂缓", 1.5); this.distance = Math.max(0, this.distance - 20); object.remove = true; continue; }
      if (this.player.airborne && ["rock", "log", "river"].includes(object.type)) { object.remove = true; continue; }
      const ability = this.player.animal.ability;
      const cleared = (object.type === "crate" && ability === "crate") || (object.type === "tree" && ability === "tree") || (object.type === "log" && ability === "log") || (object.type === "rock" && ability === "rockJump");
      if (cleared) { this.note(`${this.player.animal.skill}！障碍已清除`, 1.8); object.remove = true; continue; }
      if (this.player.shield) { this.player.shield--; this.note("铁甲护住了你！", 1.8); object.remove = true; continue; }
      this.finish(object.name);
    }
  }
  finish(cause) {
    if (!this.running) return;
    this.running = false;
    const distanceCoins = Math.floor(this.distance / 28);
    const total = this.runCoins + distanceCoins;
    this.store.addCoins(total);
    this.store.state.highDistance = Math.max(this.store.state.highDistance, Math.floor(this.distance)); this.store.commit();
    this.callbacks.onGameOver?.({ distance: Math.floor(this.distance), coins: total, cause, animal: this.player.animal, captured: this.lastCapture });
  }
  note(text, duration = 1.4) { this.message = text; this.messageTimer = duration; }
}
