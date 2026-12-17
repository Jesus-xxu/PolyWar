import { agrupar, grupo } from "./graficos.js";
import { roles, armas, capacidad, estadisticas, secundaria } from "./equipo.js";
import { mecanismo } from "./sonido.js";
import * as T from "three";

import { crearArma } from "./modelos.js";
import { catalogo } from "./equipo.js";
const { clamp, lerp, damp, smoothstep } = T.MathUtils;
const eje = new T.Vector3(0, 1, 0);

function guante(mesh, lado) {
  const g = new T.Group();
  const cuero = 0x272b28,
    tela = 0x51543d;
  const parte = (...args) => mesh(g, ...args);
  parte(cuero, lado * 0.034, 0, 0, 0.052, 0.092, 0.096);
  parte(tela, lado * 0.058, 0.005, 0.005, 0.017, 0.071, 0.077);
  parte(0x151917, lado * 0.068, 0.017, 0.001, 0.008, 0.021, 0.069);
  for (let i = 0; i < 4; i++) {
    const z = (i - 1.5) * 0.023;
    parte(tela, lado * 0.043, 0.042, z, 0.041, 0.032, 0.021).rotation.z =
      lado * 0.35;
    parte(cuero, lado * 0.019, 0.052, z, 0.033, 0.024, 0.02);
  }
  parte(tela, -lado * 0.025, -0.012, 0.017, 0.032, 0.045, 0.078).rotation.x =
    0.5;
  if (lado > 0) {
    parte(cuero, 0.038, -0.05, -0.014, 0.075, 0.058, 0.078);
    parte(cuero, 0.013, 0.068, 0.034, 0.025, 0.043, 0.019);
  } else {
    parte(cuero, -0.037, -0.023, 0.051, 0.078, 0.075, 0.047);
  }
  for (let i = 0; i < 3; i++)
    parte(0x7a725a, lado * 0.07, -0.011, 0.019 * (i - 1), 0.008, 0.03, 0.011);
  parte(0x312f26, lado * 0.047, -0.042, 0.042, 0.079, 0.018, 0.045);
  agrupar(g);
  return g;
}

// El extremo de la manga sigue la muñeca durante toda la recarga.
function brazo(mesh, escena, lado) {
  const grupo = new T.Group();
  escena.add(grupo);
  const codo = new T.Vector3(lado > 0 ? 0.29 : -0.42, -0.38, -0.08),
    destino = new T.Vector3();
  const local =
    lado > 0
      ? new T.Vector3(0.038, -0.062, -0.014)
      : new T.Vector3(-0.055, -0.04, -0.038);
  const cilindro = new T.CylinderGeometry(0.8, 1, 1, 8);
  mesh(grupo, 0x52583f, 0, 0.5, 0, 0.072, 1, 0.069, cilindro);
  mesh(grupo, 0x303428, 0, 0.91, 0, 0.065, 0.12, 0.062, cilindro);
  mesh(grupo, 0x1b201d, 0, 0.978, 0, 0.056, 0.058, 0.054, cilindro);
  grupo.position.copy(codo);
  return (mano, visible) => {
    grupo.visible = visible;
    if (!visible) return;
    mano.localToWorld(destino.copy(local)).sub(codo);
    grupo.scale.y = destino.length();
    grupo.quaternion.setFromUnitVectors(eje, destino.normalize());
  };
}

// Reutilizar casquillos en el espacio de la cámara, con velocidad y giro propios.
function eyeccion(escena) {
  const laton = new T.MeshLambertMaterial({
    color: 0xe1ab4e,
  });
  const vaina = new T.CylinderGeometry(0.006, 0.007, 0.036, 8);
  const borde = new T.CylinderGeometry(0.0076, 0.0076, 0.003, 8);
  const pool = Array.from({ length: 12 }, () => {
    const obj = new T.Mesh(vaina, laton);
    const base = new T.Mesh(borde, laton);
    base.position.y = -0.016;
    obj.add(base);
    obj.visible = false;
    escena.add(obj);
    return { obj, vel: new T.Vector3() };
  });
  let siguiente = 0;
  function expulsar(arma, tipo) {
    const { obj, vel } = pool[siguiente++ % pool.length];
    obj.visible = true;
    arma.localToWorld(obj.position.set(0.046, 0.024, 0.014));
    obj.scale.y = tipo === 4 || tipo === 1 ? 0.6 : 1;
    obj.rotation.set(0.3, 0.5, 1.3);
    vel.set(1.23 + Math.random() * 0.36, 1.68 + Math.random() * 0.38, 0.32);
  }
  function avanzar(dt) {
    for (const { obj, vel } of pool)
      if (obj.visible) {
        obj.position.addScaledVector(vel, dt);
        obj.position.y -= 4.905 * dt * dt;
        vel.y -= 9.81 * dt;
        obj.rotation.x += dt * 24;
        obj.rotation.z -= dt * 17;
        if (obj.position.y < -0.55 || obj.position.x > 1.25)
          obj.visible = false;
      }
  }
  return {
    expulsar,
    avanzar,
    limpiar() {
      for (const c of pool) c.obj.visible = false;
    },
  };
}

