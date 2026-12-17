import * as T from "three";
import { mesh, grupo, agrupar } from "./graficos.js";
import { crearArma } from "./modelos.js";

const carbon = 0x20292b,
  bota = 0x302d26,
  oliva = 0x525940,
  arena = 0xa5956b,
  costura = 0x706747;
const camuflaje = [0xc3996d, 0x516457, 0x9d805a, 0x3c4e42];
const insignias = [0xd3fc53, 0xff5450, 0xfda847, 0x76cfff];
const eje = new T.Vector3(0, 1, 0);
const v = (...a) => new T.Vector3(...a);
const caja =
  (g) =>
  (...a) =>
    mesh(g, ...a);

// Huesos con origen en una articulación, orientados al siguiente punto.
function tramo(padre, grosor, color) {
  const nodo = grupo(padre);
  const p = caja(nodo);
  p(color, 0, 0.5, 0, grosor, 1, grosor);
  p(oliva, 0, 0.24, 0, grosor * 1.04, 0.22, grosor * 1.04);
  for (let i = 0; i < 4; i++) {
    const lado = i % 2 ? 1 : -1;
    p(
      i === 1 ? 0x514c3b : 0x857a56,
      lado * grosor * 0.28,
      0.41 + i * 0.115,
      -grosor * 0.503,
      0.055,
      0.076,
      0.006,
    );
    p(
      i === 2 ? 0x978361 : 0x454c3c,
      lado * grosor * 0.5,
      0.39 + i * 0.107,
      0.02 * lado,
      0.005,
      0.084,
      0.057,
    );
  }
  agrupar(nodo);
  const direccion = v();
  return (inicio, fin) => {
    direccion.subVectors(fin, inicio);
    nodo.position.copy(inicio);
    nodo.scale.y = direccion.length() + 0.035;
    nodo.quaternion.setFromUnitVectors(eje, direccion.normalize());
  };
}

function extremidades(raiz, torso, lado, tela) {
  const muslo = tramo(raiz, 0.169, tela),
    pierna = tramo(raiz, 0.144, oliva);
  const brazo = tramo(torso, 0.143, tela),
    antebrazo = tramo(torso, 0.12, costura);
  const pie = grupo(raiz),
    rodilla = grupo(raiz),
    mano = grupo(torso),
    hombro = grupo(torso, 0.298 * lado, 0.44, 0);
  const p = caja(pie),
    r = caja(rodilla),
    m = caja(mano),
    h = caja(hombro);
  p(bota, 0, 0.091, -0.036, 0.17, 0.142, 0.275);
  p(carbon, 0, 0.031, -0.045, 0.18, 0.052, 0.303);
  p(0x544936, 0, 0.164, 0, 0.175, 0.092, 0.171);
  for (let i = 0; i < 3; i++)
    p(0x837357, 0, 0.124 + i * 0.022, -0.108 + i * 0.012, 0.124, 0.012, 0.041);
  r(carbon, 0, 0, -0.026, 0.187, 0.157, 0.17);
  r(0x464d41, 0, 0.003, -0.107, 0.144, 0.118, 0.056);
  r(0x676e5a, 0, 0.003, -0.137, 0.081, 0.074, 0.012);
  h(oliva, 0, 0.046, 0, 0.193, 0.085, 0.252);
  h(tela, 0, 0, 0, 0.178, 0.169, 0.235);
  h(carbon, lado * 0.088, 0, 0, 0.01, 0.103, 0.141);
  h(0xc5c897, lado * 0.095, 0.019, 0, 0.009, 0.018, 0.107);
  m(carbon, 0, 0, 0, 0.11, 0.107, 0.119);
  for (let i = 0; i < 4; i++)
    m(oliva, 0.043 * lado, 0.039, 0.025 * i - 0.041, 0.046, 0.054, 0.02);
  for (const g of [pie, rodilla, mano, hombro]) agrupar(g);
  const cadera = v(),
    tobillo = v(),
    codo = v(),
    destino = v(),
    puntoCarga = v();
  return (pose, arma, config, recarga) => {
    const { fase, marcha, agachado, suelo } = pose;
    const paso = lado * Math.sin(fase) * marcha;
    const alzar = Math.max(0, lado * Math.cos(fase)) * marcha;
    pie.position.set(
      lado * 0.135,
      suelo ? 0.138 * alzar : lado > 0 ? 0.18 : 0.025,
      -0.325 * paso + (suelo ? 0 : lado * 0.16),
    );
    pie.rotation.x = -0.27 * alzar;
    tobillo.copy(pie.position);
    tobillo.y += 0.15;
    cadera.set(lado * 0.126, torso.position.y, -0.002);
    rodilla.position.lerpVectors(cadera, tobillo, 0.5);
    rodilla.position.z -=
      0.087 + 0.236 * agachado + 0.124 * alzar + (suelo ? 0 : 0.14);
    rodilla.position.x += lado * 0.093 * agachado;
    muslo(cadera, rodilla.position);
    pierna(rodilla.position, tobillo);
    if (lado > 0) destino.set(0, -0.095, 0.06);
    else {
      destino.set(
        0,
        [-0.052, -0.117, -0.091][config.agarre],
        config.tipo === 4 ? 0.006 : arma.userData.apoyoZ,
      );
      const f =
        T.MathUtils.smoothstep(recarga, 0, 0.15) -
        T.MathUtils.smoothstep(recarga, 0.78, 0.98);
      destino.lerp(
        puntoCarga.set(
          -0.036,
          -0.15 - 0.22 * Math.sin(Math.PI * recarga) ** 4,
          -0.081,
        ),
        f,
      );
    }
    destino.applyQuaternion(arma.quaternion).add(arma.position);
    mano.position.copy(destino);
    mano.quaternion.copy(arma.quaternion);
    codo.lerpVectors(hombro.position, destino, 0.48);
    codo.x += lado * (0.113 + 0.043 * paso);
    codo.y -= 0.204 + 0.027 * paso;
    codo.z += 0.095;
    brazo(hombro.position, codo);
    antebrazo(codo, destino);
  };
}

