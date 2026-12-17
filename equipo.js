export const roles = ["Asalto", "Médico", "Ingeniero", "Francotirador"];
export const armas = ["M4A1", "MP5", "SCAR-L", "M24", "P9"];
export const capacidad = [30, 30, 30, 5, 15];
export const miras = ["Hierro", "Holográfica", "Punto rojo", "Telescópica ×6"];
export const bocas = ["Estándar", "Silenciador", "Freno de boca"];
export const agarres = ["Sin empuñadura", "Vertical", "Angular"];
export const secundaria = { tipo: 4, mira: 0, boca: 0, agarre: 0 };
export function inicial(tipo) {
  return { tipo, mira: [1, 2, 1, 3][tipo], boca: 0, agarre: 0 };
}
export function estadisticas({ tipo, mira, boca, agarre }) {
  const zoom = [1.3, 1.55, 1.4, 6][mira];
  const retroceso =
    [54, 38, 64, 89, 47][tipo] *
    (boca === 2 ? 0.66 : 1) *
    (agarre === 1 ? 0.89 : 1);
  const estabilidad = [63, 67, 60, 73, 52][tipo] + [0, 13, 20][agarre];
  const ruido = boca === 1 ? 26 : 100;
  return {
    zoom,
    retroceso,
    estabilidad,
    ruido,
    fov: (360 / Math.PI) * Math.atan(Math.tan((74 * Math.PI) / 360) / zoom),
  };
}
