import * as T from "three";
import { mesh, agrupar, grupo } from "./graficos.js";

const { abs, max, min } = Math;
const { clamp } = T.MathUtils;
const ancho = 13,
  sur = 20,
  norte = -16;
const radio = 0.36;
const cono = new T.ConeGeometry(0.5, 1, 7);

// Dos zanjas de 2,6 m con rampas en ambos extremos.
function terreno(x, z) {
  if (abs(abs(x) - 7.6) > 1.3) return 0;
  return -1.12 * clamp((8 - abs(z - 2)) / 3, 0, 1);
}

export function mapa(scene) {
  const fijo = grupo(scene),
    bloques = [],
    blancos = [];
  const caja = (...p) => mesh(fijo, ...p);
  let seed = 101;
  function random() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  function muro(color, x, y, z, w, h, d) {
    caja(color, x, y, z, w, h, d);
    bloques.push(
      new T.Box3().setFromCenterAndSize(
        new T.Vector3(x, y, z),
        new T.Vector3(w, h, d),
      ),
    );
  }
  const tierra = 0x969363,
    acero = 0x394647,
    cal = 0xd4c9ac,
    rojo = 0xba5035;
  caja(tierra, 0, -0.515, -113, 440, 1, 214);
  caja(tierra, 0, -0.515, 115, 440, 1, 210);
  for (const s of [-1, 1]) {
    caja(tierra, s * 114.45, -0.515, 2, 211.1, 1, 16);
    caja(0x61503a, s * 7.6, -1.23, 2, 2.6, 0.12, 10);
    for (const lado of [-1, 1]) {
      const x = s * 7.6 + lado * 1.3;
      caja(0x6c583e, x, -0.56, 2, 0.1, 1.15, 16);
      for (let i = 0; i < 11; i++)
        caja(0x493e31, x, -0.56, -5.5 + i * 1.5, 0.17, 1.27, 0.14);
      caja(
        0x806746,
        s * 7.6,
        -0.617,
        2 + lado * 6.5,
        2.6,
        0.12,
        Math.hypot(3, 1.12),
      ).rotation.x = -lado * Math.atan2(1.12, 3);
    }
    for (let i = 0; i < 19; i++)
      caja(
        i % 2 ? 0x796144 : 0x836d50,
        s * 7.6,
        -1.15,
        -2.7 + i * 0.52,
        1.7,
        0.075,
        0.48,
      );
  }
  caja(tierra, 0, -0.515, 2, 12.6, 1, 16);
  caja(0x676e6b, 0, -0.035, 0, 6, 0.07, 160);
  for (let z = -72; z < 76; z += 4)
    caja(0xf1cf76, 0, 0.014, z, 0.125, 0.008, 1.85);
  for (const s of [-1, 1]) {
    caja(0xd5cfac, s * 2.72, 0.014, 0, 0.08, 0.006, 150);
    caja(0x897e5d, s * 3.32, -0.012, 0, 0.64, 0.024, 155);
  }
  function torre(x, z) {
    for (const i of [-1, 1])
      for (const j of [-1, 1]) {
        muro(acero, x + i * 1.39, 2.1, z + j * 1.39, 0.22, 4.2, 0.22);
        caja(0x54625d, x, 2.01, z + j * 1.39, 0.14, 4.69, 0.13).rotation.z =
          i * 0.62;
      }
    caja(0x555e52, x, 4.05, z, 3.9, 0.32, 3.9);
    caja(cal, x, 4.58, z, 3.55, 0.94, 3.55);
    caja(0x243b42, x, 5.48, z, 3.48, 0.88, 3.48);
    for (const i of [-1, 0, 1])
      for (const j of [-1, 1]) {
        caja(acero, x + i * 1.69, 5.45, z + j * 1.74, 0.105, 0.94, 0.1);
        caja(acero, x + j * 1.74, 5.45, z + i * 1.69, 0.1, 0.94, 0.105);
      }
    caja(rojo, x, 5.98, z, 3.93, 0.16, 3.93);
    caja(0x303d41, x, 6.14, z, 4.18, 0.18, 4.18);
    caja(acero, x, 7.48, z, 0.077, 2.7, 0.077);
    caja(0xff682d, x + 0.7, 8.27, z, 1.4, 0.74, 0.05);
    caja(0xffe5b0, x + 0.7, 8.25, z + 0.03, 1.4, 0.09, 0.01);
  }
  torre(10.9, -12);
  torre(-11.4, 15.7);
  torre(-19, -23);
  torre(21, 23);
  function barracon(x, z, w, color) {
    muro(color, x, 1.53, z, w, 3.06, 4.2);
    caja(0x343e3d, x, 3.13, z, w + 0.42, 0.21, 4.6);
    for (const s of [-1, 1]) {
      caja(0x232e31, x, 0.995, z + s * 2.12, 1.45, 2, 0.08);
      for (const j of [-1, 1]) {
        caja(0x283d47, x + j * w * 0.31, 1.8, z + s * 2.12, 1.62, 0.89, 0.09);
        caja(cal, x + j * w * 0.31, 1.8, z + s * 2.18, 0.055, 0.89, 0.045);
      }
      caja(0x283d47, x + s * w * 0.5, 1.87, z, 0.08, 0.85, 2.54);
    }
    caja(0x66695a, x, 3.54, z, 1.5, 0.69, 1.5);
  }
  barracon(-9.5, -11.8, 6, 0xc1ad86);
  barracon(9.6, 15.1, 6, 0x8c9989);
  for (const s of [-1, 1]) {
    for (let z = -26; z <= 30; z += 11)
      barracon(s * (21 + random() * 4), z, 8, s > 0 ? 0x887656 : 0xa5a284);
    for (const z of [-25, 29]) barracon(s * 8, z, 9, 0x858a75);
  }
  function contenedor(x, z, color) {
    muro(color, x, 1.12, z, 2.58, 2.24, 4.68);
    for (const s of [-1, 1]) {
      for (let n = 0; n < 12; n++)
        caja(
          color,
          x + 1.32 * s,
          1.12,
          z - 2.12 + n * 0.38,
          0.085,
          2.13,
          0.092,
        );
      for (const i of [-1, 1])
        caja(acero, x + i * 0.66, 1.12, z + s * 2.36, 0.077, 2.18, 0.065);
      caja(cal, x, 1.73, z + s * 2.37, 0.62, 0.29, 0.045);
    }
  }
  contenedor(-11.4, 1, rojo);
  contenedor(11.5, 5, 0x446579);
  contenedor(5.3, -15.6, 0x587065);
  contenedor(-5.5, 18, 0x977049);
  function cobertura(x, z) {
    muro(0x898b7b, x, 0.45, z, 2.24, 0.9, 0.58);
    caja(0x676d64, x, 0.18, z, 2.29, 0.36, 0.86);
    for (let i = -1; i <= 1; i++)
      caja(0x454a44, x + i * 0.68, 0.68, z, 0.29, 0.41, 0.595).rotation.z =
        -0.38;
    for (const s of [-1, 1])
      caja(0xeb9f40, x + s * 0.97, 0.72, z, 0.15, 0.29, 0.601);
  }
  for (const [x, z] of [
    [-4.7, -5],
    [4.81, -6.5],
    [4.9, 5.7],
    [-4.85, 9.7],
    [0.95, 13],
    [-1.65, -14.7],
    [-10, 6.7],
    [11, -3.1],
  ])
    cobertura(x, z);
  for (const [x, z] of [
    [-4.7, 3.5],
    [4.8, -0.6],
    [5.1, 11],
    [-11.4, -4.8],
    [-5.2, -10.7],
    [9.7, 9.6],
  ]) {
    for (let n = 0; n < 2; n++) {
      const h = n === 0 ? 1.66 : 1.04;
      muro(0x716548, x, h / 2, z + n * 1.28, 1.26, h, 1.22);
      for (const s of [-1, 1])
        caja(0x353c33, x, h / 2, z + n * 1.28 + s * 0.39, 1.29, h + 0.02, 0.09);
      caja(cal, x, h * 0.69, z + n * 1.28 + 0.618, 0.47, 0.22, 0.02);
    }
  }
  // Aros de tiro en varias direcciones.
  for (const [x, z] of [
    [-4, -11],
    [0, -14],
    [4, -11],
    [-4, 14],
    [2, 18],
    [-2, -22],
  ]) {
    caja(0x433c32, x, 0.68, z, 0.09, 1.36, 0.09);
    const placa = mesh(scene, 0xf2e4c4, x, 1.65, z, 1.05, 1.32, 0.1);
    placa.material = placa.material.clone();
    blancos.push(placa);
    for (const s of [-1, 1]) {
      caja(0xca4722, x, 1.65, z + s * 0.06, 0.51, 0.51, 0.03);
      caja(0x292c2b, x, 1.65, z + s * 0.08, 0.25, 0.25, 0.03);
    }
  }
  for (const s of [-1, 1])
    for (let i = 0; i < 21; i++) {
      const z = -20 + i * 2.1;
      caja(acero, s * 14.3, 1, z, 0.09, 2, 0.09);
      for (const h of [0.55, 1, 1.45])
        caja(0x6e7165, s * 14.3, h, z, 0.16, 0.17, 2.14);
    }
  for (let i = 0; i < 34; i++) {
    const a = i * 2.4;
    caja(
      0x667d8d,
      84 * Math.cos(a),
      -1,
      84 * Math.sin(a),
      53,
      29 + random() * 58,
      47,
      cono,
    );
  }
  for (let i = 0; i < 138; i++) {
    const a = i * 2.4,
      r = 33 + random() * 28;
    const x = r * Math.cos(a),
      z = r * Math.sin(a),
      h = 4 + random() * 9;
    if (abs(x) < 3) continue;
    caja(0x493d30, x, h * 0.2, z, 0.35, h * 0.4, 0.35);
    for (let j = 0; j < 3; j++)
      caja(
        [0x244942, 0x32564b, 0x426451][j],
        x,
        h * (0.42 + j * 0.18),
        z,
        h * (0.53 - j * 0.08),
        h * 0.55,
        h * (0.53 - j * 0.08),
        cono,
      );
  }
  // Pintura de los pasos de acceso y ribetes de los parapetos.
  for (const z of [-9, 8.4]) {
    for (const s of [-1, 1])
      for (let j = 0; j < 4; j++)
        caja(0xc7c6aa, s * (0.57 + j * 0.56), 0.01, z, 0.285, 0.008, 1.27);
  }
  for (const s of [-1, 1])
    for (const lado of [-1, 1]) {
      for (let i = 0; i < 14; i++) {
        caja(
          i % 2 ? 0x9e926d : 0x948468,
          s * 7.6 + lado * 1.49,
          0.062,
          -2.65 + i * 0.692,
          0.37,
          0.143,
          0.66,
        );
      }
    }
  agrupar(fijo);

  // Misma geometría de colisión para locomoción, disparos y cámara.
  const prueba = new T.Vector3(),
    rayo = new T.Ray();
  function altura(x, z) {
    for (const b of bloques)
      if (
        b.max.y <= 0.91 &&
        x > b.min.x - radio &&
        x < b.max.x + radio &&
        z > b.min.z - radio &&
        z < b.max.z + radio
      )
        return b.max.y;
    return terreno(x, z);
  }
  function libre(x, z, pies) {
    if (altura(x, z) > pies + 0.22) return false;
    for (const b of bloques)
      if (
        (b.max.y > 0.91 || pies < b.max.y - 0.015) &&
        x > b.min.x - radio &&
        x < b.max.x + radio &&
        z > b.min.z - radio &&
        z < b.max.z + radio
      )
        return false;
    return true;
  }
  function mover(pos, dx, dz) {
    const n = Math.ceil(max(abs(dx), abs(dz)) / 0.16);
    for (let i = 0; i < n; i++) {
      const x = clamp(pos.x + dx / n, -ancho, ancho),
        z = clamp(pos.z + dz / n, norte, sur);
      const piso = altura(pos.x, pos.z);
      const pies = piso + Math.max(pos.y - 0.4, 0);
      if (libre(x, pos.z, pies)) pos.x = x;
      if (libre(pos.x, z, pies)) pos.z = z;
      // Cannon resuelve la altura relativa al suelo. Conservar altura absoluta
      // al cruzar el borde de una zanja o aterrizar sobre una barrera.
      const cambio = piso - altura(pos.x, pos.z);
      if (Math.abs(cambio) > 0.095 || pos.y > 0.42)
        pos.y = Math.max(0.4, pos.y + cambio);
    }
  }
  function limite(ray, distancia) {
    for (const b of bloques) {
      if (b.containsPoint(ray.origin)) return 0;
      if (ray.intersectBox(b, prueba))
        distancia = min(distancia, ray.origin.distanceTo(prueba));
    }
    if (ray.origin.y < 0 || ray.direction.y < 0) {
      for (let i = 0.08; i < distancia; i += 0.1) {
        ray.at(i, prueba);
        if (prueba.y < terreno(prueba.x, prueba.z)) return i;
      }
    }
    return distancia;
  }
  function ajustarCamara(pos, origen) {
    rayo.origin.copy(origen);
    rayo.direction.subVectors(pos, origen);
    const largo = rayo.direction.length();
    if (largo < 0.001) return;
    rayo.direction.normalize();
    let d = limite(rayo, largo + 0.19) - 0.19;
    for (let i = 0.1; i < d; i += 0.1) {
      rayo.at(i, prueba);
      if (prueba.y < altura(prueba.x, prueba.z) + 0.13) {
        d = i - 0.1;
        break;
      }
    }
    rayo.at(max(0, d), pos);
  }
  return { altura, mover, ajustarCamara, limite, blancos };
}
