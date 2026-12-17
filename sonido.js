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
  tono(ctx.currentTime, hz * 0.58, hz * 0.39, 0.09, 0.038);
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

function golpe(t, frecuencia, duracion, nivel) {
  const o = ctx.createOscillator();
  o.frequency.setValueAtTime(frecuencia, t);
  o.frequency.exponentialRampToValueAtTime(49, t + 0.032);
  o.frequency.exponentialRampToValueAtTime(32, t + duracion);
  o.connect(envolvente(t, duracion, nivel));
  o.start(t);
  o.stop(t + duracion);
}
function estallido(t, corte, cola, nivel) {
  const src = ctx.createBufferSource(),
    f = ctx.createBiquadFilter();
  src.buffer = ruido;
  f.type = "lowpass";
  f.Q.value = 0.65;
  f.frequency.setValueAtTime(corte, t);
  f.frequency.exponentialRampToValueAtTime(160, t + cola * 0.67);
  src.connect(f).connect(envolvente(t, cola, nivel));
  src.start(t, Math.random() * 0.38, cola);
}
function metal(t, hz, nivel) {
  banda(t, hz * 1.6, 0.041, nivel, 0.97);
  banda(t + 0.012, hz * 0.71, 0.072, nivel * 0.76, 3);
  tono(t, hz, hz * 0.88, 0.046, nivel * 0.14);
  tono(t + 0.007, hz * 1.41, hz * 1.32, 0.059, nivel * 0.07);
}
// Impulso, corte inicial, cola y retardo del mecanismo de cada modelo.
const perfiles = [
  [134, 2400, 0.22, 0.061],
  [151, 2010, 0.16, 0.05],
  [116, 1860, 0.275, 0.076],
  [100, 1610, 0.38, 0.29],
  [159, 2780, 0.175, 0.061],
];
export function disparo(tipo, silenciado = false) {
  if (!ctx) return;
  const [hz, corte, cola, retardo] = perfiles[tipo],
    t = ctx.currentTime;
  const volumen = silenciado ? 0.26 : 1;
  golpe(t, hz, cola * 0.77, 0.63 * volumen);
  estallido(t, silenciado ? 650 : corte, cola * 0.63, 1.08 * volumen);
  estallido(t + 0.008, silenciado ? 330 : 790, cola, 0.76 * volumen);
  estallido(t + 0.057, 445, cola * 0.84, 0.28 * volumen);
  metal(t + retardo, 760 + tipo * 62, silenciado ? 0.068 : 0.139);
}
export function mecanismo(fase) {
  if (!ctx) return;
  const t = ctx.currentTime;
  switch (fase) {
    case "extraer":
      metal(t, 1090, 0.27);
      banda(t + 0.033, 640, 0.18, 0.37);
      break;
    case "insertar":
      golpe(t, 175, 0.122, 0.22);
      metal(t + 0.009, 839, 0.38);
      break;
    case "tirar":
      banda(t, 1340, 0.18, 0.29, 1.8);
      metal(t + 0.087, 975, 0.24);
      break;
    case "soltar":
      metal(t, 728, 0.42);
      banda(t + 0.021, 430, 0.09, 0.31);
      break;
  }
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
