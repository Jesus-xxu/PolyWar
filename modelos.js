import { agrupar, grupo } from "./graficos.js";
import { catalogo } from "./equipo.js";
import * as T from "three";
const cilindro = new T.CylinderGeometry(1, 1, 1, 12);
const lente = new T.MeshBasicMaterial({
  color: 0x75dadb,
  transparent: true,
  opacity: 0.115,
  depthWrite: false,
});
// El eje -Z apunta hacia la boca del cañón.
export function crearArma(id, mesh) {
  const {
    base: tipo,
    largo,
    color: acabado,
    familia,
    curva,
    nombre,
  } = catalogo[id];
  const apoyoLigero = familia === 3,
    compacto = familia === 1;
  const esqueleto = ["G36C", "PP-19", "MP5", "Honey Badger", "Vector"].includes(
    nombre,
  );
  const madera = ["AK-74", "RPK-74"].includes(nombre);
  const cajaMunicion = nombre === "M249";
  const guarda = largo * (tipo === 3 ? 0.54 : compacto ? 0.79 : 0.755);

  const arma = new T.Group();
  const metal = 0x303639,
    negro = 0x161b20,
    gris = 0x596063;
  let padre = arma;
  const pieza = (...args) => mesh(padre, ...args);
  const miras = [],
    bocas = [],
    empunaduras = [];
  const apoyoZ = -Math.min(guarda - 0.045, 0.255);
  arma.userData.apoyoZ = apoyoZ;
  function opcion(lista) {
    padre = grupo(arma);
    lista.push(padre);
    padre.visible = lista.length === 1;
  }
  const tubo = (color, y, z, r, len) => {
    const p = pieza(color, 0, y, z, r, r, len, cilindro);
    p.scale.set(r, len, r);
    p.rotation.x = Math.PI / 2;
    return p;
  };
  const pistola = tipo === 4;
  // Dos cajones, brocal, guardamonte, pasadores y ventana de expulsión.
  const recubrimiento = madera ? 0x804a2a : acabado;
  pieza(acabado, 0, 0.016, 0, 0.066, 0.051, pistola ? 0.192 : 0.266);
  pieza(
    tipo === 2 ? 0x635740 : metal,
    0,
    -0.026,
    0,
    0.061,
    0.037,
    pistola ? 0.169 : 0.24,
  );
  if (!pistola) {
    pieza(acabado, 0, -0.055, -0.081, 0.069, 0.041, 0.093).rotation.x = 0.055;
    pieza(negro, 0, 0.043, 0, 0.053, 0.008, 0.252);
    for (let i = 0; i < 16; i++)
      pieza(gris, 0, 0.05, 0.12 - i * 0.015, 0.058, 0.008, 0.009);
    for (const lado of [-1, 1]) {
      pieza(negro, 0.034 * lado, 0.004, -0.01, 0.004, 0.016, 0.107);
      pieza(gris, 0.037 * lado, 0.003, -0.006, 0.002, 0.009, 0.073);
      for (const z of [-0.095, 0.055, 0.091])
        pieza(gris, 0.032 * lado, -0.024, z, 0.005, 0.009, 0.009);
      pieza(negro, 0.033 * lado, -0.023, 0.02, 0.007, 0.012, 0.035).rotation.x =
        0.37;
    }
    pieza(negro, 0, -0.056, -0.001, 0.012, 0.035, 0.012).rotation.x = -0.3;
    if (nombre === "Vector") {
      pieza(acabado, 0, -0.081, -0.027, 0.076, 0.135, 0.072).rotation.x = 0.3;
      pieza(negro, 0, -0.145, -0.011, 0.078, 0.025, 0.077);
    }
  }
  pieza(negro, 0, -0.099, 0.063, 0.05, 0.131, 0.059).rotation.x = -0.22;
  pieza(metal, 0, -0.084, 0.004, 0.022, 0.009, 0.078);
  pieza(gris, 0, -0.075, -0.03, 0.021, 0.021, 0.009).rotation.x = 0.45;
  pieza(negro, 0, -0.063, 0.012, 0.009, 0.029, 0.011).rotation.x = 0.43;
  pieza(negro, 0, -0.051, -0.035, 0.024, 0.036, 0.012);
  pieza(negro, -0.034, 0.008, -0.012, 0.006, 0.026, 0.08);
  for (let i = 0; i < 6; i++)
    pieza(gris, -0.035, 0.005, 0.046 + i * 0.009, 0.004, 0.04, 0.003);
  const culata = grupo(arma);
  if (pistola) {
    for (const lado of [-1, 1])
      pieza(negro, lado * 0.017, 0.05, 0.08, 0.012, 0.018, 0.019);
    pieza(0xffa143, 0, 0.05, -0.08, 0.008, 0.02, 0.01);
  } else {
    padre = culata;
    const stock = compacto ? 0.334 : 0.392;
    const largoCulata = stock - 0.135;
    if (esqueleto) {
      pieza(
        acabado,
        0,
        0.019,
        0.135 + largoCulata / 2,
        0.043,
        0.032,
        largoCulata,
      );
      pieza(
        metal,
        0,
        -0.045,
        0.135 + largoCulata / 2,
        0.038,
        0.025,
        largoCulata * 1.08,
      ).rotation.x = 0.4;
      pieza(acabado, 0, -0.034, stock - 0.029, 0.052, 0.127, 0.055);
      pieza(negro, 0, -0.003, 0.146, 0.068, 0.087, 0.044);
      pieza(metal, 0, -0.009, stock - 0.075, 0.039, 0.088, 0.018).rotation.x =
        -0.245;
    } else {
      tubo(negro, 0, 0.211, 0.021, 0.175);
      for (let j = 0; j < 4; j++)
        tubo(gris, 0, 0.156 + j * 0.012, 0.022, 0.004);
      pieza(recubrimiento, 0, 0.004, 0.304, 0.062, 0.061, 0.17);
      pieza(recubrimiento, 0, -0.037, 0.333, 0.061, 0.066, 0.114).rotation.x =
        0.37;
      pieza(negro, 0, -0.032, 0.373, 0.065, 0.13, 0.035);
      pieza(negro, 0, 0.033, 0.304, 0.065, 0.015, 0.12);
      pieza(gris, 0, -0.033, 0.255, 0.045, 0.016, 0.063).rotation.x = -0.23;
    }
    pieza(negro, 0, -0.032, stock, 0.069, 0.15, 0.022);
    for (const lado of [-1, 1]) {
      pieza(negro, lado * 0.028, -0.02, stock - 0.017, 0.009, 0.021, 0.027);
      pieza(gris, lado * 0.033, -0.021, stock - 0.017, 0.003, 0.007, 0.008);
    }
    agrupar(culata);
    padre = arma;
    tubo(negro, 0, 0.154, 0.019, 0.094);
    for (let i = 0; i < 5; i++)
      pieza(
        nombre === "PP-19" ? 0xadaeaa : metal,
        0,
        -0.085 - i * 0.015,
        0.052 + i * 0.003,
        0.056,
        0.008,
        0.077,
      ).rotation.x = -0.2;
    tubo(metal, 0, -largo / 2, 0.015, largo);
    tubo(gris, 0, -largo + 0.055, 0.018, 0.019);
    const guard = guarda;
    // Los nervios dejan ventanas reales a ambos lados del cañón.
    const largoCubierta = guard - 0.12;
    const medio = -(guard + 0.12) / 2;
    pieza(recubrimiento, 0, 0.025, medio, 0.067, 0.024, largoCubierta);
    pieza(recubrimiento, 0, -0.026, medio, 0.067, 0.024, largoCubierta);
    if (nombre === "PP-19") {
      pieza(0x343638, 0, -0.013, medio, 0.071, 0.044, largoCubierta);
      for (let i = 0; i < 6; i++)
        pieza(gris, -0.037, -0.011, -0.134 - i * 0.022, 0.011, 0.041, 0.013);
      pieza(0x5d6250, -0.036, 0.021, -0.013, 0.006, 0.025, 0.152);
      for (const z of [-0.094, -0.02, 0.063])
        pieza(negro, -0.04, 0.021, z, 0.007, 0.032, 0.007).rotation.x = -0.19;
    }
    const ventanas = Math.max(3, Math.round(largoCubierta / 0.038));
    for (let i = 0; i <= ventanas; i++) {
      pieza(
        recubrimiento,
        0,
        0,
        -0.12 - (largoCubierta * i) / ventanas,
        0.067,
        0.039,
        0.014,
      );
    }
    pieza(negro, 0, 0.04, medio, 0.044, 0.008, largoCubierta);
    for (let i = 0.129; i < guard; i += 0.015)
      pieza(metal, 0, 0.047, -i, 0.054, 0.009, 0.009);
    for (let i = 0.14; i < guard - 0.015; i += 0.026)
      pieza(negro, 0, -0.041, -i, 0.053, 0.008, 0.017);
    pieza(metal, 0, 0, -guard, 0.072, 0.084, 0.022);
    if (apoyoLigero || tipo === 3) {
      for (const lado of [-1, 1]) {
        pieza(
          negro,
          lado * 0.042,
          -0.058,
          -guard + 0.058,
          0.016,
          0.017,
          0.19,
        ).rotation.x = 0.12;
        pieza(gris, lado * 0.042, -0.065, -guard + 0.14, 0.022, 0.026, 0.022);
      }
    }
    if (apoyoLigero) {
      pieza(metal, 0, 0.069, -0.114, 0.022, 0.02, 0.153);
      for (const z of [-0.18, -0.048])
        pieza(negro, 0, 0.054, z, 0.022, 0.057, 0.015);
    }
    opcion(miras);
    for (const lado of [-1, 1])
      pieza(negro, lado * 0.016, 0.074, 0.089, 0.012, 0.042, 0.019);
    pieza(metal, 0, 0.064, -guard + 0.014, 0.012, 0.041, 0.017);
    pieza(0xffae59, 0, 0.0865, -guard + 0.014, 0.006, 0.007, 0.012);
    opcion(miras);
    pieza(metal, 0, 0.056, 0.005, 0.071, 0.022, 0.112);
    for (const lado of [-1, 1]) {
      pieza(negro, lado * 0.047, 0.103, 0.033, 0.01, 0.082, 0.054);
      pieza(gris, lado * 0.05, 0.092, 0.036, 0.005, 0.049, 0.031);
      pieza(negro, lado * 0.038, 0.14, 0.033, 0.01, 0.028, 0.054).rotation.z =
        lado * 0.75;
      pieza(negro, lado * 0.018, 0.058, 0.061, 0.022, 0.016, 0.007);
    }
    pieza(negro, 0, 0.15, 0.033, 0.066, 0.01, 0.054);
    pieza(0x80bbbb, 0, 0.105, 0.03, 0.087, 0.079, 0.001).material = lente;
    opcion(miras);
    pieza(negro, 0, 0.066, 0.015, 0.047, 0.03, 0.08);
    const aro = pieza(
      negro,
      0,
      0.105,
      0.027,
      1,
      1,
      1,
      new T.CylinderGeometry(0.04, 0.04, 0.082, 24, 1, true),
    );
    aro.rotation.x = Math.PI / 2;
    aro.material = new T.MeshLambertMaterial({
      color: negro,
      side: T.DoubleSide,
      flatShading: true,
    });
    for (const z of [-0.014, 0.068])
      pieza(
        metal,
        0,
        0.105,
        z,
        1,
        1,
        1,
        new T.TorusGeometry(0.04, 0.004, 6, 28),
      );
    tubo(0x76cfdf, 0.105, 0.022, 0.04, 0.001).material = lente;
    pieza(metal, 0.04, 0.105, 0.02, 0.026, 0.03, 0.035);
    pieza(gris, 0, 0.149, 0.014, 0.025, 0.012, 0.029);
    for (const aumento of [4, 6, 8]) {
      opcion(miras);
      const extension = aumento === 4 ? 0.077 : aumento === 6 ? 0.139 : 0.17;
      for (const z of [-0.053, 0.062])
        pieza(negro, 0, 0.065, z, 0.046, 0.048, 0.025);
      tubo(negro, 0.105, 0, 0.024, extension * 2);
      for (const z of [-extension, extension]) {
        tubo(metal, 0.105, z, 0.039, 0.081);
        for (const s of [-1, 1])
          tubo(negro, 0.105, z + s * 0.031, 0.041, 0.011);
      }
      tubo(0x254b50, 0.105, extension + 0.041, 0.033, 0.003);
      pieza(negro, 0, 0.136, 0, 0.038, 0.042, 0.038);
      pieza(gris, -0.036, 0.105, 0.005, 0.023, 0.036, 0.037);
      if (aumento === 4) pieza(metal, 0, 0.147, -0.021, 0.016, 0.009, 0.121);
    }
    opcion(bocas);
    tubo(negro, 0, -largo, 0.021, 0.065);
    opcion(bocas);
    tubo(negro, 0, -largo - 0.079, 0.033, 0.193);
    for (const d of [0, 0.013, 0.147, 0.16])
      tubo(metal, 0, -largo - d, 0.035, 0.009);
    opcion(bocas);
    tubo(gris, 0, -largo - 0.028, 0.026, 0.102);
    for (const d of [0, 0.026, 0.052])
      pieza(negro, 0, 0, -largo - d, 0.055, 0.025, 0.014);
    opcion(empunaduras);
    opcion(empunaduras);
    pieza(metal, 0, -0.049, apoyoZ, 0.048, 0.028, 0.084);
    pieza(negro, 0, -0.117, apoyoZ, 0.036, 0.142, 0.044);
    for (let i = 0; i < 6; i++)
      pieza(gris, 0, -0.082 - i * 0.017, apoyoZ, 0.038, 0.005, 0.046);
    opcion(empunaduras);
    pieza(negro, 0, -0.051, apoyoZ, 0.05, 0.028, 0.134);
    pieza(metal, 0, -0.085, apoyoZ, 0.045, 0.045, 0.124).rotation.x = 0.56;
    pieza(negro, 0, -0.09, apoyoZ + 0.041, 0.047, 0.068, 0.036);
    for (const opcion of [...miras, ...bocas, ...empunaduras]) agrupar(opcion);
    padre = arma;
  }
  function configurar(config) {
    culata.position.z = ((config.culata ?? 1) - 1) * 0.038;
    for (const [lista, seleccion] of [
      [miras, config.mira],
      [bocas, config.boca],
      [empunaduras, config.agarre],
    ]) {
      lista.forEach((g, i) => (g.visible = i === seleccion));
    }
  }
  if (tipo === 0) {
    tubo(gris, 0, -0.425, 0.021, 0.018);
  } else if (tipo === 1) {
    tubo(gris, 0.033, -0.197, 0.013, 0.152);
  } else if (tipo === 2) {
    pieza(acabado, 0, 0.027, 0.298, 0.072, 0.041, 0.146);
  }
  agrupar(arma);
  const flash = pieza(0xffcf60, 0, 0, -largo - 0.075, 0.07, 0.07, 0.15);
  flash.material = new T.MeshBasicMaterial({ color: 0xffce62 });
  flash.visible = false;
  // Las piezas móviles conservan ejes locales incluso cuando gira el arma.

  const alto =
    nombre === "RPK-74"
      ? 0.234
      : compacto
        ? 0.197
        : tipo === 3
          ? 0.102
          : pistola
            ? 0.056
            : 0.166;
  const ancho = compacto ? 0.033 : 0.048;
  const anclaje = new T.Vector3(
    0,
    pistola ? -0.114 : -0.046,
    pistola ? 0.062 : -0.081,
  );
  const cargador = grupo(arma);
  cargador.position.copy(anclaje);
  if (cajaMunicion) {
    mesh(cargador, 0x576043, 0, -0.081, 0, 0.166, 0.153, 0.122);
    mesh(cargador, negro, 0, -0.024, 0, 0.173, 0.024, 0.127);
    for (const z of [-0.047, 0.047])
      mesh(cargador, metal, 0, -0.087, z, 0.171, 0.14, 0.01);
    for (let i = 0; i < 7; i++)
      mesh(
        cargador,
        0xb39a5a,
        -0.052 - i * 0.009,
        0.014 - i * i * 0.0014,
        0,
        0.008,
        0.01,
        0.061,
      );
  } else {
    const piezas = curva ? 8 : 1;
    const fondo = compacto ? 0.046 : 0.069;
    let y = 0,
      z = 0;
    for (let i = 0; i < piezas; i++) {
      const angulo = pistola ? -0.22 : (curva * (i + 0.5)) / piezas;
      const dy = (Math.cos(angulo) * alto) / piezas,
        dz = (Math.sin(angulo) * alto) / piezas;
      mesh(
        cargador,
        metal,
        0,
        y - dy / 2,
        z - dz / 2,
        ancho,
        alto / piezas + 0.005,
        fondo,
      ).rotation.x = angulo;
      for (const d of [-0.22, 0.18])
        mesh(
          cargador,
          negro,
          0,
          y - dy / 2,
          z - dz / 2 + d * fondo,
          ancho + 0.003,
          alto / piezas + 0.002,
          0.005,
        ).rotation.x = angulo;
      y -= dy;
      z -= dz;
    }
    mesh(
      cargador,
      negro,
      0,
      y,
      z,
      ancho + 0.006,
      0.014,
      fondo + 0.004,
    ).rotation.x = curva;
  }
  agrupar(cargador);
  const cartucho = mesh(
    cargador,
    0xd7a245,
    0,
    0.001,
    0,
    0.008,
    0.051,
    0.008,
    new T.CylinderGeometry(1, 1, 1, 8),
  );
  cartucho.rotation.x = Math.PI / 2;
  cartucho.visible = false;
  const palanca = new T.Group();
  const origen = new T.Vector3(
    ...[
      [-0.041, 0.033, 0.124],
      [-0.054, 0.032, -0.164],
      [-0.062, 0.019, -0.082],
      [0.069, 0.012, 0.067],
      [0, 0.018, 0.063],
    ][tipo],
  );
  arma.add(palanca);
  palanca.position.copy(origen);
  mesh(palanca, gris, 0, 0, 0, pistola ? 0.074 : 0.06, 0.016, 0.018);
  mesh(
    palanca,
    negro,
    tipo === 3 ? 0.016 : -0.015,
    0,
    0,
    0.024,
    tipo === 0 ? 0.014 : 0.025,
    0.028,
  );
  if (tipo === 0)
    for (const z of [-0.007, 0, 0.007])
      mesh(palanca, gris, -0.019, 0.007, z, 0.019, 0.002, 0.003);

  return {
    arma,
    flash,
    cargador,
    cartucho,
    anclaje,
    alto,
    palanca,
    origen,
    configurar,
    apoyoZ,
    largo,
  };
}