function equipar(mesh, tipo) {
  const m = crearArma(tipo, mesh);
  m.izquierda = guante(mesh, -1);
  m.derecha = guante(mesh, 1);
  m.arma.add(m.izquierda, m.derecha);
  m.derecha.position.set(0, -0.097, 0.063);
  m.derecha.rotation.x = -Math.PI / 2 - 0.16;
  m.apoyo =
    tipo === 4
      ? new T.Vector3(-0.05, -0.09, 0.028)
      : new T.Vector3(0, -0.054, tipo === 1 ? -0.183 : -0.257);
  m.agarre = new T.Vector3();
  m.ruta = new T.Vector3();
  return m;
}

// Progreso normalizado. Cargador y mano viajan juntos hasta salir de plano.
// El repuesto entra por una trayectoria distinta desde la bolsa izquierda.
function animarRecarga(m, t, tipo) {
  const {
    izquierda,
    cargador,
    palanca,
    anclaje,
    alto,
    origen,
    apoyo,
    agarre,
    ruta,
  } = m;
  const quitar = smoothstep(t, 0.17, 0.31);
  const guardar = smoothstep(t, 0.29, 0.415);
  const traer = smoothstep(t, 0.43, 0.585);
  const insertar = smoothstep(t, 0.565, 0.655);
  const tirar = smoothstep(t, 0.763, 0.828) - smoothstep(t, 0.833, 0.887);
  cargador.position.copy(anclaje);
  cargador.position.y -= 0.18 * (quitar - insertar) + 0.43 * (guardar - traer);
  cargador.position.z +=
    0.096 * (guardar - traer) - 0.035 * (quitar - insertar);
  cargador.position.x -=
    0.17 * guardar - 0.17 * traer + 0.12 * traer * (1 - traer);
  cargador.rotation.z = 0.4 * (guardar - traer);
  m.cartucho.visible = t > 0.43 && t < 0.655;
  cargador.visible = t < 0.41 || t > 0.43;
  palanca.position.copy(origen);
  palanca.position.z += tirar * (tipo === 4 ? 0.046 : 0.091);
  agarre
    .set(0, -alto * 0.79, 0)
    .applyQuaternion(cargador.quaternion)
    .add(cargador.position);
  ruta.copy(apoyo).lerp(agarre, smoothstep(t, 0.02, 0.16));
  ruta.x -= 0.075 * Math.sin(Math.PI * smoothstep(t, 0.02, 0.16));
  const alcanzar = smoothstep(t, 0.66, 0.76);
  ruta.lerp(palanca.position, alcanzar);
  ruta.x -= 0.102 * Math.sin(alcanzar * Math.PI);
  const volver = smoothstep(t, 0.88, 0.99);
  ruta.lerp(apoyo, volver);
  ruta.x -= 0.09 * Math.sin(volver * Math.PI);
  izquierda.position.copy(ruta);
  const sujeta = smoothstep(t, 0.02, 0.16) - alcanzar;
  izquierda.rotation.set(
    lerp(tipo === 4 ? -1.65 : m.angulo, cargador.rotation.x - 1.31, sujeta),
    0,
    cargador.rotation.z,
    "ZXY",
  );
  if (tipo === 3)
    izquierda.position.y +=
      0.158 * (Math.sin(alcanzar * Math.PI) + Math.sin(volver * Math.PI));
}

