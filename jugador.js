import { PointerLockControls } from "three/addons/controls/PointerLockControls.js";
import * as T from "three";
import { paso } from "./sonido.js";

const LIMITE = 120;
const { clamp, damp, lerp } = T.MathUtils;

export function jugador(world, body, camera, armas, canvas, mapa) {
  const pose = { pies: new T.Vector3(), tercera: false };
  const pivote = new T.Vector3(),
    espalda = new T.Vector3(),
    rotacion = new T.Euler(0, 0, 0, "YXZ");
  let tercera = false,
    orbita = false,
    pitchFijo = 0,
    yawFijo = 0,
    patada = 0;
  function perspectiva() {
    tercera = !tercera;
    salirOrbita();
    return tercera;
  }
  function salirOrbita() {
    if (!orbita) return;
    objetivo.rotation.set(pitchFijo, yawFijo, 0, "YXZ");
    yaw = yawFijo;
    pitch = pitchFijo;
    orbita = false;
  }
  const keys = new Set(),
    dir = new T.Vector3();
  // La inclinación solo se aplica a la cámara visible, nunca al control del ratón.
  const objetivo = new T.PerspectiveCamera();
  objetivo.rotation.order = "YXZ";
  const controls = new PointerLockControls(objetivo, canvas);
  controls.minPolarAngle = Math.PI / 2 - 1.48;
  controls.maxPolarAngle = Math.PI / 2 + 1.48;

  let inclinacion, yaw, pitch, altura, salto, activo;
  let fase, marcha, recorrido;
  let dx = 0,
    dy = 0;
  // Captura antes del listener de Three.js. No acumular eventos rechazados
  // ni trasladar al fotograma siguiente el exceso de un ratón de alta frecuencia.
  document.addEventListener(
    "mousemove",
    (e) => {
      if (!activo || !controls.isLocked) return;
      const x = e.movementX,
        y = e.movementY;
      if (
        !Number.isFinite(x) ||
        !Number.isFinite(y) ||
        Math.abs(x) > LIMITE ||
        Math.abs(y) > LIMITE ||
        Math.abs(dx + x) > LIMITE ||
        Math.abs(dy + y) > LIMITE
      ) {
        e.stopImmediatePropagation();
        return;
      }
      dx += x;
      dy += y;
    },
    true,
  );

  function limpiar() {
    dx = dy = 0;
    keys.clear();
    salirOrbita();
    salto = false;
    if (activo) {
      armas.raton(0, false);
      armas.raton(2, false);
    }
  }
  function reiniciar(active) {
    limpiar();
    activo = active;
    tercera = false;
    patada = 0;
    fase = marcha = recorrido = inclinacion = yaw = pitch = 0;
    objetivo.rotation.set(0, 0, 0, "YXZ");
    controls.pointerSpeed = 0.9;
    altura = 1.28;
    body.position.set(0, 0.401, 3);
    body.previousPosition.copy(body.position);
    body.interpolatedPosition.copy(body.position);
    body.velocity.setZero();
  }
  addEventListener("blur", limpiar);
  addEventListener("keydown", (e) => {
    if (!activo || !controls.isLocked) return;
    if (e.ctrlKey || ["Space", "ControlLeft", "ControlRight"].includes(e.code))
      e.preventDefault();
    if (tercera && e.code === "AltLeft" && !orbita) {
      e.preventDefault();
      armas.raton(0, false);
      armas.raton(2, false);
      orbita = true;
      yawFijo = yaw;
      pitchFijo = pitch;
    }
    keys.add(e.code);
    if (e.repeat) return;
    if (e.code === "Space") salto = true;
    armas.tecla(e.code);
  });
  addEventListener("keyup", (e) => {
    keys.delete(e.code);
    if (e.code === "AltLeft") salirOrbita();
  });
  const axis = (a, b) => Number(keys.has(a)) - Number(keys.has(b));
  function mover(dt) {
    dx = dy = 0;
    const r = objetivo.rotation;
    const yawPrevio = yaw,
      pitchPrevio = pitch;
    r.y += axis("ArrowLeft", "ArrowRight") * dt * 2;
    r.x = clamp(r.x + axis("ArrowUp", "ArrowDown") * dt * 2, -1.48, 1.48);
    const delta = r.y - yaw;
    yaw +=
      Math.atan2(Math.sin(delta), Math.cos(delta)) * (1 - Math.exp(-42 * dt));
    pitch = damp(pitch, r.x, 42, dt);
    inclinacion = damp(inclinacion, axis("KeyE", "KeyQ"), 16, dt);
    const bajo =
      keys.has("KeyC") || keys.has("ControlLeft") || keys.has("ControlRight");
    const sprint = keys.has("ShiftLeft") || keys.has("ShiftRight");
    const velocidad = bajo ? 2.12 : armas.apuntando ? 2.8 : sprint ? 5.9 : 4.15;
    const rumbo = orbita ? yawFijo : yaw;
    altura = damp(altura, bajo ? 0.64 : 1.28, 16, dt);
    dir
      .set(axis("KeyD", "KeyA"), 0, axis("KeyS", "KeyW"))
      .normalize()
      .applyAxisAngle(camera.up, rumbo)
      .multiplyScalar(velocidad);
    if (
      salto &&
      body.position.y < 0.42 &&
      Math.abs(body.velocity.y) < 0.2 &&
      !bajo
    )
      body.velocity.y = 5.2;
    salto = false;
    world.step(1 / 120, dt, 18);
    const pos = body.position;
    const x0 = pos.x,
      z0 = pos.z;
    const yAnterior = pos.y;
    mapa.mover(pos, dir.x * dt, dir.z * dt);
    body.interpolatedPosition.y += pos.y - yAnterior;

    // Un contacto por media oscilación. No hay pasos en el aire o contra el límite.
    if (mapa.interior(pos.x, pos.z) && pos.y > 1.46) {
      pos.y = 1.46;
      body.velocity.y = Math.min(0, body.velocity.y);
      body.interpolatedPosition.y = Math.min(1.46, body.interpolatedPosition.y);
    }
    const suelo = pos.y < 0.42 && Math.abs(body.velocity.y) < 0.2;
    const distancia = suelo ? Math.hypot(pos.x - x0, pos.z - z0) : 0;
    const avance = distancia / (bajo ? 0.88 : velocidad > 5 ? 1.72 : 1.48);
    fase = (fase + avance * Math.PI) % (2 * Math.PI);
    recorrido += avance;
    if (recorrido >= 1) {
      recorrido %= 1;
      paso(Math.abs(pos.x) <= 3, bajo ? 0.48 : sprint ? 1.15 : 0.82);
    }
    marcha = damp(marcha, distancia > 0 ? velocidad / 5.9 : 0, 14, dt);
    const balanceo = marcha * clamp((camera.fov - 52) / 22, 0, 1);
    const lateral = 0.32 * inclinacion + 0.014 * Math.sin(fase) * balanceo;
    const piso = mapa.altura(pos.x, pos.z);
    pose.pies.set(
      pos.x,
      Math.max(0, body.interpolatedPosition.y - 0.4) + piso,
      pos.z,
    );
    Object.assign(pose, {
      yaw: rumbo,
      pitch: orbita ? pitchFijo : pitch,
      agachado: clamp((1.28 - altura) / 0.64, 0, 1),
      fase,
      marcha,
      suelo,
      inclinacion,
      tercera: tercera && !armas.apuntando,
    });
    pivote.copy(pose.pies);
    pivote.y += 0.4 + altura - 0.02 * Math.cos(2 * fase) * balanceo;
    camera.position.copy(pivote);
    camera.position.x += lateral * Math.cos(rumbo);
    camera.position.z -= lateral * Math.sin(rumbo);
    patada = damp(patada, armas.estado.retroceso * 0.026, 28, dt);
    const inestabilidad = armas.apuntando
      ? (100 - armas.estado.estabilidad) * 0.000033
      : 0;
    const balanceoADS = inestabilidad * Math.sin(fase) * marcha;
    camera.rotation.set(
      pitch + patada + balanceoADS,
      yaw,
      -0.19 * inclinacion,
      "YXZ",
    );
    if (pose.tercera) {
      espalda.set(orbita ? 0 : 0.645, orbita ? 0 : 0.31, orbita ? 3.32 : 3.29);
      espalda.applyEuler(rotacion.set(pitch, yaw, 0, "YXZ"));
      if (orbita) camera.position.y -= 0.58;
      camera.position.add(espalda);
      camera.rotation.z = 0;
      if (!orbita) {
        camera.rotation.y += 0.033;
        camera.rotation.x -= 0.016;
      }
    }
    mapa.ajustarCamara(camera.position, pivote);
    if (pose.tercera && camera.position.distanceToSquared(pivote) < 0.45)
      pose.tercera = false;
    const fov = armas.actualizar(
      dt,
      fase,
      marcha,
      yaw - yawPrevio,
      pitch - pitchPrevio,
    );
    camera.fov = lerp(camera.fov, fov, 1 - Math.exp(-19 * dt));
    if (Math.abs(camera.fov - fov) < 0.01) camera.fov = fov;
    controls.pointerSpeed =
      (0.9 * Math.tan((camera.fov * Math.PI) / 360)) /
      Math.tan((74 * Math.PI) / 360);
    camera.updateProjectionMatrix();
    return pose;
  }
  return {
    mover,
    reiniciar,
    controls,
    perspectiva,
    limpiar,
    salirOrbita,
    pivote,
    get orbita() {
      return orbita;
    },
  };
}
