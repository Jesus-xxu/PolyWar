import {
  inicial,
  catalogo,
  familias,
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

  const inventario = $("#lista");
  const fichas = [];
  // Cada clase empieza por su familia recomendada, sin bloquear el resto.
  const preferidas = [0, 1, 2, 4];
  let categoria = -1;
  function elegir(id) {
    const cambio = catalogo[id].familia === 4 ? 4 : 1;
    equipos[vista.clase] = { ...vista.equipo, tipo: id, mira: cambio };
    vista.giro = 0;
    actualizar();
    beep(470);
  }
  function listar(clase) {
    categoria = clase;
    inventario.replaceChildren();
    const orden = [
      preferidas[clase],
      ...[0, 1, 2, 3, 4].filter((i) => i !== preferidas[clase]),
    ];
    for (const familia of orden) {
      const rotulo = document.createElement("h3");
      rotulo.textContent = familias[familia];
      inventario.append(rotulo);
      catalogo.forEach((f, id) => {
        if (f.familia !== familia) return;
        const b = document.createElement("button");
        b.dataset.tipo = id;
        const cañon = Math.round(72 - 80 * f.largo);
        const mag =
          f.familia === 3
            ? "M53 24H67V37H53Z"
            : "M55 23H63L" +
              (63 - 17 * f.curva) +
              " 40H" +
              (54 - 17 * f.curva) +
              "Z";
        const visor =
          f.familia === 4
            ? "M41 6H77V11H41ZM52 11H61V16H52Z"
            : "M53 10H64V15H53Z";
        b.innerHTML =
          f.nombre +
          '<svg viewBox="0 0 120 44" aria-hidden="true"><path d="M' +
          cañon +
          " 18H51V15H83V17H89L108 14V28L88 23H75L79 35H71L67 24H" +
          (cañon + 9) +
          "V21H" +
          cañon +
          "Z" +
          mag +
          visor +
          '"/></svg>';
        b.onclick = () => elegir(id);
        inventario.append(b);
        fichas[id] = b;
      });
    }
  }
  const campos = [
    ["mira", "Mira", miras],
    ["boca", "Boca de cañón", bocas],
    ["agarre", "Empuñadura", agarres],
    ["culata", "Culata", ["Corta", "Media", "Extendida"]],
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
    document.body.classList.toggle("armory", armeria);
    $("#lista").hidden = !armeria;
    if (armeria) {
      if (categoria !== clase) listar(clase);
      fichas.forEach((b, i) =>
        b.setAttribute("aria-pressed", i === equipo.tipo),
      );
      fichas[equipo.tipo].scrollIntoView({ block: "nearest" });
    }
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
    for (const [id] of campos) $("#" + id).value = equipo[id] ?? 1;
    const { zoom, retroceso, estabilidad, ruido } = estadisticas(equipo);
    const f = catalogo[equipo.tipo];
    $("#weaponName").dataset.family =
      familias[f.familia] + "   /   " + roles[clase];
    $("#stats").innerHTML = [
      ["CADENCIA", f.rpm / 11, f.rpm + " RPM"],
      ["CARGADOR", f.balas, String(f.balas)],
      ["RECARGA", f.recarga * 20, f.recarga + " s"],
      ["AUMENTO", (zoom * 100) / 8, zoom + "×"],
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
