import * as T from "three";
const climas = {
  bosque: {
    cielo: ["#596a79", "#f0cf99", "#a7a799"],
    niebla: 0xcdc5af,
    sol: 0xffe1af,
    ambiente: 0xd9e5f5,
    densidad: 0.025,
  },
  puerto: {
    cielo: ["#926283", "#ff9b53", "#f2ab61"],
    niebla: 0xf39c59,
    sol: 0xffab5b,
    ambiente: 0xf9b1a0,
    densidad: 0.022,
  },
  nieve: {
    cielo: ["#566574", "#c5cbc9", "#c7cacc"],
    niebla: 0xb8bfc2,
    sol: 0xe3ecff,
    ambiente: 0xe6ebef,
    densidad: 0.036,
  },
};
function fondo(colores) {
  const canvas = document.createElement("canvas");
  canvas.width = 2;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  const cielo = ctx.createLinearGradient(0, 0, 0, 256);
  cielo.addColorStop(0, colores[0]);
  cielo.addColorStop(0.48, colores[1]);
  cielo.addColorStop(1, colores[2]);
  ctx.fillStyle = cielo;
  ctx.fillRect(0, 0, 2, 256);
  const textura = new T.CanvasTexture(canvas);
  textura.colorSpace = T.SRGBColorSpace;
  return textura;
}
export function ambiente(scene, terreno, sol, hemisferio) {
  const fondos = new Map(),
    tintes = [],
    color = new T.Color();
  const suelo = new Set([
    0x858158, 0x897e5d, 0x676e6b, 0x656357, 0x9e8b66, 0xafa17a,
  ]);
  terreno.traverse((obj) => {
    if (!obj.instanceColor) return;
    for (let i = 0; i < obj.count; i++) {
      obj.getColorAt(i, color);
      const hex = color.getHex();
      if (suelo.has(hex)) tintes.push([obj, i, hex]);
    }
  });
  const particulas = new Float32Array(1800);
  for (let i = 0; i < particulas.length; i += 3) {
    particulas[i] = Math.random() * 40 - 20;
    particulas[i + 1] = Math.random() * 10;
    particulas[i + 2] = Math.random() * 48 - 22;
  }
  const geometria = new T.BufferGeometry();
  geometria.setAttribute("position", new T.BufferAttribute(particulas, 3));
  const nieve = new T.Points(
    geometria,
    new T.PointsMaterial({
      color: 0xffffff,
      size: 0.069,
      transparent: true,
      opacity: 0.74,
      depthWrite: false,
    }),
  );
  terreno.add(nieve);
  const oscuro = new T.Color(0x08090c);
  let anterior = "",
    ultimoClima;
  return (clima, armeria, interior, dt) => {
    const key = clima + armeria + interior;
    if (anterior !== key) {
      anterior = key;
      const luz = climas[clima];
      if (!fondos.has(clima)) fondos.set(clima, fondo(luz.cielo));
      scene.background = armeria ? oscuro : fondos.get(clima);
      scene.fog.color.setHex(luz.niebla);
      scene.fog.density = armeria ? 0 : luz.densidad;
      sol.color.setHex(armeria ? 0xf3f7ff : interior ? 0xc6f7fb : luz.sol);
      sol.intensity = interior ? 0.83 : armeria ? 3.9 : 2.7;
      sol.position.set(armeria ? -4 : 8, interior ? 16 : 9, armeria ? 11 : 5);
      hemisferio.color.setHex(
        armeria ? 0xd6e1ff : interior ? 0xa1d6dc : luz.ambiente,
      );
      hemisferio.groundColor.setHex(
        interior ? 0x445964 : clima === "nieve" ? 0xb4c4da : 0xa99784,
      );
      hemisferio.intensity = armeria ? 2.15 : interior ? 1.52 : 1.64;
      terreno.visible = !armeria;
      nieve.visible = clima === "nieve" && !interior;
      if (clima !== ultimoClima) {
        for (const [obj, i, hex] of tintes) {
          obj.setColorAt(
            i,
            color.setHex(
              clima === "nieve"
                ? hex === 0x676e6b
                  ? 0x9da4a3
                  : 0xe5ebe9
                : hex,
            ),
          );
          obj.instanceColor.needsUpdate = true;
        }
        ultimoClima = clima;
      }
    }
    if (nieve.visible && !armeria) {
      for (let i = 1; i < particulas.length; i += 3)
        particulas[i] =
          (particulas[i] - dt * (1.15 + (i % 5) * 0.12) + 10) % 10;
      geometria.attributes.position.needsUpdate = true;
    }
  };
}
