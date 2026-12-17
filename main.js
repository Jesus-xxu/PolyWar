import { optica } from "./optica.js";
import { ambiente } from "./ambiente.js";
import { roles } from "./equipo.js";
import * as T from "three";
import * as C from "cannon-es";
import { jugador } from "./jugador.js";
import { arsenal } from "./armas.js";
import { disparo, beep } from "./sonido.js";
import { mapa } from "./mapa.js";
import { mesh } from "./graficos.js";
import { vestuario } from "./soldado.js";
import { menu } from "./menu.js";

const $ = (s) => document.querySelector(s);
const canvas = $("canvas");
const renderer = new T.WebGLRenderer({
  canvas,
  antialias: false,
  alpha: false,
});
renderer.shadowMap.enabled = false;
renderer.setPixelRatio(1);
const render = optica(renderer);
const scene = new T.Scene();
scene.background = new T.Color(0xc1dfeb);
scene.fog = new T.FogExp2(0xc2dbe5, 0.021);
const camera = new T.PerspectiveCamera(34, 1, 0.04, 220);
const sol = new T.DirectionalLight(0xffedce, 2.45);
sol.position.set(8, 12, 5);
const hemisferio = new T.HemisphereLight(0xe0f3ff, 0xbda88d, 1.84);
scene.add(sol, hemisferio);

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

const mundo = new T.Group();
scene.add(mundo);
const terreno = mapa(mundo);
const iluminar = ambiente(scene, mundo, sol, hemisferio);
const clima = $("#entorno");
const personajes = vestuario(scene);
const vista = menu();
const armas = arsenal(mesh, $("#kit"), disparar);
const player = jugador(world, body, camera, armas, canvas, terreno);
const { controls } = player;
const mira = new T.Raycaster(),
  linea = new T.Ray();
let aciertos = 0;
function disparar(tipo, silenciado) {
  disparo(tipo, silenciado);
  camera.updateMatrixWorld();
  mira.setFromCamera({ x: 0, y: 0 }, camera);
  mira.far = terreno.limite(mira.ray, 220);
  const hit = mira.intersectObjects(terreno.blancos, false)[0];
  if (!hit) return;
  // La cámara sobre el hombro no permite disparar a través de un muro.
  linea.origin.copy(player.pivote);
  linea.direction.subVectors(hit.point, linea.origin);
  const d = linea.direction.length();
  linea.direction.normalize();
  if (terreno.limite(linea, d) < d) return;
  $("#score").textContent = "IMPACTOS " + ++aciertos;
  $("#hit").animate(
    [{ opacity: 1 }, { opacity: 1, offset: 0.38 }, { opacity: 0 }],
    { duration: 230 },
  );

  hit.object.material.color.setHex(0xd3fc53);
  clearTimeout(hit.object.userData.timer);
  hit.object.userData.timer = setTimeout(
    () => hit.object.material.color.setHex(0xf2e4c4),
    140,
  );
}

let jugando = false,
  cursor = false,
  pose = null;
let escala = 1,
  fotogramas = 0,
  tiempo = 0;
const deploy = $("#deploy"),
  perspectiva = $("#perspectiva");
function dimensionar() {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  const factor =
    (jugando ? escala : 1) * Math.min(1, 1600 / innerWidth, 1000 / innerHeight);
  renderer.setSize(
    Math.round(innerWidth * factor),
    Math.round(innerHeight * factor),
    false,
  );
}
function medir(dt) {
  if (!jugando || cursor || document.hidden || dt <= 0) return;
  tiempo += dt;
  fotogramas++;
  if (tiempo < 1.3) return;
  const fps = fotogramas / tiempo;
  $("#fps").textContent = Math.round(fps) + " FPS";
  const previo = escala;
  // Histéresis para evitar redimensionar la superficie de dibujo en cada frame.
  if (fps < 51) escala = Math.max(0.55, escala - 0.15);
  else if (fps > 59) escala = Math.min(1, escala + 0.04);
  if (escala !== previo) dimensionar();
  tiempo = fotogramas = 0;
}
function modo(activo) {
  jugando = activo;
  cursor = false;
  pose = null;
  $("#cursor").hidden = true;
  $("main").hidden = activo;
  $("aside").hidden = !activo;
  camera.fov = activo ? 74 : 34;
  player.reiniciar(activo);
  if (activo) {
    armas.iniciar(vista.clase, vista.equipo);
    $("#rol").textContent = roles[vista.clase];
    aciertos = tiempo = fotogramas = 0;
    $("#score").textContent = "IMPACTOS 0";
    $("#fps").textContent = "";
    perspectiva.querySelector("b").textContent = "1.ª PERSONA";
    deploy.blur();
  } else {
    vista.giro = 0;
    if (document.pointerLockElement === canvas) controls.unlock();
  }
  dimensionar();
}
function alternar() {
  perspectiva.querySelector("b").textContent = player.perspectiva()
    ? "3.ª PERSONA"
    : "1.ª PERSONA";
}
function capturar() {
  if (!canvas.requestPointerLock) {
    deploy.textContent = "Se necesita bloqueo del ratón";
    return;
  }
  controls.lock();
}
controls.addEventListener("lock", () => {
  if (!jugando) modo(true);
  cursor = false;
  $("#cursor").hidden = true;
});
controls.addEventListener("unlock", () => {
  if (jugando && !cursor) modo(false);
});
document.addEventListener("pointerlockerror", () => {
  if (!jugando) deploy.textContent = "Permite capturar el ratón y reintenta";
});
deploy.disabled = false;
deploy.textContent = "DESPLEGAR";
deploy.onclick = () => {
  capturar();
  beep(540);
};
perspectiva.onclick = () => {
  alternar();
  perspectiva.blur();
  if (cursor) capturar();
};
canvas.oncontextmenu = (e) => e.preventDefault();
canvas.onmousedown = (e) => {
  if (!jugando) return;
  if (cursor) {
    capturar();
    return;
  }
  if (e.button === 2) player.salirOrbita();
  if (!player.orbita) armas.raton(e.button, true);
};
addEventListener("mouseup", (e) => {
  if (jugando) armas.raton(e.button, false);
});
addEventListener("keydown", (e) => {
  if (!jugando) {
    if (!e.repeat) vista.atajo(e.key);
    return;
  }
  if (e.code === "Tab") e.preventDefault();
  if (e.repeat) return;
  if (e.code === "Escape") modo(false);
  if (e.code === "KeyV") alternar();
  if (e.code === "Tab") {
    if (cursor) capturar();
    else {
      cursor = true;
      player.limpiar();
      $("#cursor").hidden = false;
      controls.unlock();
    }
  }
});
addEventListener("resize", dimensionar);
const heading = $("#heading");
const ticks = $("#ticks"),
  objetivo = $("#objective");
