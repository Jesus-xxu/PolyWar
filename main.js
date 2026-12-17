import { jugador } from "./jugador.js";
import { arsenal, crearArma } from "./armas.js";
import * as T from "three";
import * as C from "cannon-es";

const $ = (selector) => document.querySelector(selector);
const canvas = $("canvas");
const renderer = new T.WebGLRenderer({ canvas, antialias: false });
renderer.shadowMap.enabled = false;

const scene = new T.Scene();
scene.background = new T.Color(0xb9dbe6);
scene.fog = new T.FogExp2(0xc3dae1, 0.023);
const camera = new T.PerspectiveCamera(36, 1, 0.04, 250);
scene.add(new T.HemisphereLight(0xe3f5ff, 0xc7af96, 1.65));
const sun = new T.DirectionalLight(0xffe4ba, 3);
sun.position.set(8, 12, 5);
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

// Agrupar las piezas fijas del terreno por geometría y material.
const lotes = new Map();
for (const obj of scene.children.filter((o) => o.isMesh)) {
  const clave = obj.geometry.uuid + obj.material.uuid;
  if (!lotes.has(clave)) lotes.set(clave, []);
  lotes.get(clave).push(obj);
}
for (const grupo of lotes.values()) {
  if (grupo.length < 3) continue;
  const lote = new T.InstancedMesh(
    grupo[0].geometry,
    grupo[0].material,
    grupo.length,
  );
  grupo.forEach((obj, i) => {
    obj.updateMatrix();
    lote.setMatrixAt(i, obj.matrix);
    scene.remove(obj);
  });
  lote.castShadow = lote.receiveShadow = true;
  scene.add(lote);
}
const blancos = [];
for (const x of [-4, 0, 4]) {
  const z = x === 0 ? -14 : -11;
  box(0x433c32, x, 0.68, z, 0.09, 1.36, 0.09);
  const placa = box(0xf2e4c4, x, 1.65, z, 1.05, 1.32, 0.1);
  placa.material = placa.material.clone();
  blancos.push(placa);
  box(0xca4722, x, 1.65, z + 0.06, 0.51, 0.51, 0.03);
  box(0x292c2b, x, 1.65, z + 0.08, 0.25, 0.25, 0.03);
}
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

for (const s of [-1, 1]) {
  piece(0x393e30, s * 0.265, 1.505, 0.331, 0.097, 0.246, 0.038);
  piece(0x867558, s * 0.265, 1.455, 0.355, 0.114, 0.048, 0.024);
  piece(dark, s * 0.236, 0.705, 0.015, 0.32, 0.064, 0.39);
  piece(0x75714e, s * 0.405, 1.405, 0.165, 0.137, 0.105, 0.042);
  for (let i = 0; i < 5; i++) {
    piece(
      0x464831,
      s * (0.155 + 0.047 * (i % 3)),
      0.31 + i * 0.101,
      0.183,
      0.096,
      0.051,
      0.012,
    );
    piece(0x403e31, s * 0.203, 1.17 + i * 0.036, 0.407, 0.155, 0.011, 0.019);
  }
}
piece(0x414934, 0, 1.32, -0.33, 0.688, 0.75, 0.34);
piece(dark, -0.29, 1.83, -0.38, 0.018, 0.56, 0.018);
piece(0x30362e, 0, 1.965, 0.301, 0.665, 0.035, 0.133);
for (let i = 0; i < 4; i++)
  piece(0x434b44, 0, 1.67 + i * 0.031, 0.227, 0.214, 0.014, 0.025);
for (const lado of [-1, 1]) {
  piece(dark, lado * 0.301, 1.994, 0.046, 0.045, 0.086, 0.41);
  piece(0x81846a, lado * 0.324, 2, 0.102, 0.019, 0.042, 0.122);
  piece(0x424730, lado * 0.352, 1.345, -0.34, 0.12, 0.37, 0.29);
  piece(0x9b8d67, lado * 0.468, 1.31, 0.009, 0.285, 0.057, 0.378);
  piece(0x3b4036, lado * 0.42, 1.099, 0.362, 0.254, 0.241, 0.079);
  piece(0x70694b, lado * 0.37, 1.19, 0.539, 0.17, 0.042, 0.123);
}
piece(0x232c2f, 0, 2.055, 0.344, 0.114, 0.075, 0.066);
piece(0x65736a, 0, 2.055, 0.383, 0.075, 0.038, 0.016);
piece(0x22292c, 0, 1.8, 0.312, 0.038, 0.049, 0.019);
const previews = Array.from({ length: 4 }, (_, i) => {
  const { arma } = crearArma(i, mesh);
  soldier.add(arma);
  arma.position.set(0.035, 1.125, 0.615);
  arma.rotation.set(0, Math.PI / 2, 0.14, "ZXY");
  arma.scale.setScalar(1.52);
  return arma;
});
let elegido = 0;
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