export function soldado(scene, clase) {
  const raiz = grupo(scene),
    torso = grupo(raiz),
    cabeza = grupo(torso, 0, 0.705, -0.036);
  const t = caja(torso),
    c = caja(cabeza);
  const tela = camuflaje[clase];
  t(carbon, 0, 0.553, -0.014, 0.237, 0.152, 0.194);
  t(tela, 0, 0.251, 0, 0.46, 0.573, 0.301);
  t(carbon, 0, 0.029, 0, 0.5, 0.113, 0.345);
  t(oliva, 0, 0.302, 0, 0.489, 0.436, 0.373);
  t(costura, 0, 0.338, -0.201, 0.414, 0.258, 0.058);
  t(carbon, 0, 0.417, -0.236, 0.235, 0.077, 0.015);
  t(insignias[clase], 0, 0.417, -0.245, 0.17, 0.026, 0.008);
  for (let i = -1; i <= 1; i++) {
    t(0x69634c, i * 0.137, 0.219, -0.241, 0.124, 0.205, 0.109);
    t(arena, i * 0.137, 0.279, -0.248, 0.128, 0.062, 0.119);
    t(carbon, i * 0.137, 0.241, -0.31, 0.035, 0.041, 0.009);
  }
  // Mochila, correas, radio y bolsillos laterales.
  t(0x393e32, 0, 0.324, 0.262, 0.446, 0.52, 0.198);
  t(tela, 0, 0.337, 0.365, 0.395, 0.423, 0.074);
  t(costura, 0, 0.186, 0.42, 0.327, 0.122, 0.063);
  for (let i = 0; i < 3; i++)
    t(oliva, 0, 0.27 + i * 0.046, 0.409, 0.241, 0.026, 0.013);
  t(insignias[clase], 0, 0.46, 0.421, 0.128, 0.037, 0.012);
  t(carbon, -0.191, 0.622, 0.273, 0.015, 0.453, 0.017);
  t(0x353b32, 0, 0.022, 0.214, 0.278, 0.113, 0.163);
  for (const s of [-1, 1]) {
    t(arena, s * 0.176, 0.453, -0.183, 0.065, 0.216, 0.064);
    t(carbon, s * 0.176, 0.466, -0.217, 0.063, 0.038, 0.019);
    t(oliva, s * 0.253, 0.083, 0, 0.107, 0.174, 0.22);
    t(carbon, s * 0.136, 0.337, 0.407, 0.032, 0.445, 0.019);
    t(0x777658, s * 0.222, 0.262, 0.28, 0.081, 0.174, 0.128);
  }
  if (clase === 1) {
    t(0xefefde, 0, 0.367, 0.415, 0.142, 0.045, 0.013);
    t(0xefefde, 0, 0.367, 0.416, 0.045, 0.142, 0.012);
  }
  const piel = clase === 0 ? 0xeeb887 : carbon;
  c(piel, 0, -0.008, 0, 0.263, 0.303, 0.239);
  c(0x121c23, 0, 0.016, -0.116, 0.311, 0.113, 0.079);
  for (const s of [-1, 1]) {
    c(
      clase === 0 ? 0x1596a3 : 0x365660,
      s * 0.072,
      0.015,
      -0.16,
      0.127,
      0.078,
      0.02,
    ).rotation.y = -s * 0.093;
    c(0x95e9ef, s * 0.076, 0.041, -0.173, 0.092, 0.008, 0.005);
    c(0x282e27, s * 0.154, -0.005, -0.002, 0.064, 0.123, 0.117);
    c(oliva, s * 0.174, -0.009, 0, 0.044, 0.092, 0.098);
    c(carbon, s * 0.151, 0.104, 0, 0.043, 0.055, 0.208);
  }
  for (const lado of [-1, 1]) {
    c(0x383e37, lado * 0.131, -0.071, -0.062, 0.023, 0.118, 0.03).rotation.x =
      0.68;
    c(0x222c2c, lado * 0.139, 0.083, -0.035, 0.056, 0.06, 0.237);
    c(0x38483a, lado * 0.154, 0.088, 0.016, 0.039, 0.032, 0.114);
    t(carbon, lado * 0.214, 0.34, -0.215, 0.053, 0.054, 0.044);
    t(0x4a4d3f, lado * 0.204, 0.157, 0.22, 0.117, 0.175, 0.144);
    for (let i = 0; i < 3; i++)
      t(0x898066, lado * 0.12, 0.235 + i * 0.061, 0.427, 0.059, 0.028, 0.013);
  }
  c(tela, 0, 0.115, 0, 0.32, 0.112, 0.324);
  c(tela, 0, 0.188, 0.008, 0.255, 0.058, 0.258);
  c(0x373a2e, 0, 0.078, -0.136, 0.346, 0.025, 0.126);
  if (clase === 0) {
    c(0xc34223, 0, 0.126, 0, 0.329, 0.063, 0.331);
    c(0x6f241c, 0, 0.139, -0.166, 0.085, 0.035, 0.007);
    c(0xb87556, 0, -0.099, -0.121, 0.062, 0.009, 0.009);
  } else {
    c(carbon, 0, 0.149, -0.176, 0.098, 0.089, 0.052);
    c(0x59615b, 0, 0.149, -0.207, 0.072, 0.058, 0.016);
    for (let i = 0; i < 3; i++)
      c(0x424c42, 0, -0.118 + i * 0.023, -0.121, 0.142, 0.011, 0.019);
  }
  agrupar(torso);
  agrupar(cabeza);
  const lados = [-1, 1].map((l) => extremidades(raiz, torso, l, tela));
  function posar(pose, modelo, config, estado, menu = false) {
    const { agachado, inclinacion, fase, marcha, pitch } = pose;
    const { arma, flash, cargador, palanca, anclaje, origen } = modelo;
    if (arma.parent !== torso) torso.add(arma);
    const t = estado.recarga,
      golpe = estado.retroceso;
    const oscilacion = Math.sin(fase) * marcha;
    torso.position.set(
      0.1 * inclinacion,
      0.908 - 0.353 * agachado - 0.027 * Math.cos(fase * 2) * marcha,
      0,
    );
    torso.rotation.set(
      -0.14 * agachado - 0.104 * marcha,
      0.093 * oscilacion,
      -0.29 * inclinacion,
      "YXZ",
    );
    cabeza.rotation.set(pitch * 0.64, -0.08 * oscilacion, 0);
    arma.position.set(
      menu ? 0.095 : 0.161,
      0.398 - 0.067 * marcha + 0.027 * oscilacion,
      -0.364 + golpe * 0.034,
    );
    arma.rotation.set(
      (menu ? -0.178 : pitch * 0.74) - 0.105 * marcha + golpe * 0.088,
      menu ? 0.99 : 0.079 + 0.08 * marcha,
      -0.42 * Math.sin(t * Math.PI),
      "YXZ",
    );
    flash.visible = estado.disparando;
    cargador.position.copy(anclaje);
    cargador.position.y -= 0.22 * Math.sin(t * Math.PI) ** 4;
    palanca.position.copy(origen);
    palanca.position.z +=
      0.087 *
      (T.MathUtils.smoothstep(t, 0.76, 0.83) -
        T.MathUtils.smoothstep(t, 0.83, 0.89));
    for (const lado of lados) lado(pose, arma, config, t);
  }
  return { raiz, posar };
}

