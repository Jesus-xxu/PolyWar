import * as T from "three";
import * as C from "cannon-es";

const $ = (selector) => document.querySelector(selector);
const canvas = $("canvas");
const renderer = new T.WebGLRenderer({ canvas, antialias: true });
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFSoftShadowMap;
const scene = new T.Scene();
scene.background = new T.Color(0xb9dbe6);
scene.fog = new T.FogExp2(0xc3dae1, 0.023);
const camera = new T.PerspectiveCamera(36, 1, 0.04, 180);
scene.add(new T.HemisphereLight(0xe3f5ff, 0xc7af96, 1.65));
const sun = new T.DirectionalLight(0xffe4ba, 3);
sun.position.set(8, 12, 5);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, {
  left: -16,
  right: 16,
  top: 16,
  bottom: -16,
});
sun.shadow.normalBias = 0.012;
scene.add(sun);

const world = new C.World({ gravity: new C.Vec3(0, -9.81, 0) });
const floor = new C.Body({ shape: new C.Plane() });
floor.quaternion.setFromEuler(-Math.PI / 2, 0, 0);
world.addBody(floor);
const body = new C.Body({
  mass: 75,
  shape: new C.Sphere(0.4),
  fixedRotation: true,
});
world.addBody(body);

const cube = new T.BoxGeometry();
const cone = new T.ConeGeometry(0.5, 1, 7);
const materials = new Map();
function mesh(parent, color, x, y, z, w, h, d, geometry = cube) {
  if (!materials.has(color))
    materials.set(
      color,
      new T.MeshStandardMaterial({ color, flatShading: true }),
    );
  const part = new T.Mesh(geometry, materials.get(color));
  part.position.set(x, y, z);
  part.scale.set(w, h, d);
  part.castShadow = part.receiveShadow = true;
  parent.add(part);
  return part;
}
const box = (...args) => mesh(scene, ...args);
box(0x878766, 0, -0.1, 0, 220, 0.2, 220).castShadow = false;
box(0x827e70, 0, 0.002, 0, 6, 0.004, 85);
for (let z = -40; z < 40; z += 4) box(0xe4cd8b, 0, 0.01, z, 0.13, 0.01, 2);
for (let i = 0; i < 40; i++) {
  const a = i * 2.4;
  mesh(
    scene,
    0x687a88,
    60 * Math.cos(a),
    0,
    60 * Math.sin(a),
    42,
    24 + Math.random() * 35,
    36,
    cone,
  );
}
for (let i = 0; i < 135; i++) {
  const a = i * 2.4,
    r = 16 + Math.random() * 29;
  const x = r * Math.cos(a),
    z = r * Math.sin(a),
    h = 3 + Math.random() * 7;
  box(0x493d30, x, h * 0.2, z, 0.35, h * 0.4, 0.35);
  for (let j = 0; j < 3; j++)
    mesh(
      scene,
      [0x244942, 0x32564b, 0x426451][j],
      x,
      h * (0.42 + j * 0.18),
      z,
      h * (0.53 - j * 0.08),
      h * 0.55,
      h * (0.53 - j * 0.08),
      cone,
    );
}
// Puesto de vigilancia al borde del área transitable
for (const x of [6, 9])
  for (const z of [-12, -9]) box(0x433f36, x, 2, z, 0.24, 4, 0.24);
box(0x85795b, 7.5, 4, -10.5, 3.8, 1, 3.8);
box(0x243844, 7.5, 5, -10.5, 3.6, 1, 3.6);
box(0x474e45, 7.5, 5.6, -10.5, 4.4, 0.24, 4.4);
box(0x353c37, 8, 7, -10, 0.08, 3, 0.08);
box(0xef6832, 8.65, 8, -10, 1.3, 0.65, 0.06);
for (let i = 0; i < 10; i++) {
  const x = i % 2 ? -8 : 8,
    z = i * 1.8 - 5;
  box(0x636348, x, 0.8, z, 2, 1.6, 1.7);
  for (const offset of [-0.6, 0.6])
    box(0x353e36, x, 0.8, z + offset, 2.04, 1.64, 0.1);
}

// Modelo de presentación por piezas, con equipo intercambiable
const soldier = new T.Group();
scene.add(soldier);
const dark = 0x20282a,
  green = 0x586044,
  sand = 0xa59168;