const ray = new T.Raycaster();
let aciertos = 0;
function disparar(tipo) {
  camera.updateMatrixWorld();
  ray.setFromCamera({ x: 0, y: 0 }, camera);
  const hit = ray.intersectObjects(blancos, false)[0];
  if (hit) {
    $("#score").textContent = "IMPACTOS " + ++aciertos;
    hit.object.material.color.setHex(0xd3fc53);
    clearTimeout(hit.object.userData.timer);
    hit.object.userData.timer = setTimeout(
      () => hit.object.material.color.setHex(0xf2e4c4),
      140,
    );
  }
  if (!audio) return;
  const t = audio.currentTime,
    src = audio.createBufferSource(),
    gain = audio.createGain();
  const buffer = audio.createBuffer(
    1,
    Math.floor(audio.sampleRate * 0.21),
    audio.sampleRate,
  );
  const samples = buffer.getChannelData(0);
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
  src.buffer = buffer;
  src.playbackRate.value = [1, 1.3, 0.86, 0.65, 1.5][tipo];
  gain.gain.setValueAtTime(0.28, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
  src.connect(gain).connect(audio.destination);
  src.start();
}
const armas = arsenal(mesh, roles, $("#kit"), disparar);
const player = jugador(world, body, camera, armas, canvas);
function select(index) {
  const [name, weapon, ammo, length, color] = roles[index];
  buttons.forEach((button, i) =>
    button.setAttribute("aria-pressed", i === index),
  );
  if (!materials.has(color))
    materials.set(color, new T.MeshStandardMaterial({ color }));
  badge.material = materials.get(color);

  elegido = index;
  previews.forEach((m, i) => (m.visible = i === index));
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

let playing = false;
function resize() {
  camera.aspect = innerWidth / innerHeight;
  camera.fov = playing ? 74 : 36;
  camera.updateProjectionMatrix();
  renderer.setPixelRatio(1);
  renderer.setSize(innerWidth, innerHeight);
}
addEventListener("resize", resize);
function mode(active) {
  playing = active;
  $("main").hidden = active;
  $("aside").hidden = soldier.visible = !active;

  player.reiniciar(active);
  if (active) {
    armas.iniciar(elegido);
    aciertos = 0;
    $("#score").textContent = "IMPACTOS 0";
  }
  if (!active && player.controls.isLocked) player.controls.unlock();
  resize();
}
const deploy = $("#deploy");
deploy.disabled = false;
deploy.textContent = "DESPLEGAR     →";
const { controls } = player;
controls.addEventListener("lock", () => mode(true));
controls.addEventListener("unlock", () => mode(false));
document.addEventListener("pointerlockerror", () => {
  deploy.textContent = "Permite capturar el ratón y reintenta";
});
deploy.onclick = () => {
  if (!canvas.requestPointerLock) {
    deploy.textContent = "Navegador sin bloqueo de puntero";
    return;
  }
  controls.lock();
  beep(880);
};
canvas.oncontextmenu = (e) => e.preventDefault();
canvas.onmousedown = (e) => {
  if (playing) armas.raton(e.button, true);
};
addEventListener("mouseup", (e) => {
  if (playing) armas.raton(e.button, false);
});
addEventListener("keydown", (e) => {
  if (e.code === "Escape") mode(false);
  if (!playing && !e.repeat && /^[1-4]$/.test(e.key))
    buttons[Number(e.key) - 1].click();
});
function update(dt) {
  const yaw = player.mover(dt);
  const bearing = ((Math.round((-yaw * 180) / Math.PI) % 360) + 360) % 360;
  const heading =
    ["N", "NE", "E", "SE", "S", "SO", "O", "NO"][Math.round(bearing / 45) % 8] +
    " " +
    String(bearing).padStart(3, "0") +
    "°";
  if ($("#heading").textContent !== heading)
    $("#heading").textContent = heading;
}
mode(false);
const clock = new T.Clock();
renderer.setAnimationLoop((time) => {
  const dt = Math.min(clock.getDelta(), 0.15);
  if (playing) update(dt);
  else {
    camera.position.set(0, 1.44, 4.4);
    camera.lookAt(0, 1.09, 0);
    soldier.position.x = Math.min(1.22, camera.aspect * 0.68);
    soldier.rotation.y = -0.37 + 0.07 * Math.sin(time * 0.001);
  }
  renderer.render(scene, camera);

  if (playing) armas.dibujar(renderer, camera.aspect);
});
