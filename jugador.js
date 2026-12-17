import { PointerLockControls } from "three/addons/controls/PointerLockControls.js";
import * as T from "three";
export function jugador(world, body, camera, armas, canvas) {
  const keys = new Set(),
    dir = new T.Vector3();
  // El ratón controla una orientación objetivo. La cámara visible interpola sin realimentar el control.
  const objetivo = new T.PerspectiveCamera();
  objetivo.rotation.order = "YXZ";
  const controls = new PointerLockControls(objetivo, canvas);
  controls.minPolarAngle = Math.PI / 2 - 1.48;
  controls.maxPolarAngle = Math.PI / 2 + 1.48;
  let inclinacion, yaw, pitch, altura, salto, activo;
  function limpiar() {
    keys.clear();
    salto = false;
    if (activo) {
      armas.raton(0, false);
      armas.raton(2, false);
    }
  }
  function reiniciar(active) {
    limpiar();
    activo = active;
    inclinacion = yaw = pitch = 0;
    objetivo.rotation.set(0, 0, 0);
    controls.pointerSpeed = 0.9;
    altura = 1.28;
    body.position.set(0, 0.401, 3);
    body.previousPosition.copy(body.position);
    body.interpolatedPosition.copy(body.position);
    body.velocity.setZero();
  }
  addEventListener("blur", limpiar);
  addEventListener("keydown", (e) => {
    if (!activo) return;
    if (e.ctrlKey || ["Space", "ControlLeft", "ControlRight"].includes(e.code))
      e.preventDefault();
    keys.add(e.code);
    if (e.repeat) return;
    if (e.code === "Space") salto = true;
    armas.tecla(e.code);
  });
  addEventListener("keyup", (e) => keys.delete(e.code));
  const axis = (a, b) => Number(keys.has(a)) - Number(keys.has(b));
  function mover(dt) {
    controls.pointerSpeed = (0.9 * camera.fov) / 74;
    const r = objetivo.rotation;
    r.y += axis("ArrowLeft", "ArrowRight") * dt * 2;
    r.x = T.MathUtils.clamp(
      r.x + axis("ArrowUp", "ArrowDown") * dt * 2,
      -1.48,
      1.48,
    );
    // La distancia angular más corta evita giros al cruzar los 180 grados.
    const delta = r.y - yaw;
    yaw +=
      Math.atan2(Math.sin(delta), Math.cos(delta)) * (1 - Math.exp(-42 * dt));
    pitch = T.MathUtils.damp(pitch, r.x, 42, dt);
    inclinacion = T.MathUtils.damp(inclinacion, axis("KeyE", "KeyQ"), 16, dt);
    const bajo =
      keys.has("KeyC") || keys.has("ControlLeft") || keys.has("ControlRight");
    const velocidad = bajo
      ? 3.4
      : keys.has("ShiftLeft") || keys.has("ShiftRight")
        ? 12
        : 7.6;
    altura = T.MathUtils.damp(altura, bajo ? 0.64 : 1.28, 16, dt);
    dir
      .set(axis("KeyD", "KeyA"), 0, axis("KeyS", "KeyW"))
      .normalize()
      .applyAxisAngle(camera.up, yaw)
      .multiplyScalar(velocidad);
    if (
      salto &&
      body.position.y < 0.42 &&
      Math.abs(body.velocity.y) < 0.2 &&
      !bajo
    )
      body.velocity.y = 5.2;
    salto = false;
    // Control horizontal independiente del rozamiento del suelo.
    world.step(1 / 120, dt, 18);
    const pos = body.position;
    pos.x = T.MathUtils.clamp(pos.x + dir.x * dt, -6.5, 6.5);
    pos.z = T.MathUtils.clamp(pos.z + dir.z * dt, -8, 10);
    camera.position.set(pos.x, body.interpolatedPosition.y + altura, pos.z);
    camera.position.x += 0.32 * inclinacion * Math.cos(yaw);
    camera.position.z -= 0.32 * inclinacion * Math.sin(yaw);
    camera.rotation.set(pitch, yaw, -0.19 * inclinacion, "YXZ");
    camera.fov = T.MathUtils.damp(
      camera.fov,
      armas.actualizar(dt, dir.length()),
      19,
      dt,
    );
    camera.updateProjectionMatrix();
    return yaw;
  }
  return { mover, reiniciar, controls };
}