const piece = (...args) => mesh(soldier, ...args);
for (const s of [-1, 1]) {
  piece(green, s * 0.2, 0.56, 0, 0.32, 0.94, 0.36).rotation.z = s * 0.09;
  piece(dark, s * 0.21, 0.53, 0.18, 0.26, 0.25, 0.1);
  piece(dark, s * 0.24, 0.12, 0.04, 0.35, 0.24, 0.5);
  piece(sand, s * 0.36, 0.82, 0, 0.11, 0.25, 0.32);
  piece(green, s * 0.45, 1.33, 0, 0.27, 0.52, 0.37).rotation.z = s * 0.18;
  piece(sand, s * 0.43, 1.13, 0.22, 0.24, 0.24, 0.55).rotation.x = 0.27;
  piece(dark, s * 0.39, 1.08, 0.48, 0.24, 0.23, 0.23);
  piece(dark, s * 0.29, 1.82, 0, 0.12, 0.26, 0.22);
}
piece(green, 0, 1.29, 0, 0.76, 0.69, 0.49);
piece(sand, 0, 1.34, 0.25, 0.65, 0.54, 0.15);
piece(dark, 0, 0.98, 0, 0.8, 0.12, 0.56);
for (let i = -1; i <= 1; i++)
  piece(0x6c704e, i * 0.21, 1.23, 0.35, 0.18, 0.3, 0.1);
piece(dark, 0, 1.79, 0, 0.48, 0.46, 0.44);
piece(0x101a21, 0, 1.86, 0.24, 0.56, 0.19, 0.13);
piece(0xcd7835, 0, 1.87, 0.31, 0.48, 0.115, 0.02);
piece(0xffcf75, 0.1, 1.91, 0.324, 0.23, 0.02, 0.01);
piece(green, 0, 2, 0, 0.62, 0.19, 0.61);
piece(green, 0, 2.11, 0, 0.51, 0.09, 0.51);
piece(dark, 0, 2.03, 0.32, 0.17, 0.16, 0.06);
const badge = piece(0xd3fc53, 0.46, 1.45, 0.195, 0.19, 0.08, 0.02);
const rifle = new T.Group();
soldier.add(rifle);
rifle.position.set(0, 1.1, 0.58);
rifle.rotation.z = 0.14;
const gun = (...args) => mesh(rifle, ...args);
gun(dark, 0, 0, 0, 1.22, 0.17, 0.17);
gun(0x101618, -0.77, 0, 0, 0.46, 0.08, 0.08);
gun(dark, -1, 0, 0, 0.16, 0.115, 0.115);
gun(0x404741, 0.65, 0, 0, 0.32, 0.22, 0.19);
gun(dark, 0.06, -0.19, 0, 0.17, 0.29, 0.13).rotation.z = -0.16;
for (let i = 0; i < 7; i++)
  gun(0x49504b, -0.55 + i * 0.06, 0, 0, 0.03, 0.19, 0.18);
const scope = gun(dark, 0, 0.15, 0, 0.19, 0.14, 0.13);

const roles = [
  [
    "Asalto",
    "M4A1",
    30,
    1,
    0xd3fc53,
    "M2 11L12 3 22 11V16L12 8 2 16ZM2 19L12 11 22 19V23L12 16 2 23Z",
  ],
  ["Médico", "MP5", 30, 0.78, 0xff5544, "M8 2H16V8H22V16H16V22H8V16H2V8H8Z"],
  [
    "Ingeniero",
    "SCAR-L",
    30,
    1.08,
    0xffb137,
    "M21 4L16 9 13 6 18 1Q8 0 9 10L1 18 6 23 14 15Q24 16 21 4Z",
  ],
  ["Francotirador", "M24", 5, 1.34, 0x95dcff, "M11 0H13V24H11ZM0 11H24V13H0Z"],
];
let audio;
function beep(hz) {
  if (!window.AudioContext) return;
  audio ??= new AudioContext();
  const tone = audio.createOscillator(),
    gain = audio.createGain();
  tone.frequency.value = hz;
  gain.gain.setValueAtTime(0.06, audio.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.13);
  tone.connect(gain).connect(audio.destination);
  tone.start();
  tone.stop(audio.currentTime + 0.14);
}
function select(index) {
  const [name, weapon, ammo, length, color] = roles[index];
  buttons.forEach((button, i) =>
    button.setAttribute("aria-pressed", i === index),
  );
  if (!materials.has(color))
    materials.set(color, new T.MeshStandardMaterial({ color }));
  badge.material = materials.get(color);
  rifle.scale.x = length;
  scope.scale.x = index === 3 ? 0.45 : 0.19;
  $("#kit").textContent =
    name + " · " + weapon + "   " + ammo + " / " + ammo * 4;
}
const buttons = roles.map(([name, weapon, , , , path], i) => {
  const button = document.createElement("button");
  button.innerHTML =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' +
    path +
    '"/></svg><b>' +
    name +
    "<em>" +
    weapon +
    "</em></b><i>0" +
    (i + 1) +
    "</i>";
  button.onclick = () => {
    select(i);
    beep(530 + i * 75);
  };
  $("#roles").append(button);
  return button;
});
select(0);