let indiceAnterior = -1;
const rumbos = ["N", "NE", "E", "SE", "S", "SO", "O", "NO"];
function jugar(dt) {
  pose = player.mover(dt);
  const estado = armas.estado;
  personajes.mostrar(
    vista.clase,
    estado.config,
    pose,
    estado,
    false,
    0,
    camera.aspect,
  );
  const grados =
    ((Math.round((-camera.rotation.y * 180) / Math.PI) % 360) + 360) % 360;
  const texto =
    rumbos[Math.round(grados / 45) % 8] +
    " " +
    String(grados).padStart(3, "0") +
    "°";
  if (heading.textContent !== texto) {
    heading.textContent = texto;
    const indice = Math.floor(grados / 15);
    if (indiceAnterior !== indice) {
      indiceAnterior = indice;
      ticks.innerHTML = Array.from({ length: 13 }, (_, i) => {
        const g = ((indice + i - 6) * 15 + 360) % 360;
        return "<i>" + (g % 45 ? g : rumbos[g / 45]) + "</i>";
      }).join("");
    }
    ticks.style.transform =
      "translateX(" + (-312 - (grados % 15) * 3.2) + "px)";
  }
  const distancia = pose.pies.distanceTo(terreno.blancos[1].position);
  const angulo = Math.atan2(pose.pies.x, pose.pies.z + 14) - camera.rotation.y;
  const posicion = (50 - 42 * Math.sin(angulo)).toFixed(2) + "%";
  if (objetivo.style.left !== posicion) objetivo.style.left = posicion;
  const ocultar = Math.cos(angulo) < 0 || armas.apuntando || distancia < 2;
  if (objetivo.hidden !== ocultar) objetivo.hidden = ocultar;
  const metros = Math.round(distancia) + " m";
  if (objetivo.lastElementChild.textContent !== metros)
    objetivo.lastElementChild.textContent = metros;
}
function presentar(dt) {
  vista.actualizar(dt);
  const movil = innerWidth <= 690;
  const distancia = movil && !vista.armeria ? 10 : 4.41;
  camera.position.set(
    movil && !vista.armeria ? camera.aspect * 0.547 : 0,
    1.31,
    3 + distancia,
  );
  camera.lookAt(camera.position.x, movil && !vista.armeria ? -0.41 : 0.966, 3);
  personajes.mostrar(
    vista.clase,
    vista.equipo,
    null,
    null,
    vista.armeria,
    vista.giro,
    camera.aspect,
  );
}
modo(false);
const reloj = new T.Clock();
renderer.setAnimationLoop(() => {
  const transcurrido = reloj.getDelta();
  medir(transcurrido);
  const dt = Math.min(transcurrido, 0.12);
  if (jugando) jugar(dt);
  else presentar(dt);
  iluminar(
    clima.value,
    !jugando && vista.armeria,
    jugando && terreno.interior(pose.pies.x, pose.pies.z),
    dt,
  );
  render(
    scene,
    camera,
    jugando && !pose.tercera && armas.estado.ads > 0.8
      ? armas.estado.config.mira
      : 0,
  );
  if (jugando && !pose.tercera) armas.dibujar(renderer, camera);
});