export function vestuario(scene) {
  const soldados = Array.from({ length: 4 }, (_, i) => soldado(scene, i));
  const modelos = [];
  const pedestal = grupo(scene);
  for (const [r, y, color] of [
    [0.87, 0.005, 0x273338],
    [0.769, 0.024, 0xd39545],
    [0.762, 0.027, 0x435054],
  ]) {
    mesh(
      pedestal,
      color,
      0,
      y,
      0,
      r,
      0.024,
      r,
      new T.CylinderGeometry(1, 1, 1, 48),
    );
  }
  const contacto = mesh(
    scene,
    0x151c1d,
    0,
    0.018,
    0,
    0.46,
    0.004,
    0.31,
    new T.CylinderGeometry(1, 1, 1, 12),
  );
  contacto.material = new T.MeshBasicMaterial({
    color: 0x131b20,
    transparent: true,
    opacity: 0.29,
    depthWrite: false,
  });
  const quieto = {
    fase: 0,
    marcha: 0,
    agachado: 0,
    suelo: true,
    inclinacion: 0,
    pitch: 0,
  };
  const reposo = { recarga: 0, retroceso: 0, disparando: false };
  let ultimo, seleccion, actual;
  function mostrar(clase, config, pose, estado, armeria, giro, aspect) {
    const menu = !pose;
    const id = config.tipo;
    const modelo = (modelos[id] ??= crearArma(id, mesh));
    const ficha = soldados[clase];
    const visible = menu || pose.tercera;
    if (ultimo !== modelo || seleccion !== config || actual !== ficha) {
      modelos.forEach((m) => (m.arma.visible = false));
      for (const s of soldados) s.raiz.visible = false;
      modelo.configurar(config);
      ultimo = modelo;
      seleccion = config;
      actual = ficha;
    }
    modelo.arma.visible = visible;
    ficha.raiz.visible = visible && !armeria;
    pedestal.visible = menu && !armeria;
    contacto.visible = visible && !menu && pose.suelo && pose.pies.y > -0.01;
    if (contacto.visible)
      contacto.position.set(pose.pies.x, pose.pies.y + 0.018, pose.pies.z);
    if (!visible) return;
    const x = aspect * 0.547;
    if (armeria) {
      const { arma } = modelo;
      if (arma.parent !== scene) scene.add(arma);
      const largo = modelo.largo + [0.036, 0.179, 0.08][config.boca];
      const escala = Math.min(2.68, (aspect * 1.57) / (largo + 0.42));
      const angulo = Math.PI / 2 + giro;
      arma.position.set(
        aspect * 0.316 + (largo - 0.39) * 0.5 * escala * Math.sin(angulo),
        1.22,
        3,
      );
      arma.rotation.set(0.075, angulo, -0.045, "ZXY");
      arma.scale.setScalar(escala);
      modelo.flash.visible = false;
      modelo.cargador.position.copy(modelo.anclaje);
      modelo.palanca.position.copy(modelo.origen);
    } else {
      modelo.arma.scale.setScalar(1);
      if (menu) {
        ficha.raiz.position.set(x, 0.036, 3);
        pedestal.position.set(x, 0, 3);
        ficha.raiz.rotation.y = Math.PI - 0.48 + giro;
      } else {
        ficha.raiz.position.copy(pose.pies);
        ficha.raiz.rotation.y = pose.yaw;
      }
      ficha.posar(pose || quieto, modelo, config, estado || reposo, menu);
    }
  }
  return { mostrar };
}