const keys = new Set();
let playing = false,
  yaw = 0,
  pitch = 0;
function resize() {
  camera.aspect = innerWidth / innerHeight;
  camera.fov = playing ? 74 : 36;
  camera.updateProjectionMatrix();
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  renderer.setSize(innerWidth, innerHeight);
}
addEventListener("resize", resize);
function mode(active) {
  keys.clear();
  playing = active;
  $("main").hidden = active;
  $("aside").hidden = soldier.visible = !active;
  yaw = pitch = 0;
  body.position.set(0, 0.41, 3);
  body.velocity.setZero();
  if (!active && document.pointerLockElement) document.exitPointerLock();
  resize();
}
const deploy = $("#deploy");
deploy.disabled = false;
deploy.textContent = "DESPLEGAR     →";
function capture() {
  canvas.requestPointerLock?.()?.catch(() => {});
}
deploy.onclick = () => {
  mode(true);
  capture();
  beep(880);
};
canvas.onclick = capture;
document.addEventListener("pointerlockchange", () => {
  if (!document.pointerLockElement && playing) mode(false);
});
addEventListener("keydown", (e) => {
  if (e.code === "Escape") mode(false);
  else if (playing) keys.add(e.code);
  else if (!e.repeat && /^[1-4]$/.test(e.key))
    buttons[Number(e.key) - 1].click();
});
addEventListener("keyup", (e) => keys.delete(e.code));
addEventListener("blur", () => keys.clear());
addEventListener("mousemove", (e) => {
  if (playing && (document.pointerLockElement === canvas || e.buttons === 1)) {
    yaw -= e.movementX * 0.002;
    pitch -= e.movementY * 0.002;
  }
});
const axis = (a, b) => Number(keys.has(a)) - Number(keys.has(b));
const direction = new T.Vector3();
function update(dt) {
  yaw += axis("ArrowLeft", "ArrowRight") * dt * 2;
  pitch = T.MathUtils.clamp(
    pitch + axis("ArrowUp", "ArrowDown") * dt * 2,
    -1.45,
    1.45,
  );
  const move = direction.set(axis("KeyD", "KeyA"), 0, axis("KeyS", "KeyW"));
  move.normalize().applyAxisAngle(camera.up, yaw).multiplyScalar(5);
  body.velocity.x = move.x;
  body.velocity.z = move.z;
  world.step(1 / 60, dt, 5);
  const pos = body.position;
  pos.x = T.MathUtils.clamp(pos.x, -6.5, 6.5);
  pos.z = T.MathUtils.clamp(pos.z, -8, 10);
  camera.position.set(pos.x, pos.y + 1.28, pos.z);
  camera.rotation.set(pitch, yaw, 0, "YXZ");
  const bearing = ((Math.round((-yaw * 180) / Math.PI) % 360) + 360) % 360;
  $("#heading").textContent =
    ["N", "NE", "E", "SE", "S", "SO", "O", "NO"][Math.round(bearing / 45) % 8] +
    " " +
    String(bearing).padStart(3, "0") +
    "°";
}
mode(false);
const clock = new T.Clock();
renderer.setAnimationLoop((time) => {
  const dt = Math.min(clock.getDelta(), 0.08);
  if (playing) update(dt);
  else {
    camera.position.set(0, 1.44, 4.4);
    camera.lookAt(0, 1.09, 0);
    soldier.position.x = Math.min(1.22, camera.aspect * 0.59);
    soldier.rotation.y = -0.37 + 0.07 * Math.sin(time * 0.001);
  }
  renderer.render(scene, camera);
});
