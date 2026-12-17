import * as T from "three";

const cubo = new T.BoxGeometry();
const materiales = new Map();
const blanco = new T.MeshLambertMaterial({ flatShading: true });
export function mesh(parent, color, x, y, z, w, h, d, geometry = cubo) {
  if (!materiales.has(color))
    materiales.set(
      color,
      new T.MeshLambertMaterial({ color, flatShading: true }),
    );
  const parte = new T.Mesh(geometry, materiales.get(color));
  parte.position.set(x, y, z);
  parte.scale.set(w, h, d);
  parent.add(parte);
  return parte;
}

// Solo agrupar partes rígidas que compartan eje. Un color por instancia.
export function agrupar(grupo) {
  const lotes = new Map();
  for (const p of grupo.children) {
    if (
      !p.isMesh ||
      p.isInstancedMesh ||
      !p.material.isMeshLambertMaterial ||
      p.name
    )
      continue;
    if (!lotes.has(p.geometry)) lotes.set(p.geometry, []);
    lotes.get(p.geometry).push(p);
  }
  for (const [geo, partes] of lotes) {
    if (partes.length < 2) continue;
    const lote = new T.InstancedMesh(geo, blanco, partes.length);
    partes.forEach((p, i) => {
      p.updateMatrix();
      lote.setMatrixAt(i, p.matrix);
      lote.setColorAt(i, p.material.color);
      grupo.remove(p);
    });
    grupo.add(lote);
  }
}

export function grupo(padre, x = 0, y = 0, z = 0) {
  const g = new T.Group();
  g.position.set(x, y, z);
  padre.add(g);
  return g;
}
