import * as T from "three";

// El eje -Z apunta hacia la boca del cañón.
export function crearArma(tipo, mesh) {
  const arma = new T.Group();
  const metal = 0x303639,
    negro = 0x161b20,
    gris = 0x596063;
  const acabado = [metal, negro, 0xac8959, 0x575e42, metal][tipo];
  const largo = [0.49, 0.31, 0.46, 0.68, 0.17][tipo];
  const pieza = (...args) => mesh(arma, ...args);
  const tubo = (color, y, z, r, len) => {
    const p = pieza(
      color,
      0,
      y,
      z,
      r,
      r,
      len,
      new T.CylinderGeometry(1, 1, 1, 12),
    );
    p.scale.set(r, len, r);
    p.rotation.x = Math.PI / 2;
    return p;
  };
  const pistola = tipo === 4;
  pieza(acabado, 0, 0, 0, 0.067, 0.083, pistola ? 0.19 : 0.27);
  pieza(negro, 0, -0.09, 0.052, 0.053, 0.14, 0.073).rotation.x = -0.22;
  pieza(gris, 0, -0.065, -0.006, 0.026, 0.012, 0.068);
  pieza(negro, 0, -0.051, -0.035, 0.024, 0.036, 0.012);
  pieza(negro, -0.034, 0.008, -0.012, 0.006, 0.026, 0.08);
  for (let i = 0; i < 6; i++)
    pieza(gris, -0.035, 0.005, 0.046 + i * 0.009, 0.004, 0.04, 0.003);
  if (pistola) {
    pieza(negro, 0, 0.05, 0.08, 0.046, 0.018, 0.019);
    pieza(0xffa143, 0, 0.05, -0.08, 0.008, 0.02, 0.01);
  } else {
    tubo(negro, 0, 0.23, 0.024, 0.24);
    pieza(acabado, 0, -0.018, 0.31, 0.066, 0.103, 0.17);
    pieza(negro, 0, -0.027, 0.397, 0.074, 0.132, 0.023);
    tubo(metal, 0, -largo / 2, 0.017, largo);
    tubo(negro, 0, -largo, 0.024, 0.074);
    const guard = largo * (tipo === 3 ? 0.48 : 0.77);
    pieza(acabado, 0, 0, -guard / 2, 0.075, 0.082, guard);
    for (let i = 0; i < guard / 0.019; i++) {
      pieza(negro, 0, 0.044, -i * 0.019, 0.056, 0.012, 0.012);
      pieza(negro, -0.038, 0, -i * 0.019, 0.003, 0.017, 0.012);
    }
    pieza(
      negro,
      0,
      -0.098,
      -0.081,
      tipo === 1 ? 0.032 : 0.052,
      tipo === 3 ? 0.06 : 0.17,
      0.078,
    ).rotation.x = 0.17;
    pieza(metal, 0, 0.05, 0.01, 0.055, 0.025, 0.16);
    if (tipo === 3) {
      tubo(negro, 0.092, 0, 0.031, 0.28);
      for (const z of [-0.14, 0.13]) tubo(metal, 0.092, z, 0.044, 0.078);
      tubo(0x23546a, 0.092, 0.17, 0.036, 0.004);
      pieza(negro, 0, 0.128, 0, 0.04, 0.042, 0.04);
    } else {
      for (const s of [-1, 1])
        pieza(metal, s * 0.034, 0.092, 0.026, 0.009, 0.071, 0.045);
      pieza(metal, 0, 0.128, 0.026, 0.077, 0.009, 0.045);
      const punto = pieza(0xff3010, 0, 0.092, 0.026, 0.004, 0.004, 0.003);
      punto.material = new T.MeshBasicMaterial({ color: 0xff3010 });
      const cristal = pieza(0x66ceec, 0, 0.092, 0.022, 0.059, 0.062, 0.001);
      cristal.material = new T.MeshBasicMaterial({
        color: 0x66ceec,
        transparent: true,
        opacity: 0.13,
        depthWrite: false,
      });
    }
  }
  if (tipo === 0) {
    tubo(gris, 0, -0.425, 0.021, 0.018);
    pieza(negro, 0, 0.044, -0.394, 0.016, 0.088, 0.031);
  } else if (tipo === 1) {
    tubo(gris, 0.033, -0.197, 0.013, 0.152);
    pieza(negro, -0.042, 0.031, -0.164, 0.048, 0.02, 0.022);
    pieza(negro, 0, -0.184, -0.111, 0.033, 0.061, 0.075).rotation.x = 0.42;
  } else if (tipo === 2) {
    pieza(acabado, 0, 0.027, 0.298, 0.072, 0.041, 0.146);
    pieza(negro, -0.058, 0.019, -0.082, 0.061, 0.02, 0.015);
  } else if (tipo === 3) {
    pieza(gris, 0.052, 0.016, 0.067, 0.059, 0.013, 0.014).rotation.z = -0.6;
    pieza(negro, 0.08, -0.003, 0.067, 0.026, 0.026, 0.026);
  }
  // Dibujar los dientes del raíl y las ranuras en lotes.
  for (const material of new Set(arma.children.map((p) => p.material))) {
    const partes = arma.children.filter(
      (p) => p.material === material && p.geometry.type === "BoxGeometry",
    );
    if (partes.length < 4) continue;
    const lote = new T.InstancedMesh(
      partes[0].geometry,
      material,
      partes.length,
    );
    partes.forEach((p, i) => {
      p.updateMatrix();
      lote.setMatrixAt(i, p.matrix);
      arma.remove(p);
    });
    arma.add(lote);
  }
  const flash = pieza(0xffcf60, 0, 0, -largo - 0.075, 0.07, 0.07, 0.15);
  flash.material = new T.MeshBasicMaterial({ color: 0xffce62 });
  flash.visible = false;
  return { arma, flash };
}

