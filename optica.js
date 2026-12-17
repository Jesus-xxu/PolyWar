import * as T from "three";

// El visor tiene su propio plano focal. Solo se dibuja la región circular
// con aumento. La cámara de juego conserva la sensibilidad y la línea de tiro.
export function optica(renderer) {
  const fondo = new T.PerspectiveCamera();
  const lente = new T.PerspectiveCamera();
  const cuadro = new T.OrthographicCamera(-1, 1, 1, -1, 0, 2);
  const capa = new T.Scene();
  const textura = new T.WebGLRenderTarget(1, 1, {
    minFilter: T.LinearFilter,
    magFilter: T.LinearFilter,
  });
  const cristal = new T.Mesh(
    new T.CircleGeometry(1, 64),
    new T.MeshBasicMaterial({
      map: textura.texture,
      depthTest: false,
      depthWrite: false,
    }),
  );
  cristal.position.z = -1;
  capa.add(cristal);
  const lienzo = renderer.domElement;
  return (escena, camara, mira) => {
    if (mira < 3) {
      renderer.render(escena, camara);
      return;
    }
    const diametro = [0.5, 0.6, 0.64][mira - 3];
    const h = lienzo.height,
      w = lienzo.width;
    const lado = Math.min(w, h) * diametro;
    const px = Math.min(704, Math.ceil(lado));
    textura.setSize(px, px);
    // El campo periférico no necesita el aumento de la lente.
    fondo.copy(camara, false);
    fondo.fov = 68;
    fondo.updateProjectionMatrix();
    renderer.render(escena, fondo);
    lente.copy(camara, false);
    lente.aspect = 1;
    lente.fov =
      (360 / Math.PI) *
      Math.atan((Math.tan((Math.PI * camara.fov) / 360) * lado) / h);
    lente.updateProjectionMatrix();
    renderer.setRenderTarget(textura);
    renderer.render(escena, lente);
    renderer.setRenderTarget(null);
    cristal.scale.set(lado / w, lado / h, 1);
    renderer.autoClear = false;
    renderer.render(capa, cuadro);
    renderer.autoClear = true;
  };
}