const etapas = [
  [0.17, "extraer"],
  [0.65, "insertar"],
  [0.763, "tirar"],
  [0.88, "soltar"],
];
export function arsenal(mesh, hud, impacto) {
  const escena = new T.Scene(),
    cam = new T.PerspectiveCamera(61, 1, 0.01, 4);
  const luz = new T.DirectionalLight(0xffebce, 2.3);
  luz.position.set(-3, 5, 2);
  escena.add(luz, new T.HemisphereLight(0xe0f4ff, 0xb6a78c, 1.7));
  const modelos = [];
  function obtener(tipo) {
    if (!modelos[tipo]) {
      modelos[tipo] = equipar(mesh, tipo);
      escena.add(modelos[tipo].arma);
    }
    return modelos[tipo];
  }
  const izquierdo = brazo(mesh, escena, -1),
    derecho = brazo(mesh, escena, 1);
  const vainas = eyeccion(escena),
    panel = hud.closest("aside");
  const estado = {};
  let equipo,
    config,
    stats,
    clase,
    slot,
    municion,
    espera,
    recarga,
    retroceso,
    apunta,
    disparo,
    pulso,
    ads,
    swayX,
    swayY;
  function info() {
    const a = municion[slot];
    hud.querySelector(".weapon").textContent = a.nombre;
    hud.querySelector(".mode").textContent = recarga
      ? "RECARGANDO"
      : catalogo[slot].auto
        ? "AUTO"
        : catalogo[slot].rpm < 100
          ? "CERROJO"
          : "SEMI";
    hud.querySelector(".count").textContent = String(a.n).padStart(2, "0");
    hud.querySelector(".reserve").textContent = "/ " + a.reserva;
    hud
      .querySelector(".rounds")
      .style.setProperty("--ammo", (a.n / a.max) * 100 + "%");
    hud.classList.toggle("low", a.n <= a.max * 0.2);
  }
  function cambiar(n) {
    slot = n;
    config = slot === 4 ? secundaria : equipo;
    stats = estadisticas(config);
    const m = obtener(slot);
    m.configurar(config);
    if (slot !== 4)
      m.apoyo.set(0, [-0.054, -0.115, -0.091][config.agarre], m.apoyoZ);
    m.angulo = [0, -1.48, -0.57][config.agarre];
    Object.assign(estado, {
      slot,
      config,
      ads: 0,
      retroceso: 0,
      recarga: 0,
      disparando: false,
    });

    recarga = retroceso = ads = swayX = swayY = 0;
    disparo = pulso = apunta = false;
    modelos.forEach((m, i) => {
      m.arma.visible = i === slot;
      m.flash.visible = false;
    });
    panel.classList.remove("ads", "scope");
    info();
  }
  function iniciar(i, seleccion) {
    clase = i;
    equipo = seleccion;
    espera = 0;
    vainas.limpiar();
    municion = armas.map((nombre, id) => ({
      nombre,
      max: capacidad[id],
      n: capacidad[id],
      reserva: capacidad[id] * 4,
    }));
    cambiar(equipo.tipo);
  }
  function tecla(code) {
    if (code === "Digit1" || code === "Digit2")
      cambiar(code === "Digit1" ? equipo.tipo : 4);
    const a = municion[slot];
    if (code === "KeyR" && !recarga && a.n < a.max && a.reserva) {
      recarga = catalogo[slot].recarga;
      info();
    }
  }
  function raton(b, down) {
    if (b === 0) {
      disparo = down;
      if (down) pulso = true;
    }
    if (b === 2) apunta = down;
  }
  function actualizar(dt, fase, marcha, giroX, giroY) {
    const a = municion[slot],
      m = modelos[slot];
    vainas.avanzar(dt);
    espera = Math.max(0, espera - dt);
    retroceso = Math.max(0, retroceso - dt * 9);
    let t = 0;
    if (recarga) {
      const duracion = catalogo[slot].recarga,
        previo = 1 - recarga / duracion;
      recarga = Math.max(0, recarga - dt);
      t = 1 - recarga / duracion;
      for (const [instante, sonido] of etapas)
        if (previo < instante && t >= instante) mecanismo(sonido);
      if (!recarga) {
        const n = Math.min(a.max - a.n, a.reserva);
        a.n += n;
        a.reserva -= n;
        info();
      }
    }
    const tiro =
      !recarga && !espera && a.n && (pulso || (disparo && catalogo[slot].auto));
    if (tiro) {
      a.n--;
      espera = 60 / catalogo[slot].rpm;
      retroceso = 1;
      impacto(slot, config.boca === 1);
      info();
    }
    pulso = false;
    m.flash.visible = retroceso > 0.69 && config.boca !== 1;
    const apuntando = apunta && !recarga;
    ads = damp(ads, apuntando ? 1 : 0, 25, dt);
    if (apuntando && ads > 0.992) ads = 1;
    if (!apuntando && ads < 0.008) ads = 0;
    const visor = ads > 0.8 && config.mira >= 3;
    panel.classList.toggle("scope", visor);
    panel.classList.toggle("acog", config.mira === 3);
    panel.classList.toggle("fine", config.mira === 5);
    panel.classList.toggle(
      "ads",
      ads === 1 && (config.mira === 1 || config.mira === 2),
    );
    panel.classList.toggle("dot", config.mira === 2);
    panel.classList.toggle("iron", ads === 1 && config.mira === 0);
    panel.classList.toggle("loading", recarga > 0);
    m.arma.visible = !visor;

    const inv = 1 / Math.max(0.001, dt);
    swayX = damp(swayX, clamp(giroX * inv, -5, 5), 11, dt);
    swayY = damp(swayY, clamp(giroY * inv, -5, 5), 11, dt);
    const carga = smoothstep(t, 0, 0.15) - smoothstep(t, 0.87, 1);
    const libre = (1 - ads) * (1 - carga);
    const x = 0.015 * Math.sin(fase) * marcha + 0.005 * swayX;
    const y = 0.011 * Math.cos(fase * 2) * marcha - 0.004 * swayY;
    // Con ADS completo, el centro del cristal local (0, altura) está en el eje -Z.
    // El balanceo al apuntar pivota alrededor de la mira.
    const altura = slot === 4 ? 0.05 : config.mira === 0 ? 0.09 : 0.105;
    const patada = (retroceso * stats.retroceso) / 58;
    const pulsoManos = (100 - stats.estabilidad) / 40;
    Object.assign(estado, {
      ads,
      recarga: t,
      retroceso: patada,
      disparando: m.flash.visible,
      estabilidad: stats.estabilidad,
    });
    m.arma.position.set(
      (0.169 + x) * libre + 0.139 * carga,
      (-0.153 + y) * libre - altura * ads + 0.035 * carga,
      -0.494 - 0.106 * carga + 0.034 * patada,
    );
    m.arma.rotation.set(
      (0.055 + 0.071 * patada - 0.007 * swayY) * libre + 0.1 * carga,
      (0.222 - 0.009 * swayX) * libre + 0.76 * carga,
      (0.014 * Math.sin(fase) * marcha + 0.009 * swayX + 0.019 * patada) *
        libre -
        0.63 * carga,
      "YXZ",
    );
    animarRecarga(m, t, catalogo[slot].base);
    if (!recarga) {
      m.palanca.position.z += retroceso * 0.028;

      m.derecha.rotation.x = -Math.PI / 2 - 0.16 + 0.067 * patada;
      const giro = ads * 0.012 * pulsoManos * marcha * Math.sin(fase);
      m.arma.rotation.z += giro;
      m.arma.position.x += altura * Math.sin(giro);
      m.arma.position.y += altura * (1 - Math.cos(giro));
    }
    izquierdo(m.izquierda, !visor);
    derecho(m.derecha, !visor);
    if (tiro && !visor) vainas.expulsar(m.arma, catalogo[slot].base);
    return apuntando ? stats.fov : 74;
  }
  const lente = panel.querySelector("#optic");
  let fovAnterior = 0;
  function dibujar(renderer, camera) {
    // Escala angular de las divisiones en el plano focal.
    if (panel.classList.contains("scope") && camera.fov !== fovAnterior) {
      fovAnterior = camera.fov;
      const radio = 1000 * Math.tan((camera.fov * Math.PI) / 360);
      lente.setAttribute(
        "viewBox",
        [-radio, -radio, 2 * radio, 2 * radio].join(" "),
      );
    }
    if (panel.classList.contains("scope")) return;
    if (cam.aspect !== camera.aspect) {
      cam.aspect = camera.aspect;
      cam.updateProjectionMatrix();
    }
    renderer.autoClear = false;
    renderer.clearDepth();
    renderer.render(escena, cam);
    renderer.autoClear = true;
  }
  return {
    iniciar,
    tecla,
    raton,
    actualizar,
    dibujar,
    estado,
    get apuntando() {
      return apunta && !recarga;
    },
  };
}
