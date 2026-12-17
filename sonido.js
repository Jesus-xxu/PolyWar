// Una sola fuente de ruido compartida. Cada voz tiene su propio filtro y envolvente.
let ctx, master, ruido;
export function beep(hz) {
  if (!window.AudioContext) return;
  if (!ctx) {
    ctx = new AudioContext({ latencyHint: "interactive" });
    master = ctx.createDynamicsCompressor();
    master.threshold.value = -9;
    master.knee.value = 8;
    master.ratio.value = 6;
    master.attack.value = 0.002;
    master.release.value = 0.12;
    master.connect(ctx.destination);
    ruido = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const data = ruido.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }
  if (ctx.state === "suspended") ctx.resume();
  tono(ctx.currentTime, hz, hz, 0.11, 0.055);
}

function envolvente(t, duracion, nivel) {
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(nivel, t + 0.002);
  g.gain.exponentialRampToValueAtTime(0.0001, t + duracion);
  g.connect(master);
  return g;
}
function tono(t, inicio, fin, duracion, nivel, tipo = "sine") {
  const voz = ctx.createOscillator();
  voz.type = tipo;
  voz.frequency.setValueAtTime(inicio, t);
  voz.frequency.exponentialRampToValueAtTime(fin, t + duracion * 0.55);
  voz.connect(envolvente(t, duracion, nivel));
  voz.start(t);
  voz.stop(t + duracion);
}
function banda(t, hz, duracion, nivel, q = 0.72) {
  const src = ctx.createBufferSource(),
    filtro = ctx.createBiquadFilter();
  src.buffer = ruido;
  filtro.type = "bandpass";
  filtro.frequency.value = hz;
  filtro.Q.value = q;
  src.connect(filtro).connect(envolvente(t, duracion, nivel));
  src.start(t, Math.random() * 0.4, duracion);
}
function metal(t, hz, nivel) {
  banda(t, 3800, 0.044, nivel);
  tono(t, hz, hz * 0.94, 0.077, nivel * 0.31);
  tono(t + 0.009, hz * 1.67, hz * 1.63, 0.095, nivel * 0.14);
}

// Ataque grave, frecuencia del estallido, cola, cerrojo y retardo del mecanismo.
const perfiles = [
  [176, 3150, 0.26, 1610, 0.062],
  [215, 4300, 0.17, 2140, 0.046],
  [145, 2480, 0.32, 1360, 0.079],
  [115, 1950, 0.49, 1020, 0.27],
  [239, 3650, 0.2, 2450, 0.053],
];
export function disparo(tipo) {
  if (!ctx) return;
  const [grave, agudo, cola, cerrojo, retardo] = perfiles[tipo];
  const t = ctx.currentTime;
  tono(t, grave, grave * 0.32, cola, 0.53, "triangle");
  banda(t, agudo, 0.092, 0.68);
  banda(t + 0.006, grave * 3, cola, 0.63);
  banda(t + 0.091, agudo * 0.38, cola, 0.16);
  metal(t + retardo, cerrojo, 0.23);
  metal(t + retardo + 0.067, cerrojo * 0.87, 0.065);
}
export function mecanismo(fase) {
  if (!ctx) return;
  const t = ctx.currentTime;
  if (fase === "extraer") {
    metal(t, 2280, 0.23);
    banda(t + 0.021, 870, 0.14, 0.21);
  } else if (fase === "insertar") {
    tono(t, 264, 97, 0.095, 0.21);
    metal(t + 0.012, 1540, 0.34);
  } else if (fase === "tirar") {
    banda(t, 2700, 0.19, 0.23, 2);
    metal(t + 0.068, 1780, 0.14);
  } else metal(t, 1150, 0.33);
}
export function paso(asfalto, nivel) {
  if (!ctx) return;
  const t = ctx.currentTime,
    variacion = 0.92 + Math.random() * 0.16;
  tono(t, (asfalto ? 154 : 105) * variacion, 56, 0.13, 0.12 * nivel);
  banda(
    t,
    (asfalto ? 1240 : 460) * variacion,
    asfalto ? 0.09 : 0.18,
    0.23 * nivel,
  );
  banda(
    t + 0.037,
    asfalto ? 2200 : 3600,
    asfalto ? 0.065 : 0.21,
    (asfalto ? 0.052 : 0.12) * nivel,
  );
}
