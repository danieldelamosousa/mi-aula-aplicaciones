(() => {
  const titles = {
      gimnasio: ["Gimnasio de funciones ejecutivas", "🧠"],
      exploradores: ["Exploradores y orientación", "🧭"],
      prensa: ["Detectives digitales", "🔎"],
      mosaicos: ["Puzles geométricos", "🧩"],
      argumenta: ["¿Siempre, a veces o nunca?", "💡"],
    },
    extra = {
      "matematicas-manipulativas": [
        ["geoplano", "Geoplano", "gomas polígonos superficie"],
        ["vistazo", "De un vistazo", "subitización cantidades dados palillos"],
      ],
      mercadito: [
        [
          "recuerda",
          "Recuerda la compra",
          "memoria lista auditiva presupuesto",
        ],
      ],
      "graficos-datos": [
        [
          "azar",
          "Laboratorio de azar",
          "probabilidad dados ruletas carrera monedas",
        ],
      ],
      "fracciones-decimales": [
        [
          "equivalencias",
          "Construye equivalencias",
          "fracciones superponer completar unidad",
        ],
      ],
      "geometria-robot": [
        [
          "transforma",
          "Transformaciones",
          "traslaciones giros ampliaciones reducciones",
        ],
      ],
      "laboratorio-lectura": [
        [
          "sonidos",
          "Juega con sonidos",
          "conciencia fonológica fonemas omisión",
        ],
        ["bingo", "Bingo", "sílabas sonidos rimas ortografía"],
      ],
      "taller-escritura": [
        [
          "historieta",
          "Estudio de cómic",
          "viñetas bocadillos diálogo personajes",
        ],
      ],
      "expresion-oral": [
        [
          "consignas",
          "Escucha y coloca",
          "instrucciones comprensión oral consignas",
        ],
      ],
    };
  const app = document.currentScript.dataset.isla,
    embedded = !!extra[app],
    A = window.Aula || {},
    list = (n, f = (i) => i) => Array.from({ length: n }, (_, i) => f(i)),
    rnd = (n) => Math.floor(Math.random() * n),
    pick = (a) => a[rnd(a.length)],
    shuffle = (a) => {
      let b = [...a];
      for (let i = b.length - 1; i > 0; i--) {
        let j = rnd(i + 1);
        [b[i], b[j]] = [b[j], b[i]];
      }
      return b;
    },
    same = (a, b) => a.join("|") === b.join("|"),
    clamp = (x, l, h) => Math.max(l, Math.min(x, h));
  function el(parent, tag, txt = "", cls = "") {
    let e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt !== "") e.textContent = txt;
    parent.append(e);
    return e;
  }
  const row = (p) => el(p, "div", "", "is-row"),
    note = (p, t) => el(p, "div", t, "is-note"),
    big = (p, t) => el(p, "div", t, "is-big"),
    btn = (p, t, f, c = "") => {
      let e = el(p, "button", t, c);
      e.type = "button";
      e.onclick = f;
      return e;
    },
    select = (p, label, opts, fn, idx = 0) => {
      let l = el(p, "label", label + " "),
        s = el(l, "select");
      opts.forEach((o) => el(s, "option", o));
      s.selectedIndex = idx;
      s.onchange = () => fn(s.selectedIndex, s.value);
      return s;
    },
    grid = (p, n) => {
      let g = el(p, "div", "", "is-grid");
      g.style.setProperty("--n", n);
      return g;
    };
  const colors = [
    "#ffc86a",
    "#91d6c3",
    "#b7abf4",
    "#ffaca1",
    "#94c8fb",
    "#e6e78c",
    "#fcaada",
  ];
  const modes = {
    gimnasio: [
      "Memoria visual",
      "Memoria auditiva",
      "Atención",
      "Frena a tiempo",
      "Cambia la regla",
      "Memoria de trabajo",
      "Planifica",
      "Doble tarea",
      "Memoria espacial",
      "Tinta y palabra",
      "¿Qué ha cambiado?",
    ],
    exploradores: [
      "Coordenadas",
      "Tesoro",
      "Brújula",
      "Leyenda",
      "Sigue la ruta",
      "Balizas",
      "Diseña",
      "Plano del patio",
      "Escala del plano",
    ],
    prensa: [
      "¿Verdad o bulo?",
      "Hecho u opinión",
      "Publicidad",
      "Mensajes",
      "Privacidad",
      "Contrasta",
      "Imagen y titular",
      "Redacción",
    ],
    mosaicos: [
      "Tangram",
      "Pentominós",
      "Mosaicos",
      "Descomposición",
      "Patrones",
      "Estudio libre",
      "Pieza oculta",
    ],
    argumenta: [
      "Números",
      "Geometría",
      "Debate",
      "Fracciones",
      "Medida",
      "Azar",
    ],
    geoplano: [
      "Gomas libres",
      "Perímetro",
      "Área",
      "Triángulos",
      "Fracciones",
      "Compara",
    ],
    vistazo: [
      "Puntos",
      "Dados",
      "Dominó",
      "Marco de diez",
      "Manos",
      "Agrupaciones",
      "Compara",
      "Complementos",
    ],
    recuerda: [
      "Mira",
      "Memoriza",
      "Escucha",
      "Cantidades",
      "Presupuesto",
      "Condición",
    ],
    azar: ["Dados", "Monedas", "Ruleta", "Carrera"],
    equivalencias: ["Superpón", "Iguala", "Completa", "Suma piezas"],
    transforma: ["Traslación", "Giro", "Espejo", "Amplía", "Reduce", "Combina"],
    sonidos: [
      "Palabras",
      "Inicio",
      "Final",
      "Quita sílabas",
      "Cambia sonidos",
      "Invierte",
      "Une",
      "Distingue",
      "Construye sílabas",
      "Rimas",
      "Añade una sílaba",
    ],
    bingo: ["Imágenes", "Sílabas", "Palabras", "Inicio", "Rimas", "Ortografía"],
    historieta: ["Crea tu cómic", "Revisa y entrega"],
    consignas: [
      "Dónde está",
      "En orden",
      "Varios pasos",
      "No lo muevas",
      "Si ocurre…",
      "Cantidades",
      "Fíjate bien",
    ],
  };
  const root = document.createElement("section");
  root.id = "island";
  root.hidden = true;
  document.body.prepend(root);
  let key,
    mode = 0,
    level = 1,
    streak = 0,
    clean = true,
    auto = false,
    score = 0,
    done = false,
    task,
    stage,
    status,
    prompt,
    hint,
    nav,
    timer,
    oldMode,
    cleanup,
    round = 0,
    settings = {},
    previous = {},
    sayCount = 0;
  const pause = () => {
    clearTimeout(timer);
    window.speechSynthesis?.cancel();
    cleanup?.();
    cleanup = null;
  };
  function say(t) {
    if (!window.speechSynthesis) {
      msg(t);
      return;
    }
    speechSynthesis.cancel();
    const spokenRound = round;
    let u = new SpeechSynthesisUtterance(t);
    u.lang = "es-ES";
    u.rate = 0.83;
    u.onerror = (e) => {
      if (
        spokenRound === round &&
        !done &&
        !["interrupted", "canceled"].includes(e.error)
      )
        msg(t);
    };
    speechSynthesis.speak(u);
  }
  function msg(t, ok = false) {
    status.textContent = t;
    status.classList.toggle("ok", ok);
  }
  function ask(q, h, detail = q) {
    prompt.textContent = q;
    hint = h;
    done = false;
    task = modes[key][mode];
    A.activate?.(task);
    A.begin?.(task, detail, ["Primeros pasos", "En marcha", "Desafío"][level]);
  }
  const progress = new Map();
  let errors = 0,
    aids = 0;
  function support() {
    if (done) return;
    clean = false;
    streak = 0;
    aids++;
    if (auto) progress.set(key + ":" + mode, [level, 0]);
    A.hint?.(task);
  }
  function grade(ok, ans, feedback = "", explain = "") {
    if (done) return;
    A.attempt?.(
      task,
      ok,
      String(ans) +
        " · " +
        (clean && ok
          ? "Autónomo"
          : "Ayudas " + aids + " · Errores " + (errors + Number(!ok))),
    );
    if (!ok) errors++;
    done = !!ok;
    if (!ok) {
      clean = false;
      streak = 0;
    }
    if (ok && clean) streak++;
    if (auto) progress.set(key + ":" + mode, [level, streak]);
    if (ok) {
      score++;
      counter.textContent = "✓ " + score;
      msg("¡Conseguido! " + explain, true);
    } else msg(feedback || "Revisa tu respuesta y prueba otra vez.");
  }
  function written(answer, followUp = false) {
    if (!answer.trim() || (done && !followUp)) return;
    A.written?.(task, answer);
    done = true;
    msg(
      new URLSearchParams(location.search).has("aula")
        ? "Respuesta registrada para revisión."
        : "Práctica terminada. Comparte tu respuesta en clase.",
      true,
    );
  }
  const clearSharedRoute = () => {
    if (location.hash.startsWith("#ruta="))
      history.replaceState(null, "", location.pathname + location.search);
  };
  function choices(p, items, answer, why = "", after) {
    let r = row(p);
    for (let t of shuffle([...new Set(items)]))
      btn(r, t, () => {
        if (done) return;
        if (t === answer && after) {
          after();
          return;
        }
        grade(t === answer, t, "Piensa de nuevo. " + hint, why);
      });
  }
  function numeric(p, answer, why = "") {
    let r = row(p),
      input = el(r, "input");
    input.type = "number";
    input.inputMode = "decimal";
    input.placeholder = "Resultado";
    input.style.width = "9em";
    let check = () => {
      if (input.value !== "")
        grade(
          +input.value === answer,
          input.value,
          "Comprueba la cantidad. " + hint,
          why,
        );
    };
    btn(r, "Comprobar", check, "gold");
    input.onkeydown = (e) => {
      if (e.key === "Enter") check();
    };
  }
  function sample(items) {
    const id = [key, mode, level, items.length].join("/");
    let pool = previous[id];
    if (!pool?.length) pool = previous[id] = shuffle(list(items.length));
    return items[pool.pop()];
  }
  function substantial(value, min = 3) {
    return (value.match(/[\p{L}\p{N}]/gu) || []).length >= min;
  }
  function field(p, t) {
    let e = el(p, "textarea");
    e.placeholder = t;
    e.maxLength = 950;
    e.setAttribute("aria-label", t);
    return e;
  }
  function chooseTab(i) {
    mode = i;
    if (auto) {
      [level, streak] = progress.get(key + ":" + mode) || [0, 0];
    }
    [...nav.children].forEach((b, j) =>
      b.setAttribute("aria-pressed", j === i),
    );
    play();
  }
  let counter;
  function open(k) {
    if (!key) oldMode = A.activeMode;
    pause();
    key = k;
    root.hidden = false;
    root.replaceChildren();
    if (embedded) document.body.classList.add("is-open");
    else document.body.classList.add("is-page");
    const head = el(root, "div", "", "is-top"),
      meta = row(head);
    el(meta, "small", "MI AULA  /  " + (embedded ? "TALLER" : "EXPLORA"));
    const levelPicker = select(
      meta,
      "Nivel",
      ["Inicial", "En marcha", "Desafío", "Adaptativo"],
      (i) => {
        clearSharedRoute();
        settings.manualLevel = true;
        auto = i === 3;
        streak = 0;
        level = auto ? 0 : i;
        if (auto) [level, streak] = progress.get(key + ":" + mode) || [0, 0];
        play();
      },
      level,
    );
    if (auto) levelPicker.selectedIndex = 3;
    counter = el(meta, "b", "✓ " + score);
    el(
      head,
      "h1",
      titles[k]
        ? titles[k][1] + " " + titles[k][0]
        : extra[app].find((x) => x[0] === k)[1],
    );
    const body = el(root, "div", "", "is-paper");
    nav = row(body);
    modes[k].forEach((t, i) => {
      const tab = btn(nav, t, () => {
        clearSharedRoute();
        chooseTab(i);
      });
      tab.id = "is-" + k + "-" + i;
    });
    prompt = el(body, "h2");
    prompt.dataset.aulaRead = "";
    stage = el(body, "div");
    status = el(body, "div", "", "is-status");
    status.setAttribute("role", "status");
    let f = row(body);
    f.classList.add("is-footer");
    btn(f, "💡 Pista", () => {
      clean = false;
      support();
      msg(hint);
    }).id = "is-help";
    btn(f, "🔊 Leer", () => say(prompt.textContent));
    btn(
      f,
      "Otro reto →",
      () => {
        clearSharedRoute();
        if (key === "historieta") {
          if (!confirm("¿Empezar un cómic nuevo?")) return;
          comic = null;
          storeDraft("comic", null);
          chooseTab(0);
        } else {
          if (auto) {
            if (streak >= 3) {
              level = Math.min(2, level + 1);
              streak = 0;
            } else if (errors) {
              level = Math.max(0, level - 1);
              streak = 0;
            }
            progress.set(key + ":" + mode, [level, streak]);
          }
          play();
        }
      },
      "gold",
    );
    chooseTab(
      k === "exploradores" && location.hash.startsWith("#ruta=") ? 5 : 0,
    );
  }
  function play() {
    pause();
    round++;
    errors = aids = 0;
    clean = true;
    sayCount = 0;
    stage.replaceChildren();
    msg("");
    done = false;
    if (auto)
      note(
        stage,
        "Nivel " +
          (level + 1) +
          " de 3 · Tres aciertos seguidos sin ayuda suben el nivel. Un error baja el siguiente reto.",
      );
    handlers[key](stage, mode, level);
  }
  const handlers = {};
  function start() {
    if (!embedded) {
      open(app);
      return;
    }
    const bar = document.createElement("div");
    bar.id = "is-entry";
    document.body.prepend(bar);
    let buttons = [];
    const mark = (b) =>
      buttons.forEach((e) => e.classList.toggle("on", e === b));
    let home = btn(
      bar,
      "Actividad principal",
      () => {
        if (!key) return;
        pause();
        root.hidden = true;
        document.body.classList.remove("is-open");
        key = null;
        mark(home);
        if (oldMode) A.activate?.(oldMode);
      },
      "on",
    );
    buttons.push(home);
    for (let [k, name] of extra[app]) {
      let b = btn(bar, name, () => {
        mark(b);
        open(k);
      });
      b.id = "is-" + k;
      buttons.push(b);
    }
  }
  const things = [
    "🍎 manzana",
    "🍐 pera",
    "🥕 zanahoria",
    "🍞 pan",
    "🧀 queso",
    "🥛 leche",
    "🍅 tomate",
    "🍌 plátano",
    "🍋 limón",
    "🥝 kiwi",
    "🍇 uvas",
    "🍊 naranja",
  ];
  function memory(p, data, n, audio = false, reverse = false, extraQ = null) {
    let seq = shuffle(data).slice(0, n),
      target = reverse ? [...seq].reverse() : seq;
    ask(
      (audio ? "Escucha" : "Observa") +
        " y repite " +
        (reverse ? "en orden inverso." : "en el mismo orden."),
      "Agrupa los elementos de dos en dos.",
      taskName() + " · " + seq.join(", "),
    );
    let show = big(p, audio ? "🎧" : seq.join(" · ")),
      controls = row(p),
      area = el(p, "div"),
      inExtra = false;
    function begin() {
      show.textContent = "¿Qué recuerdas?";
      area.replaceChildren();
      let selected = [],
        out = note(area, "Elige en orden"),
        r = row(area);
      shuffle(data).forEach((x) =>
        btn(r, x, () => {
          if (selected.length < n) {
            selected.push(x);
            out.textContent = selected.join(" → ");
          }
        }),
      );
      btn(area, "Borrar", () => {
        selected = [];
        out.textContent = "Elige en orden";
      });
      btn(
        area,
        "Comprobar",
        () => {
          if (same(selected, target) && extraQ) {
            inExtra = true;
            area.replaceChildren();
            extraQ(area, seq);
          } else
            grade(
              same(selected, target),
              selected.join(", "),
              "Repasa el orden. Puedes volver a mirar o escuchar.",
            );
        },
        "gold",
      );
    }
    function reveal() {
      if (inExtra) {
        show.textContent = seq.join(" · ");
        if (settings.timed)
          timer = setTimeout(() => {
            show.textContent = "¿Qué recuerdas?";
          }, 3500 + 500 * n);
        return;
      }
      area.replaceChildren();
      if (audio) {
        say(seq.join(". "));
        begin();
      } else {
        show.textContent = seq.join(" · ");
        if (settings.timed) timer = setTimeout(begin, 3500 + 500 * n);
        btn(area, "Ocultar y responder", () => {
          clearTimeout(timer);
          begin();
        });
      }
    }
    if (!audio)
      select(
        controls,
        "Tiempo",
        ["Sin límite", "Automático"],
        (i) => {
          settings.timed = i;
          play();
        },
        +!!settings.timed,
      );
    btn(controls, audio ? "▶ Escuchar" : "Volver a ver", () => {
      if (sayCount++ || !audio) support();
      clearTimeout(timer);
      reveal();
    });
    if (audio)
      btn(controls, "Ver texto", () => {
        support();
        msg(seq.join(" · "));
        if (!area.childElementCount) begin();
      });
    if (!audio) reveal();
  }
  const taskName = () => modes[key][mode];
  handlers.gimnasio = (p, m, l) => {
    let data = [
        "sol",
        "luna",
        "mar",
        "flor",
        "tren",
        "pan",
        "pez",
        "sal",
        "luz",
        "pie",
      ],
      n = l + 3;
    if (m === 8) {
      const width = 3 + l,
        seq = shuffle(list(width * width)).slice(0, n),
        picked = [];
      ask(
        "Memoriza las casillas y repite la secuencia.",
        "Sigue la posición de cada luz desde la primera.",
        seq.map((i) => i + 1).join(", "),
      );
      const board = grid(p, width),
        cells = list(width * width, (i) =>
          btn(board, i + 1, () => {
            if (done || cells[i].disabled) return;
            picked.push(i);
            cells[i].textContent = "● " + picked.length;
            cells[i].disabled = true;
            if (picked.length === n) {
              grade(
                same(picked, seq),
                picked.map((i) => i + 1),
                "Vuelve a intentarlo en el mismo orden.",
              );
              if (!done) reset();
            }
          }),
        );
      cells.forEach((c) => (c.disabled = true));
      function reset() {
        picked.length = 0;
        cells.forEach((c, i) => {
          c.disabled = false;
          c.textContent = i + 1;
          c.classList.remove("flash");
        });
      }
      function show() {
        if (done) return;
        if (sayCount++) support();
        clearTimeout(timer);
        reset();
        cells.forEach((c) => (c.disabled = true));
        let i = 0;
        function flash() {
          cells.forEach((c) => c.classList.remove("flash"));
          if (i === n) {
            reset();
            return;
          }
          cells[seq[i++]].classList.add("flash");
          timer = setTimeout(flash, 1050 - l * 150);
        }
        flash();
      }
      return btn(p, "Mostrar secuencia", show, "gold");
    }
    if (m === 9) {
      const inks = ["Azul", "Rojo", "Verde", "Morado", "Naranja"].slice(
          0,
          3 + l,
        ),
        ink = rnd(inks.length);
      ask(
        "Elige el color de la tinta.",
        "Ignora lo que pone. Mira el color de las letras.",
      );
      const word = big(p, pick(inks.filter((_, i) => i !== ink)));
      word.style.color = [
        "#1347ba",
        "#b12234",
        "#10713a",
        "#812890",
        "#ae4800",
      ][ink];
      return choices(p, inks, inks[ink]);
    }
    if (m === 10) {
      const shown = shuffle(things).slice(0, 4 + l * 2),
        idx = rnd(shown.length);
      ask(
        "Memoriza la escena. ¿Qué producto desaparece?",
        "Agrupa por colores o por familias.",
      );
      const board = grid(p, 3);
      shown.forEach((t) => big(board, t.split(" ")[0]));
      return btn(p, "Ocultar uno", (e) => {
        board.children[idx].textContent = "?";
        e.currentTarget.disabled = true;
        const distractors = shuffle(
          things.filter((t) => !shown.includes(t)),
        ).slice(0, 3 + l);
        choices(p, [shown[idx], ...distractors], shown[idx]);
      });
    }
    if ([0, 1, 5, 7].includes(m))
      return memory(
        p,
        m === 0
          ? ["🌞", "🎈", "🦋", "🚲", "🛶", "🍀", "🐢", "🐙", "🥁"]
          : m === 7
            ? shuffle(list(9, (i) => String(i + 1)))
            : data,
        n,
        m === 1,
        m === 5,
        m === 7
          ? (area, seq) => {
              note(area, "Ahora indica cuántos números eran pares.");
              numeric(area, seq.filter((x) => +x % 2 === 0).length);
            }
          : null,
      );
    if (m === 6) {
      let plan = sample([
        [
          "Abrir el grifo",
          "Mojar las manos",
          "Enjabonar",
          "Aclarar",
          "Secar las manos",
        ],
        [
          "Escoger una ruta",
          "Marcarla en el mapa",
          "Comenzar la marcha",
          "Llegar al destino",
          "Anotar la hora de llegada",
        ],
        [
          "Preparar la cámara",
          "Hacer una foto",
          "Abrir la foto",
          "Recortarla",
          "Guardar el recorte",
        ],
        [
          "Elegir un cuento",
          "Leerlo",
          "Resumirlo",
          "Revisar el resumen",
          "Entregar el resumen",
        ],
        [
          "Preparar las piezas",
          "Montar la base",
          "Construir la torre",
          "Poner el tejado",
          "Fotografiar la torre terminada",
        ],
        [
          "Elegir una receta",
          "Leer los ingredientes",
          "Comprar lo que falta",
          "Preparar la receta",
          "Servir el plato",
        ],
        [
          "Abrir la mochila",
          "Sacar el estuche",
          "Abrir el estuche",
          "Coger el lápiz",
          "Escribir el nombre",
        ],
        [
          "Elegir una canción",
          "Escucharla entera",
          "Ensayar el estribillo",
          "Grabar el ensayo",
          "Escuchar la grabación",
        ],
        [
          "Buscar una maceta",
          "Llenarla de tierra",
          "Sembrar",
          "Regar",
          "Esperar el brote",
        ],
        [
          "Elegir una postal",
          "Escribir el mensaje",
          "Meterla en el sobre",
          "Cerrar el sobre",
          "Echarlo al buzón",
        ],
        [
          "Buscar el libro",
          "Abrirlo",
          "Leer la primera página",
          "Pasar la página",
          "Leer la siguiente",
        ],
        [
          "Dibujar una figura",
          "Recortar la figura",
          "Ponerle pegamento",
          "Pegarla en el mural",
          "Colgar el mural",
        ],
      ]).slice(0, n);
      ask(
        "Ordena los pasos de principio a fin.",
        "¿Qué necesitas para hacer cada paso?",
        plan.join(" → "),
      );
      let order = [],
        out = note(p, "Tu plan"),
        r = row(p);
      for (const t of shuffle(plan))
        btn(r, t, (e) => {
          order.push(t);
          e.currentTarget.disabled = true;
          out.textContent = order.join(" → ");
        });
      btn(p, "Rehacer", () => {
        order = [];
        out.textContent = "Tu plan";
        [...r.children].forEach((b) => (b.disabled = false));
      });
      return btn(
        p,
        "Comprobar",
        () => grade(same(order, plan), order.join(", ")),
        "gold",
      );
    }
    if (m === 2) {
      let side = 4 + l,
        t = pick(["bd", "pq", "69", "nm", "uv"]),
        ids = shuffle(list(side * side)).slice(0, n),
        selected = new Set();
      ask(
        "Encuentra todas las «" + t[0] + "».",
        "Recorre cada fila de izquierda a derecha. Hay " + n + ".",
      );
      let g = grid(p, side);
      list(side * side, (i) =>
        btn(g, ids.includes(i) ? t[0] : t[1], (e) => {
          selected.has(i) ? selected.delete(i) : selected.add(i);
          e.currentTarget.classList.toggle("on");
        }),
      );
      return btn(
        p,
        "Comprobar",
        () =>
          grade(selected.size === n && ids.every((i) => selected.has(i)), [
            ...selected,
          ]),
        "gold",
      );
    }
    let step = 0,
      rules = ["es par", "es mayor que 5", "es impar", "es menor que 5"],
      fixed = rnd(4);
    function go() {
      msg("");
      p.replaceChildren();
      let x = 1 + rnd(9),
        r = m === 3 ? fixed : (fixed + step) % 4,
        yes = [x % 2 === 0, x > 5, x % 2 === 1, x < 5][r];
      ask(
        "Pulsa SOLO si el número " + rules[r] + ".",
        "Lee la regla antes de actuar.",
        x + " " + rules[r] + " · " + (step + 1),
      );
      note(p, "Ronda " + (step + 1) + " de " + (5 + l * 2));
      big(p, x);
      let controls = row(p);
      if (m === 3) {
        select(
          controls,
          "Ritmo",
          ["A mi ritmo", "Freno automático"],
          (i) => {
            settings.brake = i;
            play();
          },
          settings.brake || 0,
        );
        if (settings.brake) {
          note(p, "Si no cumple la regla, espera sin pulsar.");
          const decide = (v) => {
            if (done) return;
            clearTimeout(timer);
            grade(
              v === yes,
              v ? "Pulso" : "Espero",
              "Revisa la regla. Inténtalo otra vez.",
            );
            if (!done) {
              timer = setTimeout(go, 1300);
              return;
            }
            if (++step < 5 + l * 2) timer = setTimeout(go, 700);
          };
          btn(
            controls,
            "Pulso",
            (e) => {
              e.currentTarget.disabled = true;
              decide(true);
            },
            "gold",
          );
          timer = setTimeout(
            () => {
              controls.querySelector("button").disabled = true;
              decide(false);
            },
            3500 - 500 * l,
          );
          return;
        }
      }
      [true, false].forEach((v) =>
        btn(controls, v ? "Pulso" : "Me freno", () => {
          if (done) return;
          grade(
            yes === v,
            v ? "Pulso" : "Me freno",
            "Comprueba si " + x + " " + rules[r] + ".",
          );
          if (done && ++step < 5 + l * 2) timer = setTimeout(go, 650);
        }),
      );
    }
    go();
  };
  handlers.recuerda = (p, m, l) => {
    const count = 2 + l + (m > 0 ? 1 : 0),
      products = shuffle(things).slice(0, 6 + l * 2),
      items = products.slice(0, count),
      need = products.map((_, i) =>
        i < count ? 1 + (m >= 3 ? rnd(2) : 0) : 0,
      ),
      prices = products.map(() => 1 + rnd(3) + (l && m >= 4 ? rnd(4) / 4 : 0)),
      cart = products.map(() => 0);
    let cost = need.reduce((s, n, i) => s + n * prices[i], 0),
      money = cost + rnd(6),
      bonus = products[count],
      sentence =
        items.map((x, i) => need[i] + " × " + x).join(", ") +
        (m === 5
          ? " · Si sobran al menos 3 €, añade " + bonus + " por 2 €."
          : "");
    if (m === 5) {
      prices[count] = 2;
      if (money - cost >= 3) need[count] = 1;
    }
    ask(
      "Prepara el pedido" + (m >= 4 ? " con " + money + " €." : "."),
      "Comprueba producto por producto y cuenta las unidades.",
      sentence + " · " + money + " €",
    );
    if (m >= 4)
      note(p, "Presupuesto · " + money.toFixed(2).replace(".", ",") + " €");
    let label = note(p, m === 2 ? "Pulsa Escuchar" : sentence),
      zone = el(p, "div"),
      opened = false;
    function shop() {
      label.hidden = m !== 0;
      if (opened) return;
      opened = true;
      let shelf = row(zone),
        receipt = note(zone, ""),
        sum = () => cart.reduce((s, v, i) => s + v * prices[i], 0);
      function draw() {
        receipt.textContent =
          "Cesta · " +
          (products
            .map((x, i) => (cart[i] ? cart[i] + " × " + x : ""))
            .filter(Boolean)
            .join(", ") || "vacía") +
          (m >= 4 ? " · " + sum() + " €" : "");
      }
      products
        .map((x, i) => [x, i])
        .sort(([x], [y]) => x.localeCompare(y))
        .forEach(([x, i]) =>
          btn(shelf, x + (m >= 4 ? " · " + prices[i] + " €" : ""), () => {
            cart[i] = Math.min(3, cart[i] + 1);
            draw();
          }),
        );
      note(
        zone,
        "Toca para añadir hasta tres unidades. Para quitar una unidad, usa el botón −.",
      );
      const remove = row(zone);
      [...products.keys()]
        .sort((a, b) => products[a].localeCompare(products[b]))
        .forEach((i) =>
          btn(remove, "− " + products[i], () => {
            cart[i] = Math.max(0, cart[i] - 1);
            draw();
          }),
        );
      draw();
      btn(zone, "Vaciar", () => {
        cart.fill(0);
        draw();
      });
      let change = m >= 4 ? el(zone, "input") : null;
      if (change) {
        change.type = "number";
        change.step = "0.01";
        change.inputMode = "decimal";
        change.placeholder = "Cambio en €";
      }
      btn(
        zone,
        "Pasar por caja",
        () =>
          grade(
            same(cart, need) &&
              (!change ||
                (change.value !== "" && +change.value === money - sum())),
            receipt.textContent + " " + (change?.value || ""),
            same(cart, need)
              ? "Resta el importe del dinero recibido."
              : "Revisa el pedido y las cantidades.",
          ),
        "gold",
      );
    }
    if (m >= 4 && typeof piece === "function") {
      const wallet = row(p);
      let paid = 0;
      const amount = note(p, "Pago en efectivo opcional · 0 €");
      function tender(v) {
        paid = v ? paid + v : 0;
        amount.textContent =
          "Pago · " +
          (paid / 100).toFixed(2).replace(".", ",") +
          " € de " +
          money.toFixed(2).replace(".", ",") +
          " €";
      }
      for (const value of [5, 10, 20, 50, 100, 200, 500, 1000, 2000]) {
        let b = btn(wallet, "", () => tender(value));
        b.setAttribute("aria-label", "Pagar " + value + " céntimos");
        b.innerHTML = piece(value);
        b.firstElementChild.style.maxWidth = value >= 500 ? "76px" : "44px";
        b.firstElementChild.style.maxHeight = "46px";
      }
      btn(wallet, "Retirar efectivo", () => tender(0));
      btn(wallet, "Comprobar efectivo", () =>
        msg(
          paid === money * 100
            ? "Pago preparado. Calcula la vuelta."
            : paid < money * 100
              ? "Falta dinero."
              : "Retira el dinero y prueba con menos.",
          paid === money * 100,
        ),
      );
    }
    if (m === 0) shop();
    else if (m === 2)
      btn(p, "🔊 Escuchar pedido", () => {
        if (opened) support();
        say(items.map((x) => x.split(" ")[1]).join(". "));
        shop();
      });
    else
      btn(p, "Ocultar / consultar lista", () => {
        if (opened) {
          label.hidden = !label.hidden;
          support();
        } else shop();
      });
  };
  const lex =
    "🐱 gato ga-to|🦆 pato pa-to|🌙 luna lu-na|🛏️ cama ca-ma|🧳 maleta ma-le-ta|🧀 queso que-so|👄 boca bo-ca|🐄 vaca va-ca|🦭 foca fo-ca|☀️ sol sol|🐌 caracol ca-ra-col|🐟 pez pez|🥖 pan pan|🚂 tren tren|🌸 flor flor|🍐 pera pe-ra|🪑 silla si-lla|🏠 casa ca-sa|👕 camisa ca-mi-sa|🐭 ratón ra-tón|🍋 limón li-món|🐶 perro pe-rro|🐸 rana ra-na|🌳 pino pi-no|🦁 león le-ón|🦋 mariposa ma-ri-po-sa|🐘 elefante e-le-fan-te|🧤 guante guan-te|👒 sombrero som-bre-ro|🍅 tomate to-ma-te|🚲 bicicleta bi-ci-cle-ta|🐴 caballo ca-ba-llo|🐰 conejo co-ne-jo|🦒 jirafa ji-ra-fa|🎈 globo glo-bo|🍌 plátano plá-ta-no|🦖 dinosaurio di-no-sau-rio|🦉 búho bú-ho|🐝 abeja a-be-ja|🥕 zanahoria za-na-ho-ria|🐒 mono mo-no|🦓 cebra ce-bra|🦜 loro lo-ro|👟 zapato za-pa-to|🦴 hueso hue-so|🍨 helado he-la-do|🐢 tortuga tor-tu-ga|🍎 manzana man-za-na"
      .split("|")
      .map((s) => s.split(" "));
  const rimes = [
    ["gato", "zapato"],
    ["luna", "cuna"],
    ["boca", "oca"],
    ["tren", "sartén"],
    ["ratón", "balón"],
    ["rosa", "mariposa"],
    ["pino", "vino"],
    ["casa", "tasa"],
    ["queso", "beso"],
    ["conejo", "espejo"],
    ["silla", "semilla"],
    ["flor", "tambor"],
    ["ratita", "casita"],
    ["cereza", "cabeza"],
    ["melena", "arena"],
    ["pescado", "tejado"],
    ["maleta", "cometa"],
    ["ventana", "campana"],
    ["jardín", "calcetín"],
    ["diente", "puente"],
    ["lugar", "mar"],
    ["sombrero", "viajero"],
    ["tortuga", "lechuga"],
    ["caracol", "sol"],
  ];
  handlers.sonidos = (p, m, l) => {
    let icon, w, q, ans, opts, clue, voice;
    if (m === 8 || m === 6) {
      const bank = lex.filter(
        (x) => x[2].split("-").length === (l === 2 ? 4 : l + 2),
      );
      const [image, word, parts] = sample(bank),
        syll = parts.split("-");
      ask(
        m === 8
          ? "Ordena las sílabas para nombrar el dibujo."
          : "Une las sílabas y elige la palabra.",
        "Pronuncia cada golpe de voz.",
        word,
      );
      big(p, m === 8 ? image : syll.join(" · "));
      btn(p, "🔊 Escuchar", () => {
        if (sayCount++) support();
        say(m === 8 ? word : syll.join(". "));
      });
      if (m === 6)
        return choices(
          p,
          [
            word,
            ...shuffle(bank.filter((x) => x[1] !== word))
              .slice(0, 3)
              .map((x) => x[1]),
          ],
          word,
        );
      let result = note(p, ""),
        bar = row(p);
      for (const token of shuffle(syll))
        btn(bar, token, (e) => {
          e.currentTarget.disabled = true;
          result.textContent += token;
        });
      btn(p, "Borrar", () => {
        result.textContent = "";
        [...bar.children].forEach((b) => (b.disabled = false));
      });
      return btn(
        p,
        "Comprobar",
        () =>
          grade(
            result.textContent === word,
            result.textContent,
            "Lee de nuevo las sílabas.",
          ),
        "gold",
      );
    }
    if (m === 9) {
      const [word, pair] = sample(rimes);
      ask(
        "¿Qué palabra rima con " + word + "?",
        "Escucha desde la última vocal que suena con más fuerza.",
      );
      btn(p, "🔊 Escuchar", () => say(word));
      return choices(
        p,
        [
          pair,
          ...shuffle(rimes.filter((x) => x[1] !== pair))
            .slice(0, l + 2)
            .map((x) => x[1]),
        ],
        pair,
      );
    }
    if (m === 10) {
      const [image, word, parts] = sample(
        lex.filter((x) => x[2].includes("-")),
      );
      const [head, ...rest] = parts.split("-");
      ask(
        "¿Qué sílaba falta al principio?",
        "Escucha el principio de la palabra.",
        word,
      );
      big(p, image + "  …" + rest.join(""));
      btn(p, "🔊 Escuchar", () => say(word));
      return choices(
        p,
        [
          head,
          ...shuffle(
            [...new Set(lex.map((x) => x[2].split("-")[0]))].filter(
              (x) => x !== head,
            ),
          ).slice(0, l + 2),
        ],
        head,
      );
    }
    if (!m) {
      // Cambiar la longitud dentro de cada nivel evita que el nivel revele la respuesta.
      const phrases = [
        ["Llueve mucho", "Hoy nieva", "Ven aquí", "Tengo frío"],
        ["Mi gato duerme", "La rana salta", "Un perro juega", "La luna brilla"],
        [
          "Hoy cantamos en clase",
          "El tren llega pronto",
          "La tortuga camina despacio",
          "Marta dibuja una estrella",
        ],
        [
          "Mi hermano prepara la mochila",
          "La pelota rueda muy rápido",
          "Hoy leemos un cuento juntos",
          "Las nubes tapan el sol",
        ],
        [
          "Las abejas vuelan entre las flores",
          "Mi abuela cuenta historias de piratas",
          "El gato duerme junto al fuego",
          "Esta tarde vamos a la biblioteca",
        ],
      ];
      const phrase = sample(phrases.slice(l, l + 3).flat());
      q = "¿Cuántas palabras oyes?";
      voice = phrase;
      ans = phrase.split(" ").length;
      opts = [2, 3, 4, 5, 6];
      clue = phrase.split(" ").join(" • ");
      icon = "🎧";
    } else if (m <= 2) {
      let i = m === 1 ? 0 : -1;
      let bank = lex.filter((x) => !/[qvzrhcg]/.test(x[1].at(i)));
      [icon, w] = sample(bank);
      ans = w.at(i);
      opts = shuffle(
        [...new Set(bank.map((x) => x[1].at(i)))].filter((x) => x !== ans),
      )
        .slice(0, 2 + l)
        .concat(ans);
      q = "Elige la letra del sonido " + (m === 1 ? "inicial" : "final") + ".";
      voice = w;
      clue = w.split("").join(" · ");
    } else if (m <= 5) {
      let [base, instruction, right, other] = sample(
        [
          [
            ...lex
              .filter((x) => x[2].includes("-"))
              .map(([, word, syl]) => {
                const a = syl.split("-"),
                  right = a.slice(1).join("");
                return (
                  word +
                  "|Quita la primera sílaba (" +
                  a[0] +
                  ") (puede salir una palabra inventada)|" +
                  right +
                  "|" +
                  a[0] +
                  "," +
                  word
                );
              }),
            "camisa|Quita ca|misa|cama,casa",
            "paloma|Quita pa|loma|palo,oma",
            "zapato|Quita za|pato|paso,zapa",
            "caracol|Quita col|cara|caro,cola",
            "tomate|Quita to|mate|toma,mote",
            "pelota|Quita ta|pelo|lota,pela",
          ],
          [
            ..."mesa pesa|pino vino|boca bota|goma gota|loro toro|lata lana|capa cama|copa sopa|foca boca|moto foto|sol sal|rana rama|faro caro|río tío|tela vela|tapa mapa|peso beso|coro cono|pala bala|lana cana|pelo palo"
              .split("|")
              .flatMap((t) =>
                t.split(" ").map((word, i, a) => {
                  const other = a[1 - i],
                    j = [...word].findIndex((v, k) => v !== other[k]);
                  return (
                    word +
                    "|Cambia " +
                    word[j] +
                    " por " +
                    other[j] +
                    "|" +
                    other +
                    "|" +
                    word +
                    "," +
                    word.slice(1)
                  );
                }),
              ),
            "gato|Cambia g por p|pato|palo,gota",
            "pala|Cambia p por s|sala|sal,pasa",
            "luna|Cambia l por c|cuna|una,lupa",
            "casa|Cambia s por m|cama|masa,cara",
            "rosa|Cambia s por p|ropa|roca,risa",
          ],
          [
            ..."ca-sa|ca-ma|lo-ma|la-ta|pa-la|co-pa|ta-pa|ra-ma|ma-pa|to-ca|li-ma|mo-to|pi-no|ga-to|bo-ca|go-ta|mi-sa|lu-na|fo-ca|sa-la|pe-so|co-la|no-ta|so-la|pe-ra|ra-na|to-ro|ma-no|me-sa|ve-la|pa-so|po-ca|ca-ra|mo-no"
              .split("|")
              .map((t) => {
                const [a, b] = t.split("-");
                return (
                  a +
                  b +
                  "|Invierte las sílabas (puede salir una palabra inventada)|" +
                  b +
                  a +
                  "|" +
                  a +
                  b +
                  "," +
                  b +
                  b
                );
              }),
            "saco|Invierte las sílabas|cosa|casa,sopa",
            "toma|Invierte las sílabas|mato|mota,tomo",
            "pata|Invierte las sílabas|tapa|pala,tata",
            "rata|Invierte las sílabas|tara|rana,rama",
            "sopa|Invierte las sílabas|paso|sapo,paso a paso",
          ],
        ][m - 3],
      ).split("|");
      icon = base;
      voice = base + ". " + instruction;
      q = instruction + ". ¿Qué queda?";
      ans = right;
      opts = [right, ...other.split(",")];
      clue = "Di despacio " + base + " y prueba cada opción.";
    } else {
      let pair = sample([
        "pala bala",
        "pato gato",
        "casa cama",
        "pino vino",
        "luna cuna",
        "mesa pesa",
        "sol sal",
        "pelo palo",
        "sopa copa",
        "bota boca",
      ]).split(" ");
      ans = pick(pair);
      opts = pair;
      icon = "👂";
      q = "¿Qué palabra escuchas?";
      voice = ans;
      clue = ans[0] + " … " + ans.at(-1);
    }
    ask(q, clue, q + " " + voice);
    big(p, icon);
    btn(p, "🔊 Escuchar", () => {
      if (sayCount++) support();
      say(voice);
    });
    if (m === 0 || m === 1 || m === 2 || m === 7)
      btn(p, "Ver texto", () => {
        support();
        msg(voice);
      });
    choices(p, opts, ans, "La respuesta es " + ans + ".");
  };
  handlers.bingo = (p, m, l) => {
    let teams = settings.players || 1;
    select(
      row(p),
      "Cartones",
      ["Pizarra", "2 equipos", "3 equipos", "4 equipos"],
      (i) => {
        settings.players = i + 1;
        play();
      },
      teams - 1,
    );
    const goal = settings.bingoGoal || 0;
    select(
      row(p),
      "Objetivo",
      ["Cartón completo", "Una línea", "Dos líneas"],
      (i) => {
        settings.bingoGoal = i;
        play();
      },
      goal,
    );
    let winners = 0;
    const required = new Set(),
      misspellings = [
        "uevo",
        "girafa",
        "varco",
        "baca (animal)",
        "gitarra",
        "keso",
        "ielo",
        "zoro",
        "yave",
        "pero (animal)",
        "jente",
        "coxe",
        "zanaoria",
        "braso",
        "arbol",
        "raton",
      ];
    const spelling = el(p, "div");
    const bank = [
      lex.map(([icon, w]) => [icon, w]),
      [...new Set(lex.map((x) => x[2].split("-")[0]))].map((x) => [x, x]),
      lex.map((x) => [x[1], x[1]]),
      [...new Map(lex.map((x) => [x[1][0], x[1]]))],
      rimes,
      [
        "huevo",
        "jirafa",
        "barco",
        "vaca",
        "guitarra",
        "queso",
        "hielo",
        "zorro",
        "llave",
        "perro",
        "gente",
        "coche",
        "zanahoria",
        "brazo",
        "árbol",
        "ratón",
      ].map((x) => [x, x]),
    ][m];
    let size = l === 0 ? 2 : l === 2 && bank.length >= 16 ? 4 : 3,
      deck = shuffle(bank),
      drawn = new Set(),
      box = big(p, "¿Preparados?"),
      buttons = row(p),
      boards = el(p, "div", "", "is-split"),
      last = "";
    ask(
      [
        "Marca la imagen que oyes.",
        "Busca la sílaba.",
        "Marca la palabra que oyes.",
        "Marca la inicial de la palabra.",
        "Busca la palabra que rima.",
        "Escucha y reconoce la escritura.",
      ][m] +
        [
          " Completa el cartón.",
          " Completa una fila horizontal.",
          " Completa dos filas horizontales.",
        ][goal],
      "Puedes repetir cada pista. Espera a que todos hayan marcado.",
    );
    btn(
      buttons,
      "Sacar pista",
      () => {
        if (!deck.length || done) return;
        let [x, y] = deck.pop();
        last = y;
        msg("");
        if (m === 5) {
          buttons.firstElementChild.disabled = true;
          spelling.replaceChildren();
          note(spelling, "¿Qué forma está bien escrita para esta pista?");
          let options = row(spelling);
          for (const word of shuffle([
            x,
            misspellings[bank.findIndex((item) => item[0] === x)],
          ]))
            btn(options, word, () => {
              if (word !== x)
                return grade(false, word, "Fíjate en las letras y las tildes.");
              drawn.add(x);
              spelling.replaceChildren();
              buttons.firstElementChild.disabled = !deck.length;
              msg("Busca " + x + " en los cartones.");
            });
        } else drawn.add(x);
        box.textContent = [2, 5].includes(m)
          ? "🎧 " + (drawn.size + Number(m === 5))
          : y;
        if (!deck.length) buttons.firstElementChild.disabled = true;
        say(y);
      },
      "gold",
    );
    btn(buttons, "Repetir", () => {
      if (last) {
        support();
        say(last);
      }
    });
    btn(buttons, "Ver pistas", () => {
      support();
      msg(
        bank
          .filter(([x]) => drawn.has(x))
          .map((x) => x[1])
          .join(" · "),
      );
    });
    list(teams, (i) => {
      let board = el(boards, "div"),
        marked = 0;
      el(board, "b", "Cartón " + (i + 1));
      let g = grid(board, size);
      g.classList.add("is-bingo");
      shuffle(bank)
        .slice(0, size ** 2)
        .forEach(([x]) => {
          required.add(x);
          btn(g, x, (e) => {
            if (done) return;
            if (!drawn.has(x))
              return teams > 1
                ? msg("Todavía no ha salido.")
                : grade(false, x, "Todavía no ha salido.");
            e.currentTarget.disabled = true;
            e.currentTarget.classList.add("on");
            marked++;
            const rows = list(size, (r) =>
              list(size, (c) => g.children[r * size + c].disabled).every(
                Boolean,
              ),
            ).filter(Boolean).length;
            if (goal ? rows >= goal : marked === size ** 2) {
              winners++;
              [...g.children].forEach((b) => (b.disabled = true));
              el(board, "strong", "✓ Objetivo conseguido");
              if (winners === teams)
                grade(
                  true,
                  teams + " cartones",
                  "",
                  "¡Bingo! Todos los cartones terminados.",
                );
              else
                msg(
                  "¡Bingo del cartón " + (i + 1) + "! Sigue con los demás.",
                  true,
                );
            }
          });
        });
    });
    deck = deck.filter(([x]) => required.has(x));
  };
  handlers.consignas = (p, m, l) => {
    const scenes = [
      ["Dormitorio", ["🛏️", "🍽️", "🗄️", "🛏️", "🍽️", "🧺"]],
      [
        "Aula",
        ["📚", "🖥️", "🪟", "🧑‍🏫", "🎒", "🗑️"],
        [
          "sobre la estantería",
          "a la izquierda del ordenador",
          "junto a la ventana",
          "delante de la pizarra",
          "dentro de la mochila",
          "junto a la papelera",
        ],
      ],
      [
        "Parque",
        ["🌳", "⛲", "🌲", "🛝", "🪑", "🌷"],
        [
          "detrás del árbol",
          "junto a la fuente",
          "a la derecha del pino",
          "debajo del tobogán",
          "encima del banco",
          "entre las flores",
        ],
      ],
      [
        "Mercado",
        ["🍋", "⚖️", "🍞", "🛒", "🧺", "📦"],
        [
          "junto a los limones",
          "sobre la báscula",
          "detrás del pan",
          "dentro del carro",
          "en la cesta",
          "a la izquierda de la caja",
        ],
      ],
      [
        "Ciudad",
        ["🏫", "🏠", "🏥", "🚦", "🚲", "🚏"],
        [
          "delante del colegio",
          "junto a la casa",
          "a la izquierda del hospital",
          "debajo del semáforo",
          "detrás de la bicicleta",
          "en la parada de autobús",
        ],
      ],
    ];
    const area = settings.scene || 0;
    select(
      row(p),
      "Escenario",
      scenes.map((x) => x[0]),
      (i) => {
        settings.scene = i;
        play();
      },
      area,
    );
    let names = scenes[area][2] || [
        "encima de la cama",
        "sobre la mesa",
        "junto al armario",
        "debajo de la cama",
        "debajo de la mesa",
        "dentro de la cesta",
      ],
      icons = scenes[area][1],
      objs = shuffle([
        "🧸 oso",
        "⚽ balón",
        "📗 libro verde",
        "📕 libro rojo",
        "🧢 gorro",
        "🧩 puzle",
      ]),
      target = shuffle(list(6)).slice(0, m === 0 ? 1 : 2 + l),
      answer = target.map((x, i) => [i, x]),
      placed = [],
      sel = null;
    if (m === 6) {
      objs = [
        "📗 libro verde",
        "📕 libro rojo",
        "🔵 círculo azul",
        "🔴 círculo rojo",
        "🟩 cuadrado verde",
        "🟦 cuadrado azul",
      ];
      const ids = shuffle(list(objs.length));
      answer = target.map((x, i) => [ids[i], x]);
    }
    if (m === 5) answer = target.map((x, i) => [0, x]);
    let text =
      answer
        .map(
          ([o, i], j) =>
            (j ? "Después coloca " : "Pon ") +
            "el " +
            objs[o].split(" ").slice(1).join(" ") +
            " " +
            names[i],
        )
        .join(". ") + ".";
    if (m === 3)
      text =
        "No muevas el " + objs[5].split(" ").slice(1).join(" ") + ". " + text;
    let light = pick(["verde", "rojo"]);
    if (m === 4) {
      text =
        "Si el semáforo está verde, " +
        text +
        " Si está rojo, pon el " +
        objs[5].split(" ").slice(1).join(" ") +
        " " +
        names[0] +
        ".";
      if (light === "rojo") answer = [[5, 0]];
      big(p, light === "verde" ? "🟢" : "🔴");
    }
    if (m === 5)
      text =
        "Coloca " +
        answer.length +
        " copias de " +
        objs[0].split(" ").slice(1).join(" ") +
        ". Una " +
        target.map((i) => names[i]).join(", otra ") +
        ".";
    ask(
      "Escucha. Elige un objeto y toca su destino" +
        (m === 1 ? " en el orden indicado." : "."),
      "Comprueba las posiciones y los objetos.",
      text,
    );
    if (area === 2 || area === 4) {
      const panorama = svg(p, 480, 100);
      shape(panorama, "rect", { width: 480, height: 100, fill: "#cce9f5" });
      shape(panorama, "circle", { cx: 440, cy: 24, r: 17, fill: "#ffc65c" });
      shape(panorama, "rect", {
        y: 76,
        width: 480,
        height: 24,
        fill: "#89bd81",
      });
      for (let i = 0; i < 8; i++) {
        const x = i * 59 + 8,
          h = 30 + ((i * 19) % 34);
        if (area === 4) {
          shape(panorama, "rect", {
            x,
            y: 80 - h,
            width: 53,
            height: h,
            fill: colors[i % 7],
          });
          for (let j = 0; j < 3; j++)
            shape(panorama, "rect", {
              x: x + 6 + j * 15,
              y: 86 - h,
              width: 10,
              height: 13,
              fill: "#285667",
            });
        } else {
          shape(panorama, "rect", {
            x: x + 17,
            y: 80 - h / 2,
            width: 8,
            height: h / 2,
            fill: "#8f572d",
          });
          shape(panorama, "circle", {
            cx: x + 21,
            cy: 76 - h / 2,
            r: h / 3,
            fill: i % 2 ? "#318054" : "#578d36",
          });
        }
      }
    }
    let r = row(p),
      listen = btn(
        r,
        "🔊 Escuchar",
        () => {
          say(text);
          sayCount++;
          listen.textContent = "🔊 Escuchar · " + sayCount;
          if (sayCount > 1) support();
          if (settings.once) listen.disabled = true;
        },
        "gold",
      );
    select(
      r,
      "Audio",
      ["Repetible", "Una vez"],
      (i) => {
        settings.once = i;
        listen.disabled = !!i && sayCount > 0;
      },
      settings.once || 0,
    );
    btn(r, "Ver instrucciones", () => {
      support();
      msg(text);
    });
    const order = shuffle(list(objs.length));
    let tray = row(p),
      scene = grid(p, 3);
    tray.classList.add("is-tray");
    scene.classList.add("is-scene");
    const steps = note(p, ""),
      history = [];
    function draw() {
      steps.textContent = placed
        .map(([o, i], j) => j + 1 + ". " + objs[o] + " " + names[i])
        .join(" · ");
      tray.replaceChildren();
      scene.replaceChildren();
      order.forEach((i) => {
        const item = btn(
          tray,
          objs[i],
          () => {
            sel = i;
            draw();
          },
          sel === i ? "on" : "",
        );
        item.onpointerdown = (e) => {
          item.setPointerCapture(e.pointerId);
          item.onpointerup = (ev) => {
            const dest = document
              .elementFromPoint(ev.clientX, ev.clientY)
              ?.closest("button");
            if (scene.contains(dest)) {
              sel = i;
              dest.click();
            }
          };
        };
      });
      names.forEach((v, i) => {
        let o = placed.find((a) => a[1] === i);
        let b = btn(
          scene,
          (o ? objs[o[0]].split(" ")[0] : icons[i]) + "\n" + v,
          () => {
            if (sel === null && !o) return;
            history.push(placed);
            placed = placed.filter(
              (a) => a[1] !== i && (m === 5 || a[0] !== sel),
            );
            if (sel !== null) placed.push([sel, i]);
            sel = null;
            draw();
          },
          o ? "on" : "",
        );
        b.style.fontSize = ".93rem";
      });
    }
    draw();
    btn(p, "Deshacer paso", () => {
      if (history.length) placed = history.pop();
      sel = null;
      draw();
    });
    btn(p, "Rehacer", () => {
      placed = [];
      history.length = 0;
      sel = null;
      draw();
    });
    btn(
      p,
      "Comprobar",
      () =>
        grade(
          placed.length === answer.length &&
            answer.every(([o, i], j) =>
              m === 1
                ? String(placed[j]) === String([o, i])
                : placed.some((a) => a[0] === o && a[1] === i),
            ),
          placed.map(([o, i]) => objs[o] + " " + names[i]).join(", ") +
            " · Audios " +
            sayCount,
        ),
      "gold",
    );
  };
  handlers.vistazo = (p, m, l) => {
    let n = 1 + rnd([4, 7, 10][l]),
      other = 1 + rnd(10),
      goal = [10, 20, 100][l],
      ans = n;
    if (m === 1) ans = n = 1 + rnd(6);
    if (m === 7) {
      n = l === 2 ? 10 * (1 + rnd(9)) : n;
      ans = goal - n;
    }
    const dice = (k) => "⚀⚁⚂⚃⚄⚅"[k - 1],
      frame = (n, w = 5) =>
        list(w * 2, (i) => (i < n ? "●" : "○"))
          .join("")
          .replace(new RegExp("^(.{" + w + "})"), "$1\n"),
      hands = (i) => "●".repeat(i) + "○".repeat(Math.max(0, 5 - i));
    let t = [
      frame(n),
      dice(n),
      dice(Math.ceil(n / 2)) + " │ " + (n > 1 ? dice(Math.floor(n / 2)) : "□"),
      frame(n),
      hands(Math.min(n, 5)) + " " + hands(clamp(n - 5, 0, 5)),
      list(Math.floor(n / 3), () => "●●●").join("   ") +
        "   " +
        "●".repeat(n % 3),
      frame(n) + "\n ─── \n" + frame(other),
      goal === 100
        ? frame(n / 10) + "\n● = 10"
        : goal === 20
          ? frame(n) + "\n" + frame(0)
          : frame(n),
    ][m];
    if (m === 0)
      t = shuffle(list(12, (i) => (i < n ? "●" : "·")))
        .join("")
        .match(/.{4}/g)
        .join("\n");
    ask(
      m === 6
        ? "Compara arriba y abajo."
        : m === 7
          ? "¿Cuánto falta para completar " + goal + "?"
          : "¿Cuántos hay?",
      "Busca grupos de dos o cinco. Puedes repetir.",
      t,
    );
    let face = big(p, "¿Preparado?");
    face.style.whiteSpace = "pre-wrap";
    face.style.fontFamily = "monospace";
    let r = row(p),
      dur = settings.dur ?? 1;
    select(
      r,
      "Exposición",
      ["Sin límite", "3 segundos", "2 segundos", "1 segundo"],
      (i) => {
        settings.dur = i;
        play();
      },
      dur,
    );
    let a = el(p, "div");
    btn(
      r,
      "Mostrar",
      () => {
        if (sayCount++) support();
        clearTimeout(timer);
        face.textContent = t;
        face.style.fontSize = "clamp(1rem,5vw,2rem)";
        if (m === 4) {
          face.replaceChildren();
          let v = svg(face, 300, 155);
          for (let j = 0; j < 2; j++) {
            const palm = shape(v, "g", {
              transform: j ? "translate(300 0) scale(-1 1)" : "translate(0 0)",
            });
            const tone = j ? "#ba7950" : "#efbd86";
            for (let k = 0; k < 4; k++) {
              const y = n > j * 5 + k ? [24, 9, 16, 34][k] : 73;
              shape(palm, "rect", {
                x: 22 + 22 * k,
                y,
                width: 19,
                height: 106 - y,
                rx: 10,
                fill: tone,
                stroke: "#6e4433",
              });
            }
            shape(palm, "rect", {
              x: 22,
              y: 87,
              width: 85,
              height: 59,
              rx: 22,
              fill: tone,
            });
            if (n >= 5 * (j + 1))
              shape(palm, "path", {
                d: "M94 118L128 75",
                stroke: tone,
                "stroke-width": 22,
                "stroke-linecap": "round",
              });
          }
        }
        a.replaceChildren();
        function end() {
          if (dur) face.textContent = "¿?";
          if (m === 6)
            choices(
              a,
              ["Arriba", "Abajo", "Iguales"],
              n > other ? "Arriba" : other > n ? "Abajo" : "Iguales",
            );
          else numeric(a, ans, t);
        }
        if (dur) timer = setTimeout(end, (4 - dur) * 1000);
        else end();
      },
      "gold",
    );
  };
  handlers.equivalencias = (p, m, l) => {
    let d = pick(
        [
          [2, 3],
          [2, 3, 4, 5],
          [3, 4, 5, 6],
        ][l],
      ),
      n = 1 + rnd(d - 1),
      den = [2, 3, 4, 5, 6, 8, 9, 10, 12],
      parts = [],
      whole = 360;
    ask(
      [
        "Forma barras igual de largas con repartos diferentes.",
        "Construye " + n + "/" + d + " con piezas de otro tamaño.",
        "Completa la unidad a partir de " + n + "/" + d + ".",
        "Representa " +
          n +
          "/" +
          d +
          " + 1/" +
          d * 2 +
          " con dos tamaños distintos.",
      ][m],
      "Piensa en cuántas piezas pequeñas caben en una grande.",
    );
    let top = [],
      a = el(p, "div"),
      b = el(p, "div"),
      active = 1;
    if (m === 0)
      select(
        row(p),
        "Añadir a",
        ["Barra superior", "Barra inferior"],
        (i) => (active = i),
        1,
      );
    if (m) top = Array(n).fill(d);
    if (m === 3) top.push(2 * d);
    if (m === 2) parts = [...top];
    let total = (v) => v.reduce((s, x) => s + whole / x, 0);
    function bar(box, v) {
      box.replaceChildren();
      let g = el(box, "div", "", "is-bar");
      v.forEach((k) => {
        let e = el(g, "span", "1/" + k);
        e.style.width = 100 / k + "%";
        e.style.fontSize = ".8rem";
        e.style.background = colors[den.indexOf(k) % 7];
      });
      el(box, "small", v.map((x) => "1/" + x).join(" + ") || "Vacía");
    }
    const scale = el(p, "div"),
      overlay = el(p, "div");
    let overlayOn = false;
    btn(p, "Superponer / separar", () => {
      overlayOn = !overlayOn;
      draw();
    });
    function draw() {
      bar(a, top);
      bar(b, parts);
      scale.replaceChildren();
      const axis = svg(scale, 400, 72);
      shape(axis, "path", {
        d: "M20 33H380",
        stroke: "#153d37",
        "stroke-width": 2,
      });
      for (let i = 0; i <= 4; i++) {
        shape(axis, "path", {
          d: "M" + (20 + 90 * i) + " 28v12",
          stroke: "#153d37",
        });
        shape(axis, "text", {
          x: 20 + 90 * i,
          y: 60,
          "text-anchor": "middle",
        }).textContent = ["0", "¼", "½", "¾", "1"][i];
      }
      for (const [v, y, color] of [
        [top, 24, "#126b85"],
        [parts, 41, "#a74300"],
      ])
        shape(axis, "circle", { cx: 20 + total(v), cy: y, r: 7, fill: color });
      if (l === 2)
        note(
          scale,
          "Superior ≈ " +
            (total(top) / 360).toFixed(3).replace(".", ",") +
            " · Inferior ≈ " +
            (total(parts) / 360).toFixed(3).replace(".", ","),
        );
      overlay.replaceChildren();
      if (!overlayOn) return;
      let g = svg(overlay, 360, 65);
      [top, parts].forEach((v, j) => {
        let x = 0;
        for (let d of v) {
          shape(g, "rect", {
            x,
            y: 5 + j * 18,
            width: 360 / d,
            height: 36,
            fill: j ? "#f6994b" : "#3997b1",
            "fill-opacity": 0.65,
            stroke: "#244a43",
          });
          x += 360 / d;
        }
      });
      note(
        overlay,
        "Azul · superior. Naranja · inferior. Compara los extremos y las divisiones.",
      );
    }
    draw();
    let r = row(p);
    for (let k of den)
      if (m !== 1 || k !== d)
        btn(r, "+ 1/" + k, () => {
          let arr = active ? parts : top;
          if (total(arr) + whole / k > whole)
            return msg("Esa pieza sobrepasa la unidad.");
          arr.push(k);
          draw();
        });
    btn(p, "Deshacer", () => {
      let v = active ? parts : top;
      if (m !== 2 || v.length > n) v.pop();
      draw();
    });
    btn(
      p,
      "Comprobar",
      () =>
        grade(
          total(parts) > 0 &&
            total(parts) === (m === 2 ? whole : total(top)) &&
            (m !== 0 || !same([...parts].sort(), [...top].sort())) &&
            (m !== 3 || new Set(parts).size >= 2),
          b.textContent,
          "Compara los extremos de las barras. Usa piezas diferentes.",
        ),
      "gold",
    );
  };
  handlers.azar = (p, m, l) => {
    const finish = [5, 10, 20][l];
    let n = settings.sides || 6,
      weights =
        m === 2 ? [settings.red || 3, 2, 1] : Array(m === 1 ? 2 : n).fill(1),
      labels =
        m === 1
          ? ["Cara", "Cruz"]
          : m === 2
            ? ["Coral", "Verde", "Azul"]
            : weights.map((_, i) => String(i + 1));
    let total = weights.reduce((a, b) => a + b),
      counts = weights.map(() => 0),
      r = row(p);
    if (m === 2)
      select(
        r,
        "Sectores coral",
        [1, 2, 3, 4, 5, 6],
        (i) => {
          settings.red = i + 1;
          play();
        },
        weights[0] - 1,
      );
    if (m === 0 || m === 3)
      select(
        r,
        "Caras",
        [4, 6, 8],
        (i) => {
          settings.sides = [4, 6, 8][i];
          play();
        },
        [4, 6, 8].indexOf(n),
      );
    ask(
      "Predice qué resultado tiene más posibilidades antes de lanzar.",
      "Compara cuántos sectores o caras corresponden a cada resultado. Si todos tienen el mismo peso, hay empate.",
    );
    const equal = "Todos por igual",
      leaders = labels.filter((_, i) => weights[i] === Math.max(...weights)),
      answer = leaders.length === labels.length ? equal : leaders.join(" y ");
    let visual = big(p, m === 1 ? "🪙" : m === 3 ? "🏁" : "🎲"),
      board = el(p, "div"),
      panel = row(p),
      hist = note(p, "Sin tiradas todavía"),
      palette = ["#ff957f", "#83d5ae", "#90baff", ...colors];
    function draw(index) {
      board.replaceChildren();
      let sum = counts.reduce((s, v) => s + v, 0);
      if (m === 2) {
        let pos = 0;
        visual.style.background =
          "conic-gradient(" +
          weights
            .map(
              (v, i) =>
                palette[i] +
                " " +
                (100 * pos) / total +
                "% " +
                (100 * (pos += v)) / total +
                "%",
            )
            .join(",") +
          ")";
        visual.style.width = "165px";
        visual.style.borderRadius = "50%";
        visual.style.aspectRatio = "1";
        visual.style.fontSize = "1.3rem";
        visual.textContent = index == null ? "Ruleta" : labels[index];
      } else if (index != null)
        visual.textContent =
          (m === 3 ? "🚗 " : m === 1 ? "🪙 " : "🎲 ") + labels[index];
      labels.forEach((v, i) => {
        el(
          board,
          "b",
          v +
            " · " +
            counts[i] +
            " veces · " +
            (sum ? ((100 * counts[i]) / sum).toFixed(1) : 0) +
            " % · Teórica " +
            weights[i] +
            "/" +
            total,
        );
        let e = el(el(board, "div", "", "is-bar"), "span", m === 3 ? "🚗" : "");
        e.style.background = palette[i];
        e.style.width =
          (100 * counts[i]) / Math.max(1, m === 3 ? finish : sum) + "%";
        e.style.justifyContent = "end";
      });
      hist.textContent =
        sum +
        " tiradas. " +
        (sum
          ? "En cabeza · " +
            labels
              .filter((_, i) => counts[i] === Math.max(...counts))
              .join(", ") +
            ". En pocas tiradas puede ganar cualquiera."
          : "Haz tu predicción.");
      if (m === 3)
        hist.textContent +=
          " Meta · " +
          finish +
          (counts.includes(finish)
            ? " ¡Ha ganado el " +
              labels[counts.indexOf(finish)] +
              "! Reinicia para correr de nuevo."
            : " pasos.");
      if (sum) hist.textContent += " Predicción correcta · " + answer + ".";
      if (m === 3)
        for (const button of panel.children)
          if (button.textContent.startsWith("+"))
            button.disabled = counts.includes(finish);
    }
    draw();
    let opts = row(p);
    for (let t of [...labels, ...(m === 2 ? ["Coral y Verde"] : []), equal])
      btn(opts, t, () => {
        grade(
          t === answer,
          t,
          "Revisa el peso de cada resultado.",
          "Compara ahora la predicción con las frecuencias.",
        );
        if (!done) return;
        opts.replaceChildren();
        for (let n of [1, 10, 50, 100, 1000])
          btn(panel, "+" + n, () => {
            let k;
            for (let j = 0; j < n; j++) {
              if (m === 3 && counts.includes(finish)) break;
              let v = rnd(total);
              k = weights.findIndex((w) => (v -= w) < 0);
              counts[k]++;
            }
            if (k != null) draw(k);
          });
        btn(panel, "Reiniciar", () => {
          counts.fill(0);
          draw();
        });
      });
  };
  function svg(p, w, h = w) {
    let s = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    p.append(s);
    s.setAttribute("viewBox", "0 0 " + w + " " + h);
    s.classList.add("is-board");
    return s;
  }
  function shape(s, tag, attrs) {
    let e = document.createElementNS(s.namespaceURI, tag);
    for (let [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
    s.append(e);
    return e;
  }
  function coords(e, s) {
    let a = new DOMPoint(e.clientX, e.clientY).matrixTransform(
      s.getScreenCTM().inverse(),
    );
    return [a.x, a.y];
  }
  function polygon(s, points, color) {
    return shape(s, "polygon", {
      points: points.join(" "),
      fill: color,
      stroke: "#194b4a",
      "stroke-width": 2,
      "fill-opacity": 0.72,
      "stroke-linejoin": "round",
    });
  }
  handlers.geoplano = (p, m, l) => {
    let side = [5, 7, 9][l],
      k = 1 + rnd(side - 2),
      target = m === 1 ? 2 * (k + 1) : k;
    ask(
      [
        "Crea un polígono uniendo clavijas.",
        "Construye un perímetro de " + target + " unidades.",
        "Construye un área de " + target + " cuadrados.",
        "Forma un triángulo de área " + String(k / 2).replace(".", ",") + ".",
        "Cubre la mitad del tablero.",
        "Forma dos figuras de igual área y distinto perímetro.",
      ][m],
      "Cada espacio entre dos puntos vale 1. Usa rectángulos o triángulos. Para comparar, guarda la primera figura.",
    );
    let points = [],
      first = null,
      s = svg(p, 400),
      info = note(p, ""),
      unit = 350 / (side - 1),
      xy = ([x, y]) => [25 + x * unit, 25 + y * unit],
      area,
      len,
      valid;
    let hide = !!settings.hideMeasures;
    btn(p, "Ocultar / mostrar medidas", () => {
      hide = !hide;
      settings.hideMeasures = hide;
      draw();
    });
    function draw() {
      s.replaceChildren();
      area = 0;
      len = 0;
      valid = true;
      if (first) polygon(s, first.points.map(xy), "#c4b8ff");
      if (points.length >= 2) polygon(s, points.map(xy), "#6dd5b6");
      const cross = ([x, y], [a, b], [c, d]) =>
        (a - x) * (d - y) - (b - y) * (c - x);
      const between = (a, b, c) =>
        c.every(
          (x, i) => x >= Math.min(a[i], b[i]) && x <= Math.max(a[i], b[i]),
        );
      const next = (i) => points[(i + 1) % points.length];
      points.forEach((a, i) => {
        let b = next(i);
        area += cross([0, 0], a, b);
        len += Math.hypot(a[0] - b[0], a[1] - b[1]);
        points.forEach((c, j) => {
          if (c !== a && c !== b && !cross(a, b, c) && between(a, b, c))
            valid = false;
          let d = next(j);
          if (
            cross(a, b, c) * cross(a, b, d) < 0 &&
            cross(c, d, a) * cross(c, d, b) < 0
          )
            valid = false;
        });
      });
      area = Math.abs(area) / 2;
      valid = valid && area > 0;
      info.textContent = hide
        ? "Predice el área y el perímetro antes de mostrar las medidas."
        : "Área " +
          String(area).replace(".", ",") +
          " u² · Perímetro " +
          len.toFixed(2) +
          " u" +
          (points.length >= 3 && !valid
            ? " · Evita cruces o líneas superpuestas."
            : "") +
          (first
            ? " · Guardada " +
              String(first.area).replace(".", ",") +
              " u² / " +
              first.len.toFixed(2) +
              " u"
            : "");
      list(side * side, (i) => {
        let pt = [i % side, Math.floor(i / side)],
          [cx, cy] = xy(pt),
          j = points.findIndex((q) => same(q, pt));
        let dot = shape(s, "circle", {
          cx,
          cy,
          r: j < 0 ? 6 : 10,
          fill: j < 0 ? "#46796e" : "#df6821",
          stroke: "transparent",
          "stroke-width": 18,
          tabindex: 0,
          role: "button",
          "aria-label": "Clavija " + pt.join(","),
        });
        let skipClick = false;
        dot.onpointerdown = (e) => {
          if (j < 0) return;
          skipClick = false;
          dot.setPointerCapture(e.pointerId);
          dot.onpointerup = (ev) => {
            dot.onpointerup = null;
            const end = coords(ev, s).map((z) =>
              clamp(Math.round((z - 25) / unit), 0, side - 1),
            );
            if (!same(end, pt)) {
              skipClick = true;
              if (!points.some((a) => same(a, end))) {
                points[j] = end;
                draw();
              }
            }
          };
        };
        dot.onclick = () => {
          if (skipClick) {
            skipClick = false;
            return;
          }
          if (j < 0) points.push(pt);
          else points.splice(j, 1);
          draw();
        };
        dot.onkeydown = (e) => {
          if (e.key === "Enter") dot.onclick();
        };
      });
    }
    draw();
    let controls = row(p);
    btn(controls, "Deshacer", () => {
      points.pop();
      draw();
    });
    btn(controls, "Limpiar", () => {
      points = [];
      draw();
    });
    if (m === 5 || !m)
      btn(controls, "Guardar figura", () => {
        if (!valid) return msg("Cierra primero una figura sin cruces.");
        first = { area, len, points };
        points = [];
        draw();
      });
    btn(
      controls,
      "Comprobar",
      () =>
        grade(
          valid &&
            [
              true,
              Math.abs(len - target) < 0.001,
              area === k,
              points.length === 3 && area === k / 2,
              area === (side - 1) ** 2 / 2,
              first && first.area === area && Math.abs(first.len - len) > 0.01,
            ][m],
          info.textContent,
          "Revisa los vértices y las medidas.",
        ),
      "gold",
    );
  };
  handlers.transforma = (p, m, l) => {
    const side = 9,
      base = sample([
        "013647",
        "014785",
        "034521",
        "012457",
        "143678",
        "345178",
        "013457",
        "147025",
        "034781",
        "124567",
        "345612",
        "036741",
        "410325",
        "301456",
        "415872",
        "634125",
        "014578",
        "123467",
        "134578",
        "743021",
      ])
        .slice(0, 4 + l)
        .split("")
        .map((i) => [i % 3, Math.floor(i / 3)]),
      rot = pick([1, 2, 3]),
      axis = rnd(3),
      dx = 2 + rnd(3),
      dy = 1 + rnd(3);
    const initial = base.map(([x, y]) =>
      m === 4 ? [x * 2, y * 2] : m === 3 ? [x, y] : [x + 1, y + 1],
    );
    let target = initial.map(([x, y]) => {
      if (m === 0) return [x + dx, y + dy];
      if (m === 1 || m === 5) {
        for (let i = 0; i < rot; i++) [x, y] = [8 - y, x];
        return m === 5 ? [8 - x, y] : [x, y];
      }
      if (m === 2)
        return [
          [8 - x, y],
          [x, 8 - y],
          [y, x],
        ][axis];
      return [x * (m === 3 ? 2 : 0.5), y * (m === 3 ? 2 : 0.5)];
    });
    let giro = "Gira " + rot * 90 + "° en sentido horario alrededor del centro";
    ask(
      [
        "Mueve " + dx + " a la derecha y " + dy + " hacia abajo.",
        giro + ".",
        "Refleja en el eje " +
          ["vertical central", "horizontal central", "diagonal ↘"][axis] +
          ".",
        "Duplica las distancias desde la esquina superior izquierda.",
        "Reduce a la mitad desde la esquina superior izquierda.",
        giro + " y después refleja sobre el eje vertical central.",
      ][m],
      "Transforma cada punto por separado. El centro es la quinta casilla de la quinta fila.",
    );
    note(
      p,
      "● Original · ✓ Tu propuesta · Selecciona también los puntos que coincidan.",
    );
    let g = grid(p, side),
      chosen = new Set(),
      ids = target.map(([x, y]) => y * side + x);
    list(81, (i) => {
      let x = i % side,
        y = Math.floor(i / side),
        src = initial.some((v) => same(v, [x, y])),
        b = btn(g, src ? "●" : "", () => {
          chosen.has(i) ? chosen.delete(i) : chosen.add(i);
          b.classList.toggle("on");
          b.textContent = chosen.has(i) ? "✓" : src ? "●" : "";
        });
      b.setAttribute("aria-label", "Columna " + (x + 1) + " fila " + (y + 1));
      if (src) b.style.background = "#ffdb90";
      if (
        (m === 2 && [x === 4, y === 4, x === y][axis]) ||
        (i === 40 && [1, 5].includes(m))
      )
        b.style.borderColor = "#bd421c";
    });
    btn(
      p,
      "Comprobar",
      () =>
        grade(
          chosen.size === ids.length && ids.every((i) => chosen.has(i)),
          [...chosen],
          "Tienes " +
            ids.filter((i) => chosen.has(i)).length +
            " de " +
            ids.length +
            " puntos en su sitio.",
        ),
      "gold",
    );
  };
  const draftKey = (name) => "aula46." + name + "." + location.search;
  function restore(name) {
    try {
      return JSON.parse(sessionStorage.getItem(draftKey(name)));
    } catch {
      return null;
    }
  }
  function storeDraft(name, data) {
    try {
      sessionStorage.setItem(draftKey(name), JSON.stringify(data));
    } catch {
      msg("No hay espacio para guardar el borrador. Mantén abierta la página.");
    }
  }
  const routeDraft = restore("patio");
  let patio = routeDraft?.patio || [],
    studentMap = !!routeDraft?.studentMap,
    editorCode = routeDraft?.editorCode || "",
    photo = routeDraft?.photo || "",
    comic = null;
  handlers.exploradores = (p, m, l) => {
    const side = [5, 6, 8][l],
      code = (i) => "ABCDEFGH"[i % side] + (1 + Math.floor(i / side)),
      xy = (i) =>
        "(" + (1 + (i % side)) + ", " + (side - Math.floor(i / side)) + ")",
      format = m === 1 ? xy : code;
    if (m === 8) {
      const meters = pick(
          [
            [2, 5, 10],
            [5, 10, 20, 25],
            [25, 50, 100],
          ][l],
        ),
        distance = 2 + rnd(4 + l),
        extra = l ? 1 + rnd(4) : 0;
      ask(
        "¿Cuántos metros se recorren por el camino marcado?",
        "Cuenta tramos, no marcas. Multiplica por los metros que representa cada tramo.",
      );
      const map = svg(p, 360, 235);
      map.classList.add("is-sky");
      for (let y = 0; y < 5; y++)
        for (let x = 0; x < 8; x++)
          shape(map, "circle", {
            cx: 25 + x * 43,
            cy: 24 + y * 43,
            r: 3,
            fill: "#608775",
          });
      shape(map, "path", {
        d: "M25 24 h" + 43 * distance + " v" + 43 * extra,
        stroke: "#a03c18",
        "stroke-width": 5,
        "stroke-dasharray": "9 5",
        fill: "none",
      });
      for (const [x, y, t] of [
        [25, 24, "A"],
        [25 + 43 * distance, 24 + 43 * extra, "B"],
      ])
        shape(map, "text", {
          x,
          y: y + 22,
          "text-anchor": "middle",
        }).textContent = t;
      note(
        p,
        "De una marca a la siguiente hay 1 cm en el plano. Cada centímetro representa " +
          meters +
          " m.",
      );
      return numeric(
        p,
        (distance + extra) * meters,
        distance + extra + " tramos de " + meters + " m.",
      );
    }
    if (m === 7) {
      const updatePrompt = () => {
        prompt.textContent = studentMap
          ? "Busca las balizas y escribe sus claves en orden."
          : "Carga el plano del patio y toca cada punto de control en orden.";
      };
      ask(
        studentMap
          ? "Busca las balizas y escribe sus claves en orden."
          : "Carga el plano del patio y toca cada punto de control en orden.",
        "Los códigos identifican balizas físicas. El plano se queda en esta pestaña.",
      );
      let file = el(p, "input");
      file.hidden = studentMap;
      file.type = "file";
      file.accept = "image/png,image/jpeg,image/webp";
      note(
        p,
        "Usa una imagen sin datos personales. Guarda los QR para situarlos en el patio. El alumnado anota las claves en el orden de su recorrido.",
      );
      let map = el(p, "div");
      map.style.cssText =
        "position:relative;background:#d9ebd0;border-radius:12px;cursor:crosshair;";
      let imgEl = null;
      let controls = row(p),
        cards = el(p, "div", "", "is-split"),
        studentBox = el(p, "div");
      const savePatio = () =>
        storeDraft("patio", { photo, patio, studentMap, editorCode });
      function addMarker(x, y, v, i) {
        let point = el(map, "b", i + 1);
        point.dataset.marker = i;
        point.style.cssText =
          "position:absolute;transform:translate(-50%,-50%);background:#a03719;color:white;border-radius:50%;width:32px;height:32px;display:grid;place-items:center;left:clamp(16px," +
          100 * x +
          "%,100% - 16px);top:clamp(16px," +
          100 * y +
          "%,100% - 16px)";
        if (studentMap) return;
        let c = note(cards, "Baliza " + (i + 1) + " · Clave " + v + "\n"),
          qr = window.renderQrSvg("Baliza " + (i + 1) + " · " + v, 156);
        el(c, "div").innerHTML = qr;
        let a = el(c, "a", "Guardar QR");
        a.href = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(qr);
        a.download = "baliza-" + (i + 1) + ".svg";
      }
      function renderControls() {
        controls.replaceChildren();
        if (patio.length)
          btn(
            controls,
            studentMap ? "Volver a editar" : "Iniciar recorrido",
            () => {
              if (!studentMap) {
                const value = window.prompt(
                  "Elige un código de 4 cifras para volver a editar en esta pestaña. Es un bloqueo de aula local.",
                );
                if (!/^\d{4}$/.test(value || ""))
                  return msg("Usa cuatro cifras para iniciar el recorrido.");
                editorCode = value;
              } else if (
                window.prompt("Código de edición del recorrido") !== editorCode
              )
                return msg("Edición bloqueada.");
              studentMap = !studentMap;
              renderPatio(false);
            },
            "gold",
          );
        if (!studentMap) {
          btn(controls, "Deshacer", () => {
            if (!patio.length) return;
            patio.pop();
            map.querySelectorAll("b[data-marker]").forEach((n) => n.remove());
            cards.replaceChildren();
            patio.forEach(([x, y, v], i) => addMarker(x, y, v, i));
            if (!patio.length) renderControls();
            savePatio();
          });
          btn(controls, "Borrar plano", () => {
            if (confirm("¿Borrar plano y balizas?")) {
              photo = "";
              patio = [];
              renderPatio(true);
            }
          });
          btn(controls, "Cambiar orden", () => {
            patio = shuffle(patio);
            map.querySelectorAll("b[data-marker]").forEach((n) => n.remove());
            cards.replaceChildren();
            patio.forEach(([x, y, v], i) => addMarker(x, y, v, i));
            savePatio();
          });
        }
        if (patio.length && photo)
          btn(controls, "Guardar plano", async () => {
            const img = map.querySelector("img");
            try {
              await img.decode();
            } catch {
              return msg("Elige otro archivo de imagen.");
            }
            const canvas = document.createElement("canvas");
            canvas.width = Math.min(2200, img.naturalWidth);
            canvas.height = Math.round(
              (canvas.width * img.naturalHeight) / img.naturalWidth,
            );
            const ctx = canvas.getContext("2d"),
              r = Math.max(9, Math.min(canvas.width, canvas.height) * 0.026);
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.font = "bold " + Math.round(r) + "px sans-serif";
            patio.forEach(([x, y], i) => {
              let a = clamp(x * canvas.width, r, canvas.width - r),
                b = clamp(y * canvas.height, r, canvas.height - r);
              ctx.beginPath();
              ctx.arc(a, b, r, 0, Math.PI * 2);
              ctx.fillStyle = "#a03719";
              ctx.fill();
              ctx.strokeStyle = "white";
              ctx.lineWidth = 2;
              ctx.stroke();
              ctx.fillStyle = "white";
              ctx.fillText(String(i + 1), a, b);
            });
            const link = document.createElement("a");
            link.download = "recorrido.png";
            link.href = canvas.toDataURL();
            link.click();
          });
      }
      function renderPatio(rebuildImg = false) {
        updatePrompt();
        file.hidden = studentMap;
        map.style.aspectRatio = photo ? "" : "1.6";
        if (rebuildImg) {
          if (imgEl) {
            imgEl.remove();
            imgEl = null;
          }
          if (photo) {
            imgEl = el(map, "img");
            imgEl.src = photo;
            imgEl.style.cssText = "display:block;width:100%;height:auto";
            map.prepend(imgEl);
          }
        }
        map.querySelectorAll("b[data-marker]").forEach((n) => n.remove());
        cards.replaceChildren();
        patio.forEach(([x, y, v], i) => addMarker(x, y, v, i));
        renderControls();
        studentBox.replaceChildren();
        if (patio.length && studentMap) {
          let answer = field(studentBox, "Claves separadas por espacios");
          btn(
            studentBox,
            "Validar recorrido",
            () =>
              grade(
                same(
                  answer.value.trim().split(/\s+/),
                  patio.map((v) => v[2]),
                ),
                answer.value,
              ),
            "gold",
          );
        }
        savePatio();
      }
      file.onchange = () => {
        let f = file.files[0];
        if (!f) return;
        if (!["image/jpeg", "image/png", "image/webp"].includes(f.type))
          return msg("Elige una imagen PNG, JPG o WebP.");
        const image = new Image(),
          url = URL.createObjectURL(f);
        image.onload = () => {
          URL.revokeObjectURL(url);
          if (!file.isConnected) return;
          let canvas = document.createElement("canvas"),
            ratio = Math.min(1, 1400 / Math.max(image.width, image.height));
          canvas.width = Math.max(1, image.width * ratio);
          canvas.height = Math.max(1, image.height * ratio);
          canvas
            .getContext("2d")
            .drawImage(image, 0, 0, canvas.width, canvas.height);
          photo = canvas.toDataURL("image/jpeg", 0.83);
          patio = [];
          renderPatio(true);
        };
        image.onerror = () => {
          URL.revokeObjectURL(url);
          msg("No se pudo leer la imagen.");
        };
        image.src = url;
      };
      map.onclick = (e) => {
        if (studentMap) return;
        let b = map.getBoundingClientRect();
        if (!b.width || !b.height) return;
        if (patio.length >= 15) return msg("Máximo de 15 balizas.");
        const nx = (e.clientX - b.left) / b.width,
          ny = (e.clientY - b.top) / b.height;
        if (
          patio.some(
            ([x, y]) =>
              Math.hypot((nx - x) * b.width, (ny - y) * b.height) < 40,
          )
        )
          return msg(
            "Separa un poco las balizas para poder leer los números.",
          );
        let code = 1000 + rnd(9000);
        while (patio.some((v) => v[2] === code)) code = 1000 + rnd(9000);
        const idx = patio.length;
        patio.push([nx, ny, code]);
        addMarker(nx, ny, code, idx);
        if (patio.length === 1) renderControls();
        savePatio();
      };
      renderPatio(true);
      return;
    }
    let points = shuffle(list(side * side)),
      target = points[0],
      start = points[1],
      path = [],
      icons = ["🌳", "⛲", "🏫", "⚽", "🌉", "🌷"],
      names = ["árbol", "fuente", "escuela", "campo", "puente", "jardín"],
      symbols = new Map(points.slice(0, 6).map((v, i) => [v, icons[i]])),
      q = "",
      tip = "Primero la columna y después la fila.",
      custom = m === 6;
    if (m === 0) q = "Encuentra la casilla " + code(target) + ".";
    if (m === 1) {
      q = "Desentierra el tesoro en " + xy(target) + ".";
      tip = "El origen está abajo a la izquierda. Avanza a la derecha y sube.";
    }
    if (m === 3) {
      let i = rnd(6);
      target = points[i];
      q = "Localiza el " + names[i] + ".";
      tip = "Busca en la leyenda el símbolo correspondiente.";
      note(p, icons.map((v, i) => v + " " + names[i]).join(" · "));
    }
    if (m === 2 || m === 4) {
      let pos = start,
        steps = [],
        dirs = [
          [-side, "norte"],
          [1, "este"],
          [side, "sur"],
          [-1, "oeste"],
        ];
      if (l > 0)
        dirs.push(
          [1 - side, "noreste"],
          [-1 - side, "noroeste"],
          [side + 1, "sureste"],
          [side - 1, "suroeste"],
        );
      list(m === 2 ? 1 : 3 + l * 2, () => {
        let [d, name] = pick(
          dirs.filter(
            ([d]) =>
              pos + d >= 0 &&
              pos + d < side * side &&
              Math.abs(((pos + d) % side) - (pos % side)) <= 1,
          ),
        );
        steps.push(name);
        pos += d;
      });
      target = pos;
      q =
        "Desde la bandera avanza una casilla por paso. " +
        steps.join(" → ") +
        ".";
      tip = "Norte arriba, este derecha, sur abajo y oeste izquierda.";
      symbols.clear();
      symbols.set(start, "🚩");
    }
    let shared = location.hash.match(/^#ruta=([568])((?:[0-9a-z]{2}){2,8})$/);
    if (m === 5) {
      if (shared && +shared[1] !== side) {
        auto = false;
        level = [5, 6, 8].indexOf(+shared[1]);
        return open(key);
      }
      path = shared
        ? shared[2].match(/../g)?.map((x) => parseInt(x, 36))
        : points.slice(0, 3 + l);
      if (!path?.length || path.some((i) => i >= side * side))
        path = points.slice(0, 3 + l);
      q = "Visita en orden · " + path.map(code).join(" → ");
    }
    if (custom) q = "Elige hasta ocho casillas y comparte tu ruta.";
    ask(q, tip);
    let preview = note(
        p,
        l
          ? "↖ NO · ↑ N · ↗ NE    /    ← O · E →    /    ↙ SO · ↓ S · ↘ SE"
          : "↑ Norte · Este →",
      ),
      g = grid(p, side + 1),
      chosen = [];
    list((side + 1) ** 2, (j) => {
      let x = j % (side + 1),
        y = Math.floor(j / (side + 1)),
        i = (y - 1) * side + x - 1;
      if (!x || !y) {
        let e = el(
          g,
          "b",
          !x && !y
            ? "🧭"
            : !x
              ? m === 1
                ? side - y + 1
                : y
              : m === 1
                ? x
                : "ABCDEFGH"[x - 1],
        );
        e.style.textAlign = "center";
        return;
      }
      let b = btn(g, symbols.get(i) || "·", () => {
        if (done) return;
        if (custom) {
          if (chosen.length < 8 && !chosen.includes(i)) {
            chosen.push(i);
            b.textContent = chosen.length;
            b.classList.add("on");
            preview.textContent = chosen.map(code).join(" → ");
          }
          return;
        }
        if (m === 5) {
          if (i !== path[chosen.length])
            return grade(false, code(i), "Busca " + code(path[chosen.length]));
          chosen.push(i);
          b.classList.add("on");
          preview.textContent = chosen.map(code).join(" → ");
          if (chosen.length === path.length) grade(true, preview.textContent);
          return;
        }
        grade(i === target, format(i), "Has tocado " + format(i) + ". " + tip);
        if (done) {
          b.textContent = m === 1 ? "💎" : "✓";
          b.classList.add("on");
        }
      });
      b.setAttribute("aria-label", format(i));
    });
    if (custom) {
      let out = el(p, "div");
      btn(
        p,
        "Crear enlace y QR",
        () => {
          if (chosen.length < 2) return msg("Elige al menos dos balizas.");
          let url =
            location.origin +
            location.pathname +
            "?libre=1#ruta=" +
            side +
            chosen.map((i) => i.toString(36).padStart(2, "0")).join("");
          out.replaceChildren();
          let a = el(out, "a", url);
          a.href = url;
          a.target = "_blank";
          a.rel = "noopener";
          try {
            el(out, "div").innerHTML = window.renderQrSvg(url, 182);
          } catch {
            note(out, "Comparte el enlace de arriba.");
          }
          written(preview.textContent);
        },
        "gold",
      );
    }
  };
  const news = [
    [
      [
        "¡Mañana no hay clase!",
        "Captura sin fecha",
        "El calendario de este curso indica día lectivo.",
        "Sin confirmar",
        "La captura carece de fecha y no hay aviso oficial.",
      ],
      [
        "El viernes abre la biblioteca.",
        "Boletín del centro del lunes",
        "El cartel actualizado anuncia apertura este viernes.",
        "Confirmado",
        "Los dos documentos coinciden.",
      ],
      [
        "Todos los libros serán gratis.",
        "Mensaje reenviado",
        "La tienda anuncia un descuento del 10 %, sin regalos.",
        "Contradicho",
        "Una rebaja no equivale a regalar.",
      ],
    ],
    [
      [
        "El parque tiene doce árboles.",
        "Inventario municipal",
        "Se pueden contar los árboles.",
        "Hecho comprobable",
        "Es una cantidad medible.",
      ],
      [
        "Es el recreo más divertido del mundo.",
        "Diario de Ana",
        "Cada persona disfruta de actividades distintas.",
        "Opinión",
        "Expresa una valoración.",
      ],
      [
        "Quizá llueva el sábado.",
        "Conversación",
        "Habla de algo que todavía no ha sucedido.",
        "Predicción",
        "Expresa una posibilidad futura.",
      ],
    ],
    [
      [
        "¡Compra hoy! El estuche que te hará triunfar.",
        "Tienda Escolar",
        "Incluye precio y botón de compra.",
        "Vender",
        "Busca que compres.",
      ],
      [
        "La sala de lectura abre a las diez.",
        "Biblioteca",
        "Horario de invierno.",
        "Informar",
        "Comunica un horario.",
      ],
      [
        "Trae tu botella reutilizable.",
        "Ecoescuela",
        "Campaña para reducir residuos.",
        "Cambiar un hábito",
        "Pide una conducta sin vender un producto.",
      ],
    ],
    [
      [
        "¡Has ganado! Envía tu clave ya.",
        "Remitente desconocido",
        "No has participado en ningún sorteo.",
        "Avisar a un adulto",
        "Nunca envíes contraseñas.",
      ],
      [
        "¿Traes la cartulina azul mañana?",
        "Compañera conocida en el aula",
        "Estáis preparando un mural.",
        "Responder sin datos privados",
        "Es una pregunta de clase.",
      ],
      [
        "Han cambiado la hora de salida.",
        "Mensaje de otro grupo",
        "La circular no menciona el cambio.",
        "Consultar al centro",
        "Pregunta a quien organiza la salida.",
      ],
    ],
    [
      [
        "Una web pública pide tu dirección.",
        "Foro de juegos",
        "No se necesita para jugar.",
        "No compartir",
        "Tu domicilio es privado.",
      ],
      [
        "Quieres publicar una foto de tu equipo.",
        "Álbum de clase",
        "Aparecen otros niños.",
        "Pedir permiso antes",
        "Avisa al docente y espera autorizaciones.",
      ],
      [
        "Elige un nombre para tu dragón.",
        "Juego de palabras",
        "Puedes inventarlo.",
        "Usar un nombre ficticio",
        "Evita usar datos reales.",
      ],
    ],
    [
      [
        "¿Cuándo empieza la carrera?",
        "Cartel antiguo · 9 h",
        "Corrección de la organización de hoy · 10 h.",
        "A las 10",
        "La corrección es más reciente.",
        [
          ["A las 9", "El cartel antiguo quedó desactualizado."],
          ["No se puede saber", "La organización ya ha publicado la hora vigente."],
        ],
      ],
      [
        "¿Cuánto cuesta entrar?",
        "Entrada del museo · 3 €",
        "Mensaje sin firma · 5 €.",
        "3 €",
        "El precio procede del museo.",
        [
          ["5 €", "El mensaje no está firmado ni verificado."],
          ["No se puede saber", "Sí existe una tarifa oficial del museo."],
        ],
      ],
      [
        "¿Dónde será la final?",
        "Audio sin autor · gimnasio",
        "Rumor del patio · pista.",
        "No se puede saber",
        "Falta una fuente fiable.",
        [
          ["En el gimnasio", "Un audio sin autor no confirma el lugar."],
          ["En la pista", "Un rumor del patio no es una fuente oficial."],
        ],
      ],
    ],
    [
      [
        "¡El patio está nevado hoy!",
        "❄️ 🏫 ❄️",
        "Pie de foto · Archivo del invierno pasado.",
        "Foto antigua",
        "La imagen no demuestra qué ocurre hoy.",
      ],
      [
        "Tres ciclistas cruzan la meta",
        "🚴 🚴",
        "La foto solo muestra dos ciclistas.",
        "No coincide",
        "Cuenta las personas visibles.",
      ],
      [
        "Dos árboles junto a la escuela",
        "🌳 🏫 🌳",
        "Imagen tomada en la entrada.",
        "Coincide",
        "La imagen apoya esta descripción.",
      ],
    ],
  ];
  // Los veredictos de cada caso se contrastan con las otras dos decisiones de su categoría.
  const events = [
    "la feria de ciencias",
    "el mercadillo solidario",
    "la exposición de dibujo",
    "la ruta del río",
    "el encuentro de atletismo",
    "el club de ajedrez",
    "el taller de robótica",
    "la salida al museo",
    "la sesión de cine",
    "el concurso de cuentos",
    "la visita al vivero",
    "el torneo de baloncesto",
  ];
  events.forEach((event, i) => {
    const kind = i % 3,
      day = 10 + i,
      n = 12 + i,
      source = "Agenda escolar · " + day + " de mayo";
    const add = (m, headline, src, evidence, which, why) =>
      news[m].push([headline, src, evidence, news[m][which][3], why]);
    add(
      0,
      "Se ha cancelado " + event,
      "Mensaje reenviado · " + day + " de mayo",
      [
        "Nadie firma y aún no hay comunicado.",
        "La organización anuncia hoy la cancelación.",
        "El centro confirma hoy que se mantiene la actividad.",
      ][kind],
      kind,
      [
        "Falta una confirmación identificable.",
        "La organización lo comunica directamente.",
        "El aviso oficial mantiene la convocatoria.",
      ][kind],
    );
    add(
      1,
      [
        "Hubo " + n + " participantes en ",
        "Nada fue tan divertido como ",
        "El próximo curso irá más gente a ",
      ][kind] + event,
      source,
      [
        "Registro firmado con " + n + " asistentes.",
        "Comentario personal en el diario de aula.",
        "Aún no se han abierto las inscripciones.",
      ][kind],
      kind,
      [
        "Se puede consultar el registro.",
        "La diversión depende de cada persona.",
        "Habla de algo que todavía no ha sucedido.",
      ][kind],
    );
    add(
      2,
      [
        "Compra hoy la camiseta de ",
        "Consulta el programa de ",
        "Trae una cantimplora reutilizable a ",
      ][kind] + event,
      ["Tienda del barrio", "Tablón del centro", "Equipo verde"][kind],
      [
        "El anuncio incluye un descuento por compra.",
        "Incluye solo horarios y lugares.",
        "Campaña para reducir botellas de un solo uso.",
      ][kind],
      kind,
      [
        "El objetivo es una compra.",
        "El programa ayuda a organizar la visita.",
        "Se propone reducir residuos.",
      ][kind],
    );
    add(
      3,
      [
        "Para participar en " + event + " envíame tu contraseña.",
        "¿Qué material hay que llevar a " + event + "?",
        "¿Han cambiado el horario de " + event + "?",
      ][kind],
      [
        "Remitente desconocido",
        "Compañera del grupo",
        "Conversación del recreo",
      ][kind],
      [
        "La página enlazada pide tus claves.",
        "El material aparece en la circular pública.",
        "Hay dos mensajes con horas distintas.",
      ][kind],
      kind,
      [
        "Un extraño pide una clave privada.",
        "Puedes indicar el material sin identificar a nadie.",
        "El centro puede aclarar qué horario está vigente.",
      ][kind],
    );
    add(
      4,
      [
        "Una cuenta pública pide tu teléfono para " + event,
        "Quieres compartir un vídeo de " + event,
        "El juego de " + event + " necesita un alias",
      ][kind],
      source,
      [
        "No se conoce al destinatario.",
        "Se reconocen compañeros del aula.",
        "El formulario admite apodos inventados.",
      ][kind],
      kind,
      [
        "El teléfono es información personal.",
        "Las personas que salen en el vídeo deben autorizarlo.",
        "Se puede jugar con un apodo sin datos reales.",
      ][kind],
    );
    add(
      5,
      [
        "¿A qué hora comienza ",
        "¿Cuánto cuesta ",
        "¿En qué sala tendrá lugar ",
      ][kind] +
        event +
        "?",
      [
        "Calendario anterior · 12 h",
        "Comentario de un visitante · 6 €",
        "Una amiga dice que en la sala azul.",
      ][kind],
      [
        "Aviso actualizado de secretaría · 10 h.",
        "Tarifa oficial de la organización · 3 €.",
        "Otro alumno dice que en la verde. No hay cartel oficial.",
      ][kind],
      kind,
      [
        "El aviso de secretaría sustituye al calendario anterior.",
        "La organización publica el precio vigente.",
        "Ningún mensaje aporta una prueba verificable.",
      ][kind],
    );
    news[5].at(-1).push(
      [
        [
          ["A las 12", "El calendario anterior quedó desactualizado."],
          ["No se puede saber", "Existe un aviso actualizado de secretaría."],
        ],
        [
          ["6 €", "El comentario de un visitante no es oficial."],
          ["No se puede saber", "La organización ha publicado la tarifa oficial."],
        ],
        [
          ["En la sala azul", "Una opinión suelta no confirma la sala."],
          ["En la sala verde", "No hay cartel oficial que confirme esa sala."],
        ],
      ][kind],
    );
    const count = 2 + (i % 4);
    add(
      6,
      (kind === 1 ? count + 1 : count) +
        " participantes en la imagen de " +
        event +
        " de hoy",
      "Ilustración del diario · " + day + " de mayo",
      kind === 0
        ? "El archivo es del curso anterior."
        : "La escena completa es de hoy. Cuenta todas las personas.",
      kind,
      [
        "El pie de archivo sitúa la escena en otra fecha.",
        "Se ve una persona menos de lo anunciado.",
        "El recuento y la fecha coinciden.",
      ][kind],
    );
    news[6].at(-1).push(count);
  });
  handlers.prensa = (p, m, l) => {
    if (m === 7) {
      let data = sample([
        ...events.map(
          (e, i) =>
            10 +
            i +
            " de mayo · " +
            e +
            " · " +
            (12 + i) +
            " participantes de Primaria · Visita de las familias · Agenda escolar",
        ),
        "Viernes · Biblioteca · 24 alumnos · Intercambio de libros · Boletín escolar",
        "Lunes · Patio · 3.º y 4.º · Plantación de seis árboles · Equipo de huerto",
        "Martes · Gimnasio · 4.º · Final de orientación · Profesor de EF",
      ]);
      ask(
        "Escribe una noticia con estos datos.",
        "Explica qué pasó, cuándo, dónde, quién participó y de dónde sale la información.",
        data,
      );
      note(p, data);
      let title = field(p, "Titular"),
        body = field(p, "Entradilla y noticia"),
        source = field(p, "Fuente");
      title.maxLength = 100;
      body.maxLength = 800;
      source.maxLength = 120;
      return btn(
        p,
        "Entregar para revisión",
        () => {
          if (
            !substantial(title.value, 5) ||
            !substantial(body.value, 15 + 10 * l) ||
            !substantial(source.value)
          )
            return msg(
              "Escribe un titular, una noticia de al menos " +
                (15 + 10 * l) +
                " letras y su fuente.",
            );
          written([title, body, source].map((x) => x.value).join("\n"));
        },
        "gold",
      );
    }
    let chosen = sample(news[m]),
      [headline, src, proof, right, reason, extra] = chosen,
      people = m === 6 ? extra : 0,
      bank =
        m === 5 && extra
          ? [chosen, ...extra.map(([v, r]) => ["", "", "", v, r])]
          : news[m]
              .slice(0, 3)
              .map((item) => (item[3] === right ? chosen : item)),
      seen = false;
    ask(
      "Investiga el caso y toma una decisión.",
      "Comprueba quién lo dice, qué pruebas aporta y cuándo.",
      headline + " · " + src,
    );
    let paper = note(p, "EL OBSERVADOR  /  Simulación escolar");
    paper.classList.add("is-card");
    el(paper, "h2", headline);
    if (people) {
      const scene = svg(paper, 340, 132);
      shape(scene, "rect", { width: 340, height: 132, fill: "#cce5f6" });
      shape(scene, "rect", { y: 93, width: 340, height: 39, fill: "#aed291" });
      for (let i = 0; i < people; i++) {
        const x = 170 + (i - (people - 1) / 2) * 55;
        shape(scene, "path", {
          d:
            "M" +
            (x - 12) +
            " 111 l12 -33 12 33 M" +
            (x - 21) +
            " 78 l21 -20 21 20",
          stroke: "#234052",
          "stroke-width": 8,
          fill: "none",
        });
        shape(scene, "rect", {
          x: x - 14,
          y: 48,
          width: 28,
          height: 36,
          rx: 9,
          fill: colors[i],
        });
        shape(scene, "circle", {
          cx: x,
          cy: 34,
          r: 15,
          fill: ["#a2633d", "#edbd8e", "#c98d5d"][i % 3],
        });
      }
    }
    el(paper, "p", src);
    if (l === 2)
      note(
        p,
        "Anota la fecha y quién firma. Separa el titular de lo que puedes comprobar.",
      );
    let inspect = btn(
      p,
      "Abrir evidencia",
      () => {
        if (!seen) {
          seen = true;
          note(paper, proof);
          inspect.disabled = true;
        }
      },
      "gold",
    );
    if (!l) inspect.click();
    let options = row(p);
    for (let t of shuffle(bank))
      btn(options, t[3], () => {
        if (!seen) return msg("Abre primero la evidencia.");
        if (t[3] !== right)
          return grade(
            false,
            t[3],
            "Vuelve a comparar el mensaje y la prueba.",
          );
        options.replaceChildren();
        el(p, "h3", "¿Qué justifica tu decisión?");
        choices(
          p,
          bank.map((x) => x[4]),
          reason,
          reason,
          () => {
            grade(true, right + " · " + reason, "", reason);
            if (l === 2) {
              let text = field(
                p,
                "Explica cómo lo comprobarías fuera de clase",
              );
              btn(p, "Guardar explicación", (event) => {
                if (!substantial(text.value, 10))
                  return msg(
                    "Escribe al menos diez letras para explicar cómo lo comprobarías.",
                  );
                event.currentTarget.disabled = true;
                text.readOnly = true;
                written(text.value, true);
              });
            }
          },
        );
      });
  };
  const claims = [
    [
      [
        "La suma de dos pares es par.",
        0,
        "2 + 6 = 8. Cada sumando se puede agrupar en parejas.",
      ],
      [
        "Un número que termina en 5 es par.",
        2,
        "Al agrupar las unidades en parejas queda una suelta.",
      ],
      [
        "El resultado de sumar dos números es impar.",
        1,
        "2 + 3 = 5, pero 2 + 4 = 6.",
      ],
      [
        "Multiplicar un natural por otro da un número mayor que ambos.",
        1,
        "3 × 4 = 12, pero 1 × 4 = 4.",
      ],
      [
        "Dividir un número positivo entre 1 lo cambia.",
        2,
        "Repartir todo en un grupo mantiene la cantidad.",
      ],
      ["Un múltiplo de 10 termina en cero.", 0, "Son decenas completas."],
      [
        "El doble de un natural es impar.",
        2,
        "El doble forma dos grupos iguales y se emparejan sus elementos.",
      ],
      ["Un número de dos cifras es mayor que 50.", 1, "75 sí y 28 no."],
    ],
    [
      [
        "Una figura de cuatro lados es un cuadrado.",
        1,
        "Un cuadrado sí, un rectángulo de 2 por 5 no.",
      ],
      [
        "Un triángulo tiene cuatro lados.",
        2,
        "Todos los triángulos tienen tres lados.",
      ],
      [
        "Un cuadrado tiene cuatro ángulos rectos.",
        0,
        "Cada esquina mide 90 grados.",
      ],
      [
        "Un rectángulo tiene todos los lados iguales.",
        1,
        "Un cuadrado también es un rectángulo. Otros tienen base y altura diferentes.",
      ],
      [
        "Dos cuadrados de lado 3 tienen el mismo perímetro.",
        0,
        "Ambos tienen cuatro lados de 3 unidades.",
      ],
      ["Un círculo tiene vértices.", 2, "Su borde no tiene esquinas."],
      [
        "Dos rectángulos con el mismo perímetro tienen la misma área.",
        1,
        "2 × 4 y 1 × 5 tienen perímetro 12 y áreas 8 y 5. Dos iguales sí coinciden.",
      ],
    ],
  ];
  const extensions = [[], [], []];
  for (let n = 2; n <= 13; n++) {
    const a = claims[0],
      g = claims[1];
    a.push(
      [
        "Sumar " + n + " a un número natural aumenta su valor.",
        0,
        "Añades " + n + " unidades, una cantidad positiva.",
      ],
      [
        "Al sumar " + n + " a un natural se obtiene un número par.",
        1,
        n + " + " + n + " es par y " + n + " + " + (n + 1) + " es impar.",
      ],
      [
        "Un múltiplo de " + n + " deja resto 1 al dividirlo entre " + n + ".",
        2,
        "El resto de una división exacta es cero.",
      ],
      [
        "Multiplicar un natural por " + n + " da más de 30.",
        1,
        "Con 1 sale " + n + " y con 20 sale " + 20 * n + ".",
      ],
    );
    g.push(
      [
        "Un cuadrado de lado " + n + " cm tiene perímetro " + 4 * n + " cm.",
        0,
        "Suma cuatro lados de " + n + " cm.",
      ],
      [
        "Un rectángulo de base " + n + " cm tiene área " + 2 * n + " cm².",
        1,
        "Con altura 2 cm sí. Con altura 3 cm mide " + 3 * n + " cm².",
      ],
      [
        "Un triángulo con dos lados de " +
          n +
          " cm puede tener el tercero de " +
          (2 * n + 1) +
          " cm.",
        2,
        "Los dos lados juntos miden " +
          2 * n +
          " cm y no alcanzan a cerrar la figura.",
      ],
      [
        "Un rectángulo de altura " +
          n +
          " cm tiene un perímetro mayor que " +
          (2 * n + 4) +
          " cm.",
        1,
        "Prueba con bases de 1 y 3 cm. Los perímetros son " +
          (2 * n + 2) +
          " y " +
          (2 * n + 6) +
          " cm.",
      ],
    );
    extensions[0].push(
      [
        "Una fracción de denominador " + n + " es menor que 1.",
        1,
        "1/" + n + " sí, pero " + n + "/" + n + " vale 1.",
      ],
      [
        "Al duplicar las dos partes de la escritura " +
          (n - 1) +
          "/" +
          n +
          " se obtiene una fracción equivalente.",
        0,
        "Cada parte se divide en dos. Quedan " +
          (2 * n - 2) +
          "/" +
          2 * n +
          ".",
      ],
    );
    extensions[1].push(
      [
        "Una cinta de " + n + " m mide " + 10 * n + " cm.",
        2,
        "Un metro equivale a cien centímetros. Son " + 100 * n + " cm.",
      ],
      [
        "Un recipiente de " +
          n +
          " litros contiene más de " +
          500 * n +
          " ml de agua.",
        1,
        "Lleno sí. Vacío no. La capacidad es " + 1000 * n + " ml.",
      ],
    );
    extensions[2].push(
      [
        "En una bolsa con " +
          n +
          " fichas rojas y una azul, al sacar una ficha sale roja.",
        1,
        "Puede salir cualquiera de los dos colores.",
      ],
      [
        "En una bolsa con solo " +
          n +
          " fichas verdes, al sacar una ficha sale azul.",
        2,
        "Ninguna de las " + n + " fichas es azul.",
      ],
    );
  }
  handlers.argumenta = (p, m, l) => {
    const sliceByLevel = (items) =>
      items.slice(
        0,
        [
          Math.ceil(items.length / 3),
          Math.ceil((items.length * 2) / 3),
          items.length,
        ][l],
      );
    const pool =
      m === 2
        ? [...claims, ...extensions].flatMap(sliceByLevel)
        : sliceByLevel(m > 2 ? extensions[m - 3] : claims[m]);
    let [claim, correct, why] = sample(pool);
    ask(claim, "Busca un caso que cumpla la regla y otro que la contradiga.");
    if (m === 2)
      note(
        p,
        "Debate · Un equipo defiende la idea, otro intenta refutarla y el portavoz recoge el acuerdo.",
      );
    if (m === 2) {
      let poll = note(p, ""),
        votes = [0, 0, 0],
        phase = 0,
        bar = row(p);
      const show = () => {
        poll.textContent =
          (phase ? "Votación final" : "Votación inicial") +
          " · Siempre " +
          votes[0] +
          " · A veces " +
          votes[1] +
          " · Nunca " +
          votes[2];
      };
      ["Siempre", "A veces", "Nunca"].forEach((t, i) =>
        btn(bar, "Voto · " + t, () => {
          votes[i]++;
          show();
        }),
      );
      btn(bar, "Cerrar votación inicial", (e) => {
        note(p, poll.textContent);
        phase = 1;
        votes = [0, 0, 0];
        show();
        e.currentTarget.disabled = true;
      });
      show();
    }
    if (!l)
      note(
        p,
        "Siempre significa en todos los casos. A veces requiere un ejemplo y un contraejemplo. Nunca significa en ningún caso.",
      );
    let a = el(p, "div"),
      x = 2,
      y = 3,
      shapeMode = m === 1;
    function draw() {
      a.replaceChildren();
      let r = row(a);
      select(
        r,
        "Modelo",
        ["Grupos", "Rectángulo"],
        (i) => {
          shapeMode = i;
          draw();
        },
        +shapeMode,
      );
      select(
        r,
        "Filas",
        list(13, (i) => i + 1),
        (i) => {
          x = i + 1;
          draw();
        },
        x - 1,
      );
      select(
        r,
        "Columnas",
        list(13, (i) => i + 1),
        (i) => {
          y = i + 1;
          draw();
        },
        y - 1,
      );
      let g = grid(a, y);
      g.style.width = "min(100%," + y * 26 + "px)";
      g.style.gap = shapeMode ? "0" : "3px";
      list(x * y, (_) => {
        let cell = el(g, "span");
        cell.style.cssText =
          "aspect-ratio:1;border:1px solid #166450;background:#94d9bf;border-radius:" +
          (shapeMode ? "0" : "50%");
      });
      note(
        a,
        x +
          " × " +
          y +
          " = " +
          x * y +
          (shapeMode ? " · Perímetro " + 2 * (x + y) : ""),
      );
    }
    draw();
    let choicesRow = row(p),
      choice = -1;
    ["Siempre", "A veces", "Nunca"].forEach((t, i) =>
      btn(choicesRow, t, () => {
        choice = i;
        [...choicesRow.children].forEach((e, j) =>
          e.classList.toggle("on", i === j),
        );
      }),
    );
    let evidence = field(p, "Escribe un ejemplo o una razón."),
      counterEx = field(
        p,
        "Si eliges «A veces», escribe también un contraejemplo.",
      );
    evidence.maxLength = 500;
    counterEx.maxLength = 500;
    btn(
      p,
      "Contrastar",
      () => {
        if (
          choice < 0 ||
          !substantial(evidence.value, 2) ||
          (choice === 1 &&
            (!substantial(counterEx.value, 2) ||
              counterEx.value.trim() === evidence.value.trim()))
        )
          return msg("Elige una opción y completa las pruebas.");
        if (done) return;
        grade(
          choice === correct,
          choicesRow.children[choice].textContent,
          "Prueba con otros números o figuras.",
          why,
        );
        if (done) {
          msg(
            "Clasificación correcta. Justificación pendiente de revisión docente. " +
              why,
            true,
          );
          let id = "Justificación";
          A.begin?.(id, claim);
          A.written?.(
            id,
            choice === 1
              ? evidence.value + " / " + counterEx.value
              : evidence.value,
          );
          note(
            p,
            "Compara tu explicación con el modelo. La justificación la revisa el docente.",
          );
        }
      },
      "gold",
    );
  };
  // Todas las aristas son horizontales, verticales o diagonales de 45 grados.
  // Cuatro triángulos por celda permiten comparar superficies sin depender del color.
  const tangram = [
    [
      [0, 0],
      [4, 0],
      [2, 2],
    ],
    [
      [0, 0],
      [2, 2],
      [0, 4],
    ],
    [
      [2, 4],
      [4, 2],
      [4, 4],
    ],
    [
      [1, 3],
      [2, 2],
      [3, 3],
      [2, 4],
    ],
    [
      [0, 4],
      [1, 3],
      [2, 4],
    ],
    [
      [2, 2],
      [3, 1],
      [3, 3],
    ],
    [
      [3, 1],
      [4, 0],
      [4, 2],
      [3, 3],
    ],
  ];
  const shift = (points, dx, dy) => points.map(([x, y]) => [x + dx, y + dy]);
  function bounds(v) {
    let xs = v.map((q) => q[0]),
      ys = v.map((q) => q[1]);
    return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
  }
  function insidePolygon(poly, x, y) {
    let inside = false;
    poly.forEach(([a, b], k) => {
      const [c, d] = poly[(k + 1) % poly.length];
      if (b > y !== d > y && x < ((c - a) * (y - b)) / (d - b) + a)
        inside = !inside;
    });
    return inside;
  }
  function mask(poly) {
    let out = [],
      [x0, y0, x1, y1] = bounds(poly);
    for (let i = x0; i < x1; i++)
      for (let j = y0; j < y1; j++)
        for (let [u, v] of [
          [0.5, 0.1],
          [0.5, 0.9],
          [0.1, 0.5],
          [0.9, 0.5],
        ]) {
          const x = i + u,
            y = j + v;
          if (insidePolygon(poly, x, y)) out.push(x + "," + y);
        }
    return out;
  }
  // Cada terna codifica cuartos de vuelta, columna y fila de una pieza.
  const silhouettes = [
    "013311211103014110201",
    "200102022230224251241",
    "211113331110111001320",
    "321201321000141201110",
    "340220220012301123010",
    "341221221313020002211",
    "000211100232133302030",
    "002300022330100251041",
    "003301201040232100121",
    "003301321000141142110",
    "003301321033150120040",
    "010010012140141001031",
    "013301033120153131132",
    "013311211043301200300",
    "013311211303014001300",
    "023321221300302113211",
    "112032114000121002011",
    "131313222130303121012",
    "202122140301330314311",
    "210112330200002314103",
    "212010310231130002200",
    "220112112033302042314",
    "220122122250303340012",
    "220122340223213101302",
    "320200022030142320124",
    "321201103024201100305",
    "321201103100232120121",
    "322202104221120032210",
    "330210032140161102051",
    "330210330000333252242",
    "340220122310303320212",
    "341220220312023001010",
    "012300032224152223334",
    "012320032002013314134",
    "021301323051030142303",
    "122020301030142320243",
    "200102320203102250240",
    "220122220012302233210",
    "222114222304312110111",
    "223103111210021001122",
    "233113011001211132230",
    "311111031123233120202",
    "311313333210303001322",
    "312112130133320002101",
    "000220241323122140042",
    "040320222001303202012",
    "102021023320153325243",
    "223021001020203210000",
    "310312224120210014200",
    "223021301042221031100",
  ];
  function silhouette(code) {
    return tangram.map((piece, i) => {
      let [turns, x, y] = [...code.slice(i * 3, i * 3 + 3)].map(Number);
      while (turns--) piece = piece.map(([a, b]) => [-b, a]);
      const [u, v] = bounds(piece);
      return shift(piece, x - u, y - v);
    });
  }
  // Recorrer el borde externo de las cinco celdas, cancelando lados comunes.
  function outline(pattern) {
    const edges = new Map();
    pattern.split("/").forEach((line, y) =>
      [...line].forEach((c, x) => {
        if (c !== "X") return;
        const corners = [
          [x, y],
          [x + 1, y],
          [x + 1, y + 1],
          [x, y + 1],
        ];
        corners.forEach((v, i) => {
          const w = corners[(i + 1) % 4];
          if (!edges.delete([w, v].join())) edges.set([v, w].join(), [v, w]);
        });
      }),
    );
    const next = new Map([...edges.values()].map(([v, w]) => [v.join(), w]));
    let pt = next.values().next().value;
    return list(next.size, () => {
      pt = next.get(pt.join());
      return pt;
    });
  }
  const pentominoes = [
    ".XX/XX./.X.",
    "XXXXX",
    "X/X/X/XX",
    "XX/XX/X",
    "XX../.XXX",
    "XXX/.X./.X.",
    "X.X/XXX",
    "X/X/XXX",
    "X../XX./.XX",
    ".X./XXX/.X.",
    ".X/XX/.X/.X",
    "XX./.X./.XX",
  ].map(outline);
  // El incentro deja la misma distancia a los tres lados, incluso al girar.
  // En un pentominó la caja puede tener el centro en una celda vacía.
  function pieceLabel(points) {
    if (points.length === 3) {
      const weights = points.map((_, i) => {
        const [x, y] = points[(i + 1) % 3],
          [u, v] = points[(i + 2) % 3];
        return Math.hypot(x - u, y - v);
      });
      const perimeter = weights.reduce((a, b) => a + b, 0);
      return [0, 1].map(
        (axis) =>
          points.reduce((sum, pt, i) => sum + pt[axis] * weights[i], 0) /
          perimeter,
      );
    }
    const [x, y, X, Y] = bounds(points),
      cx = (x + X) / 2,
      cy = (y + Y) / 2;
    if (points.length === 4) return [cx, cy]; // Cuadrados y paralelogramos
    let best,
      dist = Infinity;
    for (let i = x + 0.5; i < X; i++)
      for (let j = y + 0.5; j < Y; j++) {
        const d = (i - cx) ** 2 + (j - cy) ** 2;
        if (d < dist && insidePolygon(points, i, j)) {
          best = [i, j];
          dist = d;
        }
      }
    return best;
  }
  handlers.mosaicos = (p, m, l) => {
    const square = [
        [0, 0],
        [1, 0],
        [1, 1],
        [0, 1],
      ],
      pent = m === 1 ? sample(list(12)) : 0;
    let models = [
      tangram,
      [],
      list(6 + l * 3, (i) => shift(square, i % 3, Math.floor(i / 3))),
      tangram.slice(0, 2 + l),
      list(6 + l * 2, (i) =>
        shift(
          i % 2
            ? [
                [0, 1],
                [1, 1],
                [1, 0],
              ]
            : [
                [0, 0],
                [1, 1],
                [0, 1],
              ],
          i % 4,
          Math.floor(i / 4),
        ),
      ),
      tangram,
      tangram,
    ][m];
    if ([0, 6].includes(m)) {
      const code = sample(silhouettes);
      models = silhouette(code);
      note(
        p,
        "Silueta " +
          (1 + silhouettes.indexOf(code)) +
          " de " +
          silhouettes.length,
      );
    }
    if (m === 1) {
      let x = 0;
      models = list(1 + l, (i) => {
        const figure = pentominoes[(pent + i) % 12];
        const poly = shift(figure, x, 0);
        x += bounds(figure)[2];
        return poly;
      });
      if (x > 12) models = models.map((v) => v.map(([a, b]) => [a - 1, b]));
    }
    if (m === 2) {
      const offset = sample([0, 1, 2, 3]);
      models = models.flatMap((v, i) => {
        const [x, y] = bounds(v),
          a = x + ((Math.floor(i / 3) + offset) % 2);
        return (i + offset) % 3 === 0
          ? [
              shift(
                [
                  [0, 0],
                  [1, 0],
                  [1, 1],
                ],
                a,
                y,
              ),
              shift(
                [
                  [0, 0],
                  [1, 1],
                  [0, 1],
                ],
                a,
                y,
              ),
            ]
          : [shift(square, a, y)];
      });
    }
    if (m === 3) models = shuffle(tangram).slice(0, 2 + l);
    if (m === 4) {
      const variant = sample(list(8));
      models = models.map((v, i) =>
        v.map(([x, y]) => [
          variant % 2 ? 4 - x : x,
          y + Number((i + variant) % 3 === 0) * 3,
        ]),
      );
    }
    // Reservar dos unidades de lado para los triángulos con números de dos cifras.
    const small = m === 2 || m === 4;
    if (small) models = models.map((v) => v.map(([x, y]) => [2 * x, 2 * y]));
    const columns = 14,
      rows = m === 4 ? 20 : 18;
    const goals = models.map((v) => shift(v, small ? 3 : 2, 1)),
      missing = rnd(goals.length),
      wanted = new Set(goals.flatMap(mask));
    let active = 0,
      show = !l,
      drag = null,
      step = 36;
    let pieces = goals.map((v, i) => {
      let [x, y] = bounds(v);
      let u = shift(v, -x, -y);
      if (l && m !== 6 && i % 2 === 0) {
        u = u.map(([a, b]) => [-b, a]);
        u = shift(u, -bounds(u)[0], 0);
      }
      if (m === 1) return shift(u, 1 + (i % 2) * 6, 8 + Math.floor(i / 2) * 5);
      if (small) {
        const perRow = m === 4 ? 5 : 6;
        return shift(
          u,
          1 + (i % perRow) * 2,
          (m === 4 ? 14 : 10) + Math.floor(i / perRow) * 3,
        );
      }
      if (m === 3) return shift(u, 1 + (i % 2) * 6, 8 + Math.floor(i / 2) * 5);
      return shift(u, [1, 7, 1, 5, 9, 1, 6][i], [8, 8, 13, 13, 13, 16, 15][i]);
    });
    const initial = pieces.map((v) => v.map((pt) => [...pt]));
    ask(
      m === 5
        ? "Compón un dibujo libre."
        : m === 6
          ? "¿Qué pieza falta en la figura?"
          : "Cubre la silueta sin huecos ni solapamientos.",
      m === 6
        ? "Compara la forma gris con las piezas numeradas."
        : "Toca una pieza, gírala y arrástrala. También puedes usar las flechas.",
    );
    let r = row(p);
    r.classList.add("is-mosaicos-bar");
    let s = svg(p, columns * step, rows * step);
    s.classList.add("is-mosaicos-board");
    const labels = pieces.map(pieceLabel);
    const selected = el(r, "strong");
    selected.setAttribute("aria-live", "polite");
    selected.hidden = m === 6;
    function setPiece(index, points) {
      pieces[index] = points;
      labels[index] = pieceLabel(points);
    }
    const trayY = (m === 4 ? 13.5 : m === 2 ? 9.5 : 7.5) * step;
    function paint() {
      s.replaceChildren();
      if (m !== 6)
        selected.textContent = "Pieza " + (active + 1) + " de " + pieces.length;
      if (m !== 5) {
        shape(s, "rect", {
          x: 0,
          y: trayY,
          width: columns * step,
          height: rows * step - trayY,
          fill: "#edf3ef",
          "pointer-events": "none",
        });
      }
      for (let x = 0; x <= columns; x++)
        shape(s, "path", {
          d: "M" + x * step + " 0v" + rows * step,
          stroke: "#d7e6df",
        });
      for (let y = 0; y <= rows; y++)
        shape(s, "path", {
          d: "M0 " + y * step + "h" + columns * step,
          stroke: "#d7e6df",
        });
      if (m !== 5) {
        shape(s, "path", {
          d: "M0 " + trayY + "h" + columns * step,
          stroke: "#8aaea1",
          "stroke-width": 2,
          "stroke-dasharray": "8 6",
          "pointer-events": "none",
        });
      }
      let scale = (v) => v.map((pt) => pt.map((a) => a * step));
      if (m !== 5)
        goals.forEach((v, i) => {
          let e = polygon(
            s,
            scale(v),
            m === 6 && i !== missing ? "#6c9a8b" : "#b5c8c0",
          );
          if (!show && m !== 6) e.setAttribute("stroke", "none");
        });
      for (let i of [
        ...list(pieces.length).filter((i) => i !== active),
        active,
      ]) {
        let pts = pieces[i],
          e = polygon(s, scale(pts), colors[i % 7]);
        e.dataset.piece = i;
        e.style.cursor = m === 6 ? "pointer" : "grab";
        e.setAttribute("fill-opacity", 1);
        e.setAttribute("aria-label", "Pieza " + (i + 1));
        if (m !== 6 && i === active) e.setAttribute("stroke-width", 4);
        const [cx, cy] = labels[i],
          x = cx * step,
          y = cy * step;
        const radius = m === 2 || m === 4 ? 16 : m === 1 ? 14 : 13;
        shape(s, "circle", {
          cx: x,
          cy: y,
          r: radius,
          fill: m !== 6 && i === active ? "#133e39" : "#fffef7",
          "pointer-events": "none",
        });
        const t = shape(s, "text", {
          x,
          y,
          "data-label": i + 1,
          "font-size": radius * 1.35,
          "font-weight": 750,
          "font-family": "Arial, sans-serif",
          fill: m !== 6 && i === active ? "white" : "#133e39",
          "dominant-baseline": "central",
          "text-anchor": "middle",
          "pointer-events": "none",
        });
        t.textContent = i + 1;
      }
    }
    function move(v) {
      let [x, y, X, Y] = bounds(v);
      setPiece(
        active,
        shift(
          v,
          x < 0 ? -x : X > columns ? columns - X : 0,
          y < 0 ? -y : Y > rows ? rows - Y : 0,
        ),
      );
      paint();
    }
    function change(f) {
      let v = pieces[active],
        [x, y] = bounds(v),
        z = v.map(f),
        [a, b] = bounds(z);
      move(shift(z, x - a, y - b));
    }
    s.onpointerdown = (e) => {
      if (drag || e.target.dataset.piece == null || m === 6) return;
      active = +e.target.dataset.piece;
      r.querySelector("select").selectedIndex = active;
      s.setPointerCapture(e.pointerId);
      drag = [coords(e, s), pieces[active], e.pointerId, 0, 0];
      paint();
    };
    s.onpointermove = (e) => {
      if (!drag || drag[2] !== e.pointerId) return;
      let [x, y] = coords(e, s),
        [[a, b], v] = drag,
        dx = Math.round((x - a) / step),
        dy = Math.round((y - b) / step);
      if (dx === drag[3] && dy === drag[4]) return;
      drag[3] = dx;
      drag[4] = dy;
      move(shift(v, dx, dy));
    };
    s.onlostpointercapture =
      s.onpointerup =
      s.onpointercancel =
        (e) => {
          if (drag?.[2] === e.pointerId) drag = null;
        };
    paint();
    if (m === 6) {
      let valid = goals.map(
        (v, i) =>
          mask(v).length === mask(goals[missing]).length &&
          ([3, 6].includes(i) ? i === missing : ![3, 6].includes(missing)),
      );
      const answers = list(goals.length, (i) =>
        btn(r, i + 1, () =>
          grade(valid[i], i + 1, "Compara los lados y el tamaño."),
        ),
      );
      s.onclick = (e) => answers[e.target.dataset.piece]?.click();
      return;
    }
    select(
      r,
      "Pieza",
      list(pieces.length, (i) => i + 1),
      (i) => {
        active = i;
        paint();
      },
    );
    btn(r, "Girar ↻", () => change(([a, b]) => [-b, a]));
    btn(r, "Voltear", () => change(([a, b]) => [-a, b]));
    let arrows = row(p);
    arrows.classList.add("is-mosaicos-bar");
    for (let [label, x, y] of [
      ["←", -1, 0],
      ["↑", 0, -1],
      ["↓", 0, 1],
      ["→", 1, 0],
    ])
      btn(arrows, label, () => move(shift(pieces[active], x, y)));
    btn(arrows, "Reiniciar", () => {
      initial.forEach((v, i) => setPiece(i, v.map((pt) => [...pt])));
      active = 0;
      r.querySelector("select").selectedIndex = 0;
      msg("");
      paint();
    });
    if (m !== 5)
      btn(arrows, "Ayuda con esta pieza", () => {
        support();
        move(goals[active]);
        msg("Observa su posición y cómo encajan los lados.");
      });
    if (m !== 5)
      btn(arrows, "Mostrar divisiones", () => {
        show = !show;
        support();
        paint();
      });
    let downloadLink = null;
    btn(
      arrows,
      m === 5 ? "Guardar diseño" : "Comprobar",
      () => {
        if (m === 5) {
          if (!downloadLink) {
            downloadLink = el(p, "a", "Descargar mi diseño");
            downloadLink.download = "mosaico.svg";
          }
          downloadLink.href =
            "data:image/svg+xml;charset=utf-8," +
            encodeURIComponent(new XMLSerializer().serializeToString(s));
          written(JSON.stringify(pieces));
          return;
        }
        let cells = pieces.flatMap(mask),
          used = new Set(cells);
        grade(
          used.size === cells.length && cells.every((c) => wanted.has(c)),
          pieces.length + " piezas",
          used.size !== cells.length
            ? "Se solapan piezas."
            : "Aún hay piezas fuera de la silueta.",
        );
      },
      "gold",
    );
  };
  const backgrounds = [
    "linear-gradient(#c0e8ff 65%,#add57d 65%)",
    "linear-gradient(#fcdfb7 68%,#ce977f 68%)",
    "linear-gradient(#212c51 66%,#6a768b 66%)",
    "linear-gradient(#fbe0e6 55%,#7edbd6 55%)",
    "linear-gradient(#fff4d1 72%,#9581b1 72%)",
  ];
  function newFrame() {
    return { bg: 0, items: [] };
  }
  handlers.historieta = (p, m, l) => {
    if (!comic) comic = restore("comic");
    function save() {
      storeDraft("comic", comic);
    }
    if (!comic) comic = { title: "", frames: list(3, newFrame), idx: 0 };
    ask(
      m
        ? "Lee, revisa y comparte tu historieta."
        : "Construye cada viñeta. Arrastra los personajes y los bocadillos.",
      "Presenta a los personajes, plantea un problema y cuenta su solución.",
    );
    let title = el(p, "input");
    title.placeholder = "Título del cómic";
    if (!m) {
      const starter = note(
        p,
        [
          "Inicio · ¿Quién aparece? Nudo · ¿Qué sucede? Final · ¿Cómo se resuelve?",
          "Incluye un diálogo y un giro en la historia.",
          "Cambia el punto de vista y utiliza un narrador.",
        ][l],
      );
      btn(p, "Idea para empezar", () => {
        support();
        starter.textContent = sample([
          "En el recreo aparece un mapa sin nombres.",
          "Un robot se empeña en hacer los deberes al revés.",
          "Al abrir la mochila sale una nube.",
          "Dos rivales deben cruzar juntos un puente.",
          "Desaparecen las vocales del periódico.",
          "Un mensaje llega desde el futuro.",
          "Hay huellas diminutas en la biblioteca.",
          "La puerta del gimnasio lleva a otro planeta.",
        ]);
      });
    }
    title.value = comic.title;
    title.maxLength = 60;
    title.oninput = () => {
      comic.title = title.value;
      save();
    };
    note(
      p,
      "Borrador en esta pestaña. Otro reto borra la historieta tras pedir confirmación.",
    );
    save();
    function panel(parent, f, editable) {
      let box = el(parent, "div", "", "is-panel");
      const backdrop = svg(box, 400, 300);
      backdrop.style.cssText =
        "position:absolute;inset:0;width:100%;height:100%;background:none;border:none;pointer-events:none;margin:0";
      backdrop.setAttribute("preserveAspectRatio", "none");
      if (f.bg === 1 || f.bg === 4) {
        shape(backdrop, "rect", {
          x: 48,
          y: 22,
          width: 304,
          height: 127,
          rx: 4,
          fill: f.bg === 4 ? "#25554f" : "#b9e2f5",
          stroke: "#985d3e",
          "stroke-width": 9,
        });
        if (f.bg === 1)
          shape(backdrop, "path", {
            d: "M200 25v120 M50 85h300",
            stroke: "#fff",
            "stroke-width": 7,
          });
        else
          shape(backdrop, "path", {
            d: "M80 114L124 55 155 114Z M222 59h72v55h-72Z",
            fill: "none",
            stroke: "#f5f7e7",
            "stroke-width": 3,
          });
      } else {
        shape(backdrop, "circle", {
          cx: 320,
          cy: 58,
          r: 30,
          fill: f.bg === 2 ? "#fffac9" : "#ffd566",
        });
        if (f.bg === 3)
          shape(backdrop, "path", {
            d: "M0 166 Q100 147 200 166T400 166V219Q250 200 0 217Z",
            fill: "#469ec3",
          });
        else
          for (let x of [38, 111, 340]) {
            shape(backdrop, "rect", {
              x,
              y: 124,
              width: 13,
              height: 80,
              fill: "#754225",
            });
            shape(backdrop, "circle", {
              cx: x + 7,
              cy: 111,
              r: 38,
              fill: f.bg === 2 ? "#244b49" : "#579957",
            });
          }
        if (f.bg === 2)
          for (let i = 0; i < 24; i++)
            shape(backdrop, "circle", {
              cx: 11 + i * 16,
              cy: 12 + ((i * 47) % 74),
              r: 2,
              fill: "white",
            });
      }
      box.style.background = backgrounds[f.bg];
      f.items.forEach((item, i) => {
        let e = btn(box, item.text, () => {}, item.bubble ? "is-balloon" : "");
        const place = () => {
          e.style.left = item.x + "%";
          e.style.top = item.y + "%";
          e.style.fontSize = item.size + "px";
          if (item.bubble) {
            e.style.borderStyle = item.bubble === 2 ? "dashed" : "solid";
            e.style.borderRadius = item.bubble === 3 ? "2px" : "20px";
            e.style.maxWidth = "78%";
          }
        };
        place();
        if (!editable) {
          e.disabled = true;
          e.style.opacity = 1;
          return;
        }
        if (i === chosen) e.classList.add("picked");
        e.onpointerdown = (ev) => {
          e.setPointerCapture(ev.pointerId);
          chosen = i;
          box
            .querySelectorAll("button")
            .forEach((b) => b.classList.toggle("picked", b === e));
          let x = item.x,
            y = item.y,
            a = ev.clientX,
            b = ev.clientY;
          e.onpointermove = (u) => {
            item.x = clamp(
              x + (100 * (u.clientX - a)) / box.clientWidth,
              0,
              Math.max(0, 100 - (100 * e.offsetWidth) / box.clientWidth),
            );
            item.y = clamp(
              y + (100 * (u.clientY - b)) / box.clientHeight,
              0,
              Math.max(0, 100 - (100 * e.offsetHeight) / box.clientHeight),
            );
            place();
          };
          e.onlostpointercapture = () => {
            e.onpointermove = null;
            save();
          };
        };
      });
      return box;
    }
    let chosen = -1;
    if (m === 0) {
      let r = row(p);
      select(
        r,
        "Viñetas",
        [2, 3, 4, 5, 6, 7, 8],
        (i, txt) => {
          let n = +txt;
          if (
            n < comic.frames.length &&
            comic.frames.slice(n).some((f) => f.items.length) &&
            !confirm("¿Quitar las últimas viñetas?")
          )
            return play();
          while (comic.frames.length < n) comic.frames.push(newFrame());
          comic.frames.length = n;
          comic.idx = Math.min(n - 1, comic.idx);
          play();
        },
        comic.frames.length - 2,
      );
      let f = comic.frames[comic.idx];
      select(
        r,
        "Fondo",
        ["Parque", "Casa", "Noche", "Playa", "Aula"],
        (i) => {
          f.bg = i;
          draw();
        },
        f.bg,
      );
      btn(r, "Duplicar viñeta", () => {
        if (comic.frames.length >= 8) return msg("Máximo de ocho viñetas.");
        comic.frames.splice(comic.idx + 1, 0, structuredClone(f));
        comic.idx++;
        play();
      });
      for (const d of [-1, 1])
        btn(r, d < 0 ? "Mover antes" : "Mover después", () => {
          const j = comic.idx + d;
          if (!comic.frames[j]) return msg("Ya estás en el extremo.");
          comic.frames[comic.idx] = comic.frames[j];
          comic.frames[j] = f;
          comic.idx = j;
          play();
        });
      let tabs = row(p);
      comic.frames.forEach((_, i) =>
        btn(
          tabs,
          i + 1,
          () => {
            comic.idx = i;
            play();
          },
          i === comic.idx ? "on" : "",
        ),
      );
      let view = el(p, "div");
      function draw() {
        save();
        view.replaceChildren();
        let v = panel(view, f, true);
        v.style.minHeight = "320px";
      }
      function add(text, bubble = 0) {
        if (!text.trim() || f.items.length >= 10)
          return msg("Escribe un texto o revisa el máximo de diez elementos.");
        chosen =
          f.items.push({
            text,
            bubble,
            x: 5 + (f.items.length % 3) * 10,
            y: bubble ? 5 : 55,
            size: bubble ? 16 : 56,
          }) - 1;
        draw();
      }
      draw();
      let palette = row(p);
      for (let t of [
        "👧🏽",
        "👦",
        "🧑‍🦽",
        "👵",
        "🧑🏿",
        "🦸",
        "🐱",
        "🐕",
        "👽",
        "😀",
        "😢",
        "😡",
        "😱",
        "🌳",
        "⚽",
        "💥",
      ])
        btn(palette, t, () => add(t));
      let bar = row(p),
        type = select(
          bar,
          "Texto",
          ["Diálogo", "Pensamiento", "Narración", "Sonido"],
          () => {},
        ),
        txt = el(bar, "input");
      txt.maxLength = 80;
      txt.placeholder = "¡Pum!";
      txt.spellcheck = true;
      btn(bar, "Añadir", () => {
        add(txt.value, type.selectedIndex + 1);
        txt.value = "";
      });
      let edit = row(p);
      for (const d of [-1, 1])
        btn(edit, d === 1 ? "Ampliar" : "Reducir", () => {
          let o = f.items[chosen];
          if (o) {
            o.size = clamp(o.size + 4 * d, 12, o.bubble ? 28 : 100);
            draw();
          }
        });
      btn(edit, "Editar texto", () => {
        const obj = f.items[chosen];
        if (!obj?.bubble) return msg("Toca primero un bocadillo.");
        txt.value = obj.text;
        type.selectedIndex = obj.bubble - 1;
        txt.focus();
      });
      btn(edit, "Aplicar texto", () => {
        const obj = f.items[chosen];
        if (!obj?.bubble || !txt.value.trim())
          return msg("Selecciona un bocadillo y escribe su contenido.");
        obj.text = txt.value.trim();
        obj.bubble = type.selectedIndex + 1;
        txt.value = "";
        draw();
      });
      btn(edit, "Eliminar selección", () => {
        if (chosen >= 0) f.items.splice(chosen, 1);
        chosen = -1;
        draw();
      });
      btn(edit, "Revisar →", () => chooseTab(1), "gold");
    } else {
      let pages = el(p, "div", "", "is-split");
      comic.frames.forEach((f) => panel(pages, f, false));
      let lines = comic.frames.map(
          (f, i) =>
            i +
            1 +
            ". " +
            ["Parque", "Casa", "Noche", "Playa", "Aula"][f.bg] +
            " · " +
            f.items.map((o) => o.text).join(" "),
        ),
        text = lines.join("\n");
      btn(p, "🔊 Escuchar", () => say(text));
      let checks = [
        "La historia tiene un final.",
        "He revisado mayúsculas y signos.",
        "Se entiende quién habla.",
      ].map((t) => {
        let label = el(row(p), "label", t);
        let c = el(label, "input");
        c.type = "checkbox";
        return c;
      });
      btn(p, "Guardar cómic", () => {
        let doc = document.implementation.createHTMLDocument(comic.title);
        el(doc.body, "h1", comic.title);
        let sheet = pages.cloneNode(true);
        doc.body.append(sheet);
        el(
          doc.head,
          "style",
          "body{max-width:880px;margin:auto;font-family:system-ui}.is-split{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}.is-panel{height:310px;position:relative;overflow:hidden;border:2px solid}.is-panel button{position:absolute;background:transparent;border:0;color:black;overflow-wrap:anywhere}.is-panel .is-balloon{border:2px solid;background:white}",
        );
        let a = el(p, "a", "Descargar");
        a.download = "historieta.html";
        a.href = URL.createObjectURL(
          new Blob(["<!doctype html>" + doc.documentElement.outerHTML], {
            type: "text/html",
          }),
        );
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(a.href), 3000);
      });
      btn(
        p,
        "Entregar guion",
        () => {
          if (
            !comic.title.trim() ||
            comic.frames.some((f) => !f.items.length) ||
            !checks.every((c) => c.checked)
          )
            return msg("Completa el título, las viñetas y la revisión.");
          if (text.length > 1100)
            return msg("Acorta el guion para entregar hasta 1100 caracteres.");
          written(comic.title + "\n" + text);
        },
        "gold",
      );
      note(
        p,
        "El docente recibe el guion en una sesión registrada. Guarda también el cómic para conservar su diseño.",
      );
    }
  };
  window.islasSupport = (lvl) => {
    const next = lvl < 3 ? 0 : lvl === 3 ? 1 : 2;
    if (!auto && next !== level && !settings.manualLevel) {
      level = next;
      if (key) open(key);
    }
  };
  start();
})();