export function arsenal(mesh, roles, hud, impacto) {
  const escena = new T.Scene(),
    cam = new T.PerspectiveCamera(61, 1, 0.01, 4);
  const luz = new T.DirectionalLight(0xffebce, 2.3);
  luz.position.set(-3, 5, 2);
  escena.add(luz, new T.HemisphereLight(0xe0f4ff, 0xb6a78c, 1.7));
  const modelos = Array.from({ length: 5 }, (_, i) => {
    const m = crearArma(i, mesh);
    escena.add(m.arma);
    const mano = (...args) => mesh(m.arma, ...args);
    mano(0x252924, 0, -0.113, 0.074, 0.099, 0.102, 0.116);
    mano(0x606341, 0.098, -0.19, 0.16, 0.13, 0.13, 0.31).rotation.y = 0.64;
    if (i !== 4) {
      const z = i === 1 ? -0.16 : -0.235;
      mano(0x242a26, 0, -0.056, z, 0.11, 0.093, 0.131);
      for (let n = 0; n < 4; n++)
        mano(
          0x494c3a,
          -0.049,
          -0.018,
          z - 0.045 + n * 0.03,
          0.03,
          0.072,
          0.025,
        );
      const brazo = mano(0x646346, -0.16, -0.18, z + 0.14, 0.128, 0.13, 0.45);
      brazo.rotation.set(0.52, -0.77, 0);
    }
    return m;
  });
  let clase,
    slot,
    municion,
    espera,
    recarga,
    retroceso,
    apunta,
    disparo,
    pulso,
    tiempo;
  function info() {
    const a = municion[slot];
    hud.textContent =
      roles[clase][0] +
      " · " +
      a.nombre +
      "  " +
      (recarga ? "RECARGANDO" : a.n + " / " + a.reserva);
  }
  function cambiar(n) {
    slot = n;
    recarga = retroceso = 0;
    disparo = pulso = apunta = false;
    modelos.forEach((m, i) => {
      m.arma.visible = i === slot;
      m.flash.visible = false;
    });
    info();
  }
  function iniciar(i) {
    clase = i;
    espera = tiempo = 0;
    municion = roles.map(([, nombre, max]) => ({
      nombre,
      max,
      n: max,
      reserva: max * 4,
    }));
    municion.push({ nombre: "P9", max: 15, n: 15, reserva: 60 });
    cambiar(i);
  }
  function tecla(code) {
    if (code === "Digit1" || code === "Digit2")
      cambiar(code === "Digit1" ? clase : 4);
    const a = municion[slot];
    if (code === "KeyR" && !recarga && a.n < a.max && a.reserva) {
      recarga = slot === 4 ? 1.1 : 1.65;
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
  function actualizar(dt, movimiento) {
    const a = municion[slot],
      m = modelos[slot];
    espera = Math.max(0, espera - dt);
    retroceso = Math.max(0, retroceso - dt * 9);
    if (recarga) {
      recarga = Math.max(0, recarga - dt);
      if (!recarga) {
        const n = Math.min(a.max - a.n, a.reserva);
        a.n += n;
        a.reserva -= n;
        info();
      }
    }
    if (!recarga && !espera && a.n && (pulso || (disparo && slot < 3))) {
      a.n--;
      espera = [0.095, 0.077, 0.115, 0.95, 0.18][slot];
      retroceso = 1;
      impacto(slot);
      info();
    }
    pulso = false;
    m.flash.visible = retroceso > 0.69;
    tiempo += dt * movimiento * 1.85;
    const ads = apunta && !recarga;
    hud.closest("aside").classList.toggle("ads", ads && slot < 3);
    m.arma.visible = !(ads && slot === 3);
    hud.closest("aside").classList.toggle("scope", ads && slot === 3);
    const altura = slot === 4 ? 0.05 : 0.092;
    m.arma.position.set(
      ads ? 0 : 0.192 + Math.sin(tiempo) * 0.007,
      ads ? -altura : -0.183 + Math.cos(tiempo * 2) * 0.005,
      -0.465 + retroceso * 0.034,
    );
    m.arma.rotation.set(retroceso * 0.044, ads ? 0 : 0.19, recarga ? -0.85 : 0);
    return ads ? (slot === 3 ? 26 : 52) : 74;
  }
  function dibujar(renderer, aspect) {
    cam.aspect = aspect;
    cam.updateProjectionMatrix();
    renderer.autoClear = false;
    renderer.clearDepth();
    renderer.render(escena, cam);
    renderer.autoClear = true;
  }
  return { iniciar, tecla, raton, actualizar, dibujar };
}
