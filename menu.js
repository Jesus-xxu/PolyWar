import {
  inicial,
  roles,
  estadisticas,
  armas,
  miras,
  agarres,
  bocas,
} from "./equipo.js";
import { beep } from "./sonido.js";
const $ = (s) => document.querySelector(s);
const iconos = [
  "M2 11L12 3 22 11V16L12 8 2 16ZM2 19L12 11 22 19V23L12 16 2 23Z",
  "M8 2H16V8H22V16H16V22H8V16H2V8H8Z",
  "M21 4L16 9 13 6 18 1Q8 0 9 10L1 18 6 23 14 15Q24 16 21 4Z",
  "M11 0H13V24H11ZM0 11H24V13H0Z",
];
export function menu() {
  const equipos = roles.map((_, i) => inicial(i));
  const vista = {
    clase: 0,
    armeria: false,
    giro: 0,
    get equipo() {
      return equipos[this.clase];
    },
  };
  const botones = roles.map((nombre, i) => {
    const icono = iconos[i];
    const boton = document.createElement("button");
    boton.innerHTML =
      '<svg viewBox="0 0 24 24"><path d="' +
      icono +
      '"/></svg><b>' +
      nombre +
      "<em></em></b><i>0" +
      (i + 1) +
      "</i>";
    boton.onclick = () => {
      vista.clase = i;
      vista.giro = 0;
      actualizar();
      beep(460 + i * 45);
    };
    $("#roles").append(boton);
    return boton;
  });
  const campos = [
    ["tipo", "Arma principal", armas.slice(0, 4)],
    ["mira", "Mira", miras],
    ["boca", "Boca de cañón", bocas],
    ["agarre", "Empuñadura", agarres],
  ];
  for (const [clave, nombre, lista] of campos) {
    const label = document.createElement("label");
    label.textContent = nombre;
    const sel = document.createElement("select");
    sel.id = clave;
    lista.forEach((texto, i) => sel.add(new Option(texto, i)));
    sel.onchange = () => {
      equipos[vista.clase] = { ...vista.equipo, [clave]: +sel.value };
      actualizar();
      beep(500);
    };
    label.append(sel);
    $("#choices").append(label);
  }
  function actualizar() {
    const { armeria, clase, equipo } = vista;
    botones.forEach((b, i) => {
      b.setAttribute("aria-pressed", i === clase);
      b.querySelector("em").textContent = armas[equipos[i].tipo];
    });
    $("#roles").hidden = armeria;
    $("#choices").hidden =
      $("#stats").hidden =
      $("#weaponName").hidden =
        !armeria;
    $("#play").setAttribute("aria-selected", !armeria);
    $("#armory").setAttribute("aria-selected", armeria);
    $("#eyebrow").textContent = armeria
      ? "02　/　" + roles[clase].toUpperCase()
      : "01　/　SELECCIÓN DE CLASE";
    $("#title").textContent = armeria ? "ARMERÍA" : "DESPLIEGUE";
    $("#summary").textContent =
      roles[clase].toUpperCase() + "　 /　 " + armas[equipo.tipo];
    $("#weaponName").textContent = armas[equipo.tipo];
    for (const [id] of campos) $("#" + id).value = equipo[id];
    const { zoom, retroceso, estabilidad, ruido } = estadisticas(equipo);
    $("#stats").innerHTML = [
      ["AUMENTO", (zoom * 100) / 6, zoom + "×"],
      ["ESTABILIDAD", estabilidad],
      ["RETROCESO", retroceso],
      ["RUIDO", ruido],
    ]
      .map(
        ([nombre, valor, texto]) =>
          '<div><div class="labels">' +
          nombre +
          "<span>" +
          (texto || Math.round(valor)) +
          '</span></div><div class="meter"><div style="width:' +
          valor +
          '%"></div></div></div>',
      )
      .join("");
  }
  for (const [i, id] of ["#play", "#armory"].entries()) {
    $(id).onclick = () => {
      vista.armeria = !!i;
      vista.giro = 0;
      actualizar();
      beep(540);
    };
    $(id).onkeydown = (e) => {
      if (["ArrowRight", "ArrowLeft"].includes(e.code)) {
        const otro = $(i ? "#play" : "#armory");
        otro.focus();
        otro.click();
      }
    };
  }
  const preview = $("#preview");
  let ultimo = performance.now(),
    x = 0;
  preview.onpointerdown = (e) => {
    x = e.clientX;
    preview.setPointerCapture(e.pointerId);
  };
  preview.onpointermove = (e) => {
    if (preview.hasPointerCapture(e.pointerId)) {
      vista.giro += (e.clientX - x) * 0.012;
      x = e.clientX;
      ultimo = performance.now();
    }
  };
  vista.actualizar = (dt) => {
    if (performance.now() - ultimo > 2400 && !vista.armeria)
      vista.giro += dt * 0.39;
  };
  vista.atajo = (tecla) => {
    if (!vista.armeria && /^[1-4]$/.test(tecla))
      botones[Number(tecla) - 1].click();
  };
  actualizar();
  return vista;
}
