'use strict';
(() => {
  const config=()=>window.routeSettings?.()||{grade:3,kind:0};
  const CASE_KEY = 'mi-aula:ortografia-upper';
  const FONT_KEY = 'mi-aula:ortografia-school';

  const byId = id => document.getElementById(id);
  const tonicIndexOf = d => {
    const offsets = { aguda: 1, llana: 2, 'esdrújula': 3 };
    return Math.max(0, d.syllables.length - (offsets[d.type] || 1));
  };
  const norm = s => bare(String(s || '')).toLocaleLowerCase('es');

  let stageProgress = {};

  function saveStageProgress(stageId, itemKey) {
    stageId+=JSON.stringify(config());
    if (!stageProgress[stageId]) stageProgress[stageId] = [];
    if (!stageProgress[stageId].includes(itemKey)) {
      stageProgress[stageId].push(itemKey);
    }
  }

  function stageTotalCount(stageId) {
    if (stageId === 'diptongos') return DIPTONGOS_HIATOS.length;
    if (stageId === 'diacriticas') return DIACRITICAS.length;
    return poolForStage(stageId).length;
  }

  function stagePct(stageId) {
    const done = (stageProgress[stageId+JSON.stringify(config())] || []).length;
    const total = stageTotalCount(stageId);
    return Math.min(100, Math.round((done / Math.max(1, total)) * 100));
  }

  function stepsFor(stageId, item) {
    const {kind,grade}=config();
    if(kind===2&&stageId==='reglas')return ['tonica','clasificar','final','regla',...(/[áéíóú]/.test(item.word)?['tilde']:[])];
    if(kind===1&&['tonica','clasificar','reglas'].includes(stageId))return [stageId==='reglas'?'regla':stageId];
    if (stageId === 'silabas') return grade<=2&&kind===0?['silabas','count']:['silabas'];
    if (stageId === 'tonica') return ['silabas', 'tonica'];
    if (stageId === 'clasificar') return ['silabas', 'tonica', 'clasificar'];
    if (stageId === 'reglas') {
      const hasTilde = /[áéíóú]/.test(item.word);
      return hasTilde ? ['silabas', 'tonica', 'clasificar', 'regla', 'tilde'] : ['silabas', 'tonica', 'clasificar', 'regla'];
    }
    if (stageId === 'diptongos') return ['vocal', 'tilde'];
    return ['diacritica'];
  }

  const STEP_LABELS = {
    count:'Palmadas',final:'Terminación',silabas: '1. Sílabas',
    tonica: '2. Tónica',
    clasificar: '3. Tipo',
    regla: '4. ¿Lleva tilde?',
    tilde: '5. Poner tilde',
    vocal: '1. Diptongo / Hiato',
    diacritica: 'Elegir palabra'
  };

  function poolForStage(stageId) {
    if (stageId === 'diptongos') return [...DIPTONGOS_HIATOS];
    if (stageId === 'diacriticas') return [...DIACRITICAS];
    const level=config().grade;
    return WORDS.filter(d=>level>2||d.syllables.length<=level+2&&d.word.length<=level+5);
  }

  function initState(s, stageId) {
    const item = s.d;
    s.stageId = stageId;
    s.steps = stepsFor(stageId, item);
    s.stepIdx = 0;
    s.formed = [];
    s.cursor = 0;
    s.selecting = [];
    s.dragging = false;
    s.tildeLetters = item.word ? Array.from(bare(item.word)) : [];
    s.noAccent = false;
    s.wrongClicks = new Set();
  }

  function renderStageBar(currentStage, onPickStage) {
    const box = byId('ruta-stages');
    if (!box) return;
    box.replaceChildren();
    RUTA_STAGES.forEach(st => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ruta-stage-btn';
      btn.setAttribute('aria-pressed', String(st.id === currentStage));
      btn.innerHTML = `<span>${st.num}. ${st.short}</span><span class="ruta-stage-pct">${stagePct(st.id)}%</span>`;
      btn.onclick = () => onPickStage(st.id);
      box.append(btn);
    });

    const stMeta = RUTA_STAGES.find(x => x.id === currentStage) || RUTA_STAGES[0];
    const sum = byId('ruta-theory-summary');
    const ul = byId('ruta-theory-list');
    const spk = byId('ruta-theory-speak');
    if (sum) sum.textContent = `📖 ${stMeta.theoryTitle}`;
    if (ul) {
      ul.innerHTML = stMeta.theoryPoints.map(p => `<li>${p}</li>`).join('');
    }
    if (spk) {
      spk.hidden = !('speechSynthesis' in window);
      spk.onclick = () => window.ortografiaSpeak?.(stMeta.theorySpeech);
    }
  }

  function renderBreadcrumbs(s) {
    const box = byId('ruta-steps');
    if (!box) return;
    box.replaceChildren();
    if (s.steps.length <= 1) {
      box.hidden = true;
      return;
    }
    box.hidden = false;
    s.steps.forEach((st, i) => {
      const pill = document.createElement('span');
      pill.className = 'ruta-step-pill' + (i < s.stepIdx || s.solved ? ' done' : (i === s.stepIdx ? ' active' : ''));
      const lbl = (s.stageId === 'diptongos' && st === 'tilde') ? '2. Poner tilde' : STEP_LABELS[st];
      pill.textContent = (i < s.stepIdx || s.solved ? '✓ ' : '') + (i+1)+'. '+lbl.replace(/^\d+\. /,'');
      box.append(pill);
    });
  }

  function commitSyllable(s, helpers) {
    if (!s.selecting.length) return;
    const rawWord = Array.from(bare(s.d.word));
    const slice = s.selecting.map(i => rawWord[i]).join('');
    s.formed.push(slice);
    s.cursor = s.selecting[s.selecting.length - 1] + 1;
    s.selecting = [];
    s.dragging = false;
    if (s.cursor >= rawWord.length) {
      validateSyllables(s, helpers);
    } else {
      helpers.render();
    }
  }

  function validateSyllables(s, helpers) {
    const expected = s.d.syllables.map(norm);
    const actual = s.formed.map(norm);
    const ok = expected.length === actual.length && expected.every((v, i) => v === actual[i]);
    if (ok) {
      advanceStep(s, helpers, `¡Bien separada! ${s.d.syllables.map(bare).join(' · ')}.`);
    } else {
      helpers.markMissed();
      window.Aula?.attempt('ruta-' + s.stageId, false, actual.join('-'));
      helpers.setFeedback(
        `Análisis de la respuesta: formaste (${actual.join(' - ')}). 💡 Pista: pronuncia «${s.d.word}» dando palmadas (${expected.length} sílabas). Prueba otra vez.`
      );
      s.formed = [];
      s.cursor = 0;
      s.selecting = [];
      helpers.render();
    }
  }

  function advanceStep(s, helpers, msg) {
    if (s.stepIdx < s.steps.length - 1) {
      s.stepIdx++;
      s.wrongClicks = new Set();
      helpers.setFeedback(msg, 'good');
      helpers.render();
    } else {
      const key = s.d.word || s.d.full;
      saveStageProgress(s.stageId, key);
      window.Aula?.attempt('ruta-' + s.stageId, true, key);
      helpers.solved(msg);
    }
  }

  function renderBoard(s, helpers) {
    const board = byId('ruta-board');
    if (!board) return;
    board.replaceChildren();
    renderBreadcrumbs(s);

    const step = s.steps[s.stepIdx];
    const d = s.d;
    const emoji = d.emoji || WORD_ICONS[d.word] || '📝';
    const hasTts = 'speechSynthesis' in window;

    // Step header texts
    const heading = byId('ruta-heading');
    const sub = byId('ruta-sub');

    if(step==='count'||step==='final'){
      const count=step==='count',word=bare(d.word);
      heading.textContent=count?'Cuenta los golpes de voz':'¿Termina en vocal, n o s?';
      sub.textContent=count?'Da una palmada por cada sílaba.':'Mira la última letra de la palabra.';
      const phrase=document.createElement('h2');phrase.textContent=word;board.append(phrase);
      const opts=count?[1,2,3,4,5]:['Sí','No'];
      const right=count?d.syllables.length:/[aeiouns]$/.test(word)?'Sí':'No';
      for(const opt of opts){
        const b=document.createElement('button');b.className='ruta-pos-btn';b.disabled=s.solved;
        b.textContent=count?'👏'.repeat(opt)+' '+opt:opt;
        b.onclick=()=>{
          if(opt===right)advanceStep(s,helpers,count?d.syllables.join(' · '):'Termina en '+word.at(-1));
          else{helpers.markMissed();window.Aula?.attempt('ruta-'+s.stageId,false,String(opt));helpers.setFeedback(count?'Pronuncia cada sílaba por separado.':'Compara la última letra con a, e, i, o, u, n y s.')}
        };
        board.append(b);
      }
      return;
    }
    if (step === 'silabas') {
      heading.textContent = 'Separa las sílabas';
      sub.textContent = 'Arrastra o toca las letras y pulsa «Cortar sílaba».';

      const head = document.createElement('div');
      head.className = 'ruta-word-head';
      head.innerHTML = `<span class="ruta-emoji" aria-hidden="true">${emoji}</span>`;
      if (hasTts) {
        const sp1 = document.createElement('button');
        sp1.type = 'button'; sp1.className = 'no-accent'; sp1.textContent = '🔊 Escuchar';
        sp1.onclick = () => window.ortografiaSpeak?.(d.word);
        const sp2 = document.createElement('button');
        sp2.type = 'button'; sp2.className = 'no-accent'; sp2.textContent = '🐢 Despacio';
        sp2.onclick = () => window.ortografiaSpeak?.(d.word, 0.68);
        head.append(sp1, sp2);
      }
      board.append(head);

      const formed = document.createElement('div');
      formed.className = 'ruta-formed ruta-transform';
      if (!s.formed.length) {
        formed.innerHTML = '<span class="muted">Tus sílabas aparecerán aquí…</span>';
      } else {
        s.formed.forEach(syl => {
          const chip = document.createElement('span');
          chip.className = 'ruta-syl-chip';
          chip.textContent = syl;
          formed.append(chip);
        });
      }
      board.append(formed);

      const tiles = document.createElement('div');
      tiles.className = 'ruta-tiles ruta-transform';
      const chars = Array.from(bare(d.word));
      chars.forEach((ch, idx) => {
        const tile = document.createElement('button');
        tile.type = 'button';
        const isUsed = idx < s.cursor;
        const isSel = s.selecting.includes(idx);
        tile.className = 'ruta-tile' + (isUsed ? ' used' : '') + (isSel ? ' selecting' : '');
        tile.textContent = ch;
        tile.disabled = s.solved || isUsed;
        tile.dataset.idx = String(idx);

        tile.addEventListener('pointerdown', e => {
          if (s.solved || isUsed) return;
          e.preventDefault();
          if (idx === s.cursor) {
            s.dragging = true;
            s.selecting = [idx];
            renderBoard(s, helpers);
          } else if (s.selecting.length && idx === s.selecting[s.selecting.length - 1] + 1) {
            s.dragging = true;
            s.selecting.push(idx);
            renderBoard(s, helpers);
          }
        });
        tile.addEventListener('pointerenter', () => {
          if (!s.dragging || s.solved) return;
          const last = s.selecting[s.selecting.length - 1];
          if (idx === last + 1) {
            s.selecting.push(idx);
            renderBoard(s, helpers);
          }
        });
        tiles.append(tile);
      });

      const finishDrag = () => {
        if (!s.dragging) return;
        s.dragging = false;
        if (s.selecting.length >= 2 || (s.selecting.length === 1 && s.selecting[0] === chars.length - 1)) {
          commitSyllable(s, helpers);
        }
      };
      tiles.addEventListener('pointerup', finishDrag);
      tiles.addEventListener('pointerleave', () => { if (s.dragging) finishDrag(); });
      board.append(tiles);

      if (!s.solved) {
        const bar = document.createElement('div');
        bar.className = 'ruta-sub-actions';
        const cutBtn = document.createElement('button');
        cutBtn.type = 'button'; cutBtn.className = 'primary'; cutBtn.textContent = '✂️ Cortar sílaba';
        cutBtn.disabled = !s.selecting.length;
        cutBtn.onclick = () => commitSyllable(s, helpers);
        const undoBtn = document.createElement('button');
        undoBtn.type = 'button'; undoBtn.className = 'outline'; undoBtn.textContent = '↶ Deshacer';
        undoBtn.disabled = !s.formed.length && !s.selecting.length;
        undoBtn.onclick = () => {
          if (s.selecting.length) { s.selecting = []; }
          else if (s.formed.length) { const last = s.formed.pop(); s.cursor -= last.length; }
          helpers.clearFeedback();
          renderBoard(s, helpers);
        };
        const resetBtn = document.createElement('button');
        resetBtn.type = 'button'; resetBtn.className = 'outline'; resetBtn.textContent = '↻ Reiniciar';
        resetBtn.onclick = () => { s.formed = []; s.cursor = 0; s.selecting = []; helpers.clearFeedback(); renderBoard(s, helpers); };
        bar.append(cutBtn, undoBtn, resetBtn);
        board.append(bar);
      }
      return;
    }

    if (step === 'tonica') {
      heading.textContent = '¿Cuál es la sílaba tónica?';
      sub.textContent = 'Escucha la palabra y toca la sílaba que suena más fuerte.';
      const head = document.createElement('div');
      head.className = 'ruta-word-head';
      head.innerHTML = `<span class="ruta-emoji" aria-hidden="true">${emoji}</span>`;
      if (hasTts) {
        const sp = document.createElement('button');
        sp.type = 'button'; sp.className = 'no-accent'; sp.textContent = '🔊 Escuchar';
        sp.onclick = () => window.ortografiaSpeak?.(d.word);
        head.append(sp);
      }
      board.append(head);

      const tIdx = tonicIndexOf(d);
      const row = document.createElement('div');
      row.className = 'ruta-formed ruta-transform';
      d.syllables.forEach((syl, i) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'ruta-syl-btn' + (s.wrongClicks.has(i) ? ' err' : '') + (s.solved && i === tIdx ? ' ok' : '');
        b.textContent = s.solved ? syl : bare(syl);
        b.disabled = s.solved;
        b.onclick = () => {
          if (i === tIdx) {
            advanceStep(s, helpers, `¡Exacto! La sílaba tónica es «${bare(syl)}».`);
          } else {
            s.wrongClicks.add(i);
            helpers.markMissed();
            window.Aula?.attempt('ruta-' + s.stageId, false, bare(syl));
            helpers.setFeedback(`Análisis de la respuesta: la sílaba «${bare(syl)}» es átona (suena más suave). 💡 Pista: escucha dónde recae el golpe de voz en «${d.word}».`);
            renderBoard(s, helpers);
          }
        };
        row.append(b);
      });
      board.append(row);
      return;
    }

    if (step === 'clasificar') {
      heading.textContent = 'Clasifica la palabra';
      sub.textContent = 'Observa dónde está la sílaba tónica (en rojo) y elige su tipo.';
      const tIdx = tonicIndexOf(d);
      const row = document.createElement('div');
      row.className = 'ruta-formed ruta-transform';
      d.syllables.forEach((syl, i) => {
        const chip = document.createElement('span');
        chip.className = 'ruta-syl-chip' + (i === tIdx ? ' tonic' : '');
        chip.textContent = bare(syl);
        const label=document.createElement('small');label.style.display='block';
        label.textContent=['Última','Penúltima','Antepenúltima'][d.syllables.length-1-i]||'Anterior';
        chip.append(label);chip.style.marginTop=Math.min(i,3)*10+'px';
        row.append(chip);
      });
      board.append(row);

      const grid = document.createElement('div');
      grid.className = 'ruta-pos-grid';
      [['esdrújula', 'Esdrújula', 'Antepenúltima'], ['llana', 'Llana', 'Penúltima'], ['aguda', 'Aguda', 'Última']].forEach(([val, lbl, hint]) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'ruta-pos-btn' + (s.wrongClicks.has(val) ? ' err' : '') + (s.solved && val === d.type ? ' ok' : '');
        b.innerHTML = `${lbl}<small>${hint}</small>`;
        b.disabled = s.solved;
        b.onclick = () => {
          if (val === d.type) {
            advanceStep(s, helpers, `¡Correcto! «${d.word}» es ${d.type}.`);
          } else {
            s.wrongClicks.add(val);
            helpers.markMissed();
            window.Aula?.attempt('ruta-' + s.stageId, false, val);
            const fromRight = d.syllables.length - tIdx;
            const posWord = fromRight === 1 ? 'última' : fromRight === 2 ? 'penúltima' : 'antepenúltima';
            helpers.setFeedback(`Análisis de la respuesta: elegiste ${lbl}. 💡 Pista: cuenta desde el final: la sílaba fuerte es la ${posWord}.`);
            renderBoard(s, helpers);
          }
        };
        grid.append(b);
      });
      board.append(grid);
      return;
    }

    if (step === 'regla') {
      const hasTilde = /[áéíóú]/.test(d.word);
      const lastLetter = bare(d.word).at(-1).toUpperCase();
      heading.textContent = 'Aplica la regla de acentuación';
      sub.textContent = 'Piensa en el tipo de palabra y en la letra en la que termina.';
      const p = document.createElement('p');
      p.className = 'ruta-rule-prompt';
      p.innerHTML = d.type === 'esdrújula'
        ? `Es una palabra <span class="r-chip r-esd">ESDRÚJULA</span>. ¿Lleva tilde o no?`
        : `Es una palabra <span class="r-chip ${d.type === 'aguda' ? 'r-agu' : 'r-lla'}">${d.type.toUpperCase()}</span> que termina en <b>«${lastLetter}»</b>. ¿Lleva tilde o no?`;
      p.prepend(bare(d.word)+' · ');board.append(p);

      const row = document.createElement('div');
      row.className = 'ruta-yn-row';
      const yes = document.createElement('button');
      yes.type = 'button'; yes.className = 'ruta-yes'; yes.textContent = '✓ ¡SÍ LLEVA TILDE!'; yes.disabled = s.solved;
      const no = document.createElement('button');
      no.type = 'button'; no.className = 'ruta-no'; no.textContent = '🚫 NO LLEVA TILDE'; no.disabled = s.solved;

      const handle = ans => {
        if (ans === hasTilde) {
          advanceStep(s, helpers, hasTilde ? '¡Bien deducido! Ahora toca la vocal donde va la tilde.' : `¡Exacto! «${d.word}» no lleva tilde.`);
        } else {
          helpers.markMissed();
          window.Aula?.attempt('ruta-' + s.stageId, false, ans ? 'sí' : 'no');
          const ruleTip = d.type === 'esdrújula'
            ? 'Las esdrújulas siempre llevan tilde.'
            : d.type === 'aguda'
              ? 'Las agudas llevan tilde si terminan en n, s o vocal.'
              : 'Las llanas llevan tilde si NO terminan en n, s ni vocal.';
          helpers.setFeedback(`Análisis de la respuesta: revisa la regla. 💡 Pista: ${ruleTip}`);
        }
      };
      yes.onclick = () => handle(true);
      no.onclick = () => handle(false);
      row.append(yes, no);
      board.append(row);
      return;
    }

    if (step === 'vocal') {
      heading.textContent = 'Paso 1 · ¿Diptongo o hiato?';
      sub.textContent = 'Observa las vocales juntas y decide si van en la misma sílaba (diptongo) o en sílabas separadas (hiato).';
      const head = document.createElement('div');
      head.className = 'ruta-word-head';
      head.innerHTML = `<span class="ruta-emoji" aria-hidden="true">${emoji}</span><strong class="ruta-transform" style="font-size:clamp(30px,5vw,44px);letter-spacing:1px;">${bare(d.word)}</strong>`;
      if (hasTts) {
        const sp = document.createElement('button');
        sp.type = 'button'; sp.className = 'no-accent'; sp.textContent = '🔊 Escuchar';
        sp.onclick = () => window.ortografiaSpeak?.(d.word);
        head.append(sp);
      }
      board.append(head);

      const row = document.createElement('div');
      row.className = 'ruta-yn-row';
      const pair=bare(d.word).replace(/([qg])u(?=[ei])/g,'$1').match(/[aeiou]h?[aeiou]/)?.[0].replace('h','');
      if(pair){
        const tiles=document.createElement('div');tiles.className='vocal-pair';board.append(tiles);
        for(const letter of pair){
          const tile=document.createElement('button');tile.className='ruta-syl-chip';
          tile.textContent=letter+' · '+('aeo'.includes(letter)?'abierta':'cerrada');
          tile.onclick=()=>tiles.classList.toggle('apart');tiles.append(tile);
        }
        sub.textContent='Toca una vocal para separar o unir las dos piezas. Después elige el tipo.';
      }
      [['diptongo', 'Diptongo (juntas)'], ['hiato', 'Hiato (separadas)']].forEach(([val, lbl]) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'ruta-pos-btn' + (s.wrongClicks.has(val) ? ' err' : '');
        b.textContent = lbl;
        b.disabled = s.solved;
        b.onclick = () => {
          if (val === d.vocalKind) {
            advanceStep(s, helpers, `¡Bien! «${d.syllables.join(' · ')}» tiene un ${d.vocalKind}. Ahora coloca la tilde si la necesita.`);
          } else {
            s.wrongClicks.add(val);
            helpers.markMissed();
            window.Aula?.attempt('ruta-diptongos', false, val);
            helpers.setFeedback(`Análisis de la respuesta: no es ${val}. 💡 Pista: pronuncia despacio «${d.word}» y comprueba si las dos vocales van en un solo golpe de voz o en dos.`);
            renderBoard(s, helpers);
          }
        };
        row.append(b);
      });
      board.append(row);
      return;
    }

    if (step === 'tilde') {
      heading.textContent = s.stageId === 'diptongos' ? 'Paso 2 · Coloca la tilde (si la lleva)' : 'Paso 5 · Toca la vocal donde va la tilde';
      sub.textContent = s.stageId === 'diptongos' ? 'Toca la vocal que lleva tilde o pulsa «No lleva tilde».' : 'Pulsa directamente sobre la vocal tónica para colocar la tilde.';
      const hasTilde = /[áéíóú]/.test(d.word);
      const tiles = document.createElement('div');
      tiles.className = 'ruta-tiles ruta-transform';
      Array.from(bare(d.word)).forEach((ch, idx) => {
        const isV = /[aeiou]/i.test(ch);
        const tile = document.createElement('button');
        tile.type = 'button';
        const shown = s.solved ? Array.from(d.word)[idx] : ch;
        tile.className = 'ruta-tile' + (isV ? ' vowel' : '') + (/[áéíóú]/.test(shown) ? ' accented' : '');
        tile.textContent = shown;
        tile.disabled = s.solved || !isV;
        if (isV) {
          tile.onclick = () => {
            const accented = ({ a: 'á', e: 'é', i: 'í', o: 'ó', u: 'ú' })[ch] || ch;
            const candidate = Array.from(bare(d.word)).map((c, j) => (j === idx ? accented : c)).join('');
            if (candidate === d.word) {
              advanceStep(s, helpers, `¡Excelente! Se escribe «${d.word}». ${d.why || ''}`);
            } else {
              helpers.markMissed();
              window.Aula?.attempt('ruta-' + s.stageId, false, candidate);
              helpers.setFeedback(
                hasTilde
                  ? `Análisis de la respuesta: pusiste «${candidate}». 💡 Pista: la tilde va sobre la vocal fuerte de la sílaba tónica (${d.syllables[tonicIndexOf(d)] ? bare(d.syllables[tonicIndexOf(d)]) : ''}).`
                  : `Análisis de la respuesta: «${d.word}» no lleva tilde. Pulsa «🚫 No lleva tilde».`
              );
            }
          };
        }
        tiles.append(tile);
      });
      board.append(tiles);

      if (s.stageId === 'diptongos' && !s.solved) {
        const noBtn = document.createElement('button');
        noBtn.type = 'button';
        noBtn.className = 'ruta-no';
        noBtn.textContent = '🚫 No lleva tilde';
        noBtn.onclick = () => {
          if (!hasTilde) {
            advanceStep(s, helpers, `¡Correcto! «${d.word}» no lleva tilde. ${d.why || ''}`);
          } else {
            helpers.markMissed();
            window.Aula?.attempt('ruta-diptongos', false, 'sin tilde');
            helpers.setFeedback(`Análisis de la respuesta: «${d.word}» sí necesita tilde. 💡 Pista: ${d.why}`);
          }
        };
        board.append(noBtn);
      }
      return;
    }

    if (step === 'diacritica') {
      heading.textContent = 'Tildes diacríticas en contexto';
      sub.textContent = 'Lee la oración y elige la palabra correcta (🔴 sin tilde o 🟢 con tilde).';
      const head = document.createElement('div');
      head.className = 'ruta-word-head';
      head.innerHTML = `<span class="ruta-emoji" aria-hidden="true">${emoji}</span>`;
      if (hasTts) {
        const sp = document.createElement('button');
        sp.type = 'button'; sp.className = 'no-accent'; sp.textContent = '🔊 Escuchar frase';
        sp.onclick = () => window.ortografiaSpeak?.(d.full);
        head.append(sp);
      }
      board.append(head);

      const sent = document.createElement('div');
      sent.className = 'ruta-diac-sentence';
      const slotText = s.solved ? d.ans : '_____';
      sent.innerHTML = `${d.before}<span class="sign-slot${s.solved ? ' filled' : ''}">${slotText}</span>${d.after}`;
      board.append(sent);

      const row = document.createElement('div');
      row.className = 'ruta-yn-row';
      d.opts.forEach(opt => {
        const withTilde = /[áéíóúÁÉÍÓÚ]/.test(opt);
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'ruta-diac-btn ' + (withTilde ? 'with-t' : 'no-t') + (s.wrongClicks.has(opt) ? ' err' : '');
        b.textContent = (withTilde ? '🟢 ' : '🔴 ') + opt;
        b.disabled = s.solved;
        b.onclick = () => {
          if (opt === d.ans) {
            advanceStep(s, helpers, `«${d.full}» ${d.rule}`);
          } else {
            s.wrongClicks.add(opt);
            helpers.markMissed();
            window.Aula?.attempt('ruta-diacriticas', false, opt);
            helpers.setFeedback(`Análisis de la respuesta: elegiste «${opt}». 💡 Pista: ${d.rule}`);
            renderBoard(s, helpers);
          }
        };
        row.append(b);
      });
      board.append(row);
    }
  }

  function giveHint(s, helpers) {
    const step = s.steps[s.stepIdx];
    const d = s.d;
    if(step==='count'||step==='final')return helpers.setFeedback(step==='count'?d.syllables.map(bare).join(' · '):'Última letra · '+bare(d.word).at(-1));
    if (step === 'silabas') {
      helpers.setFeedback(`💡 Pista: la palabra «${d.word}» tiene ${d.syllables.length} sílabas. La primera sílaba es «${bare(d.syllables[0])}».`);
    } else if (step === 'tonica') {
      helpers.setFeedback(`💡 Pista: escucha «${d.word}» y fíjate en la sílaba «${bare(d.syllables[tonicIndexOf(d)])}».`);
    } else if (step === 'clasificar') {
      const fromRight = d.syllables.length - tonicIndexOf(d);
      helpers.setFeedback(`💡 Pista: contando desde el final, la sílaba fuerte ocupa el lugar ${fromRight} (${fromRight === 1 ? 'última → aguda' : fromRight === 2 ? 'penúltima → llana' : 'antepenúltima → esdrújula'}).`);
    } else if (step === 'regla') {
      helpers.setFeedback(`💡 Pista: agudas con tilde en n/s/vocal; llanas sin n/s/vocal; esdrújulas siempre.`);
    } else if (step === 'vocal') {
      helpers.setFeedback(`💡 Pista: ${d.why}`);
    } else if (step === 'tilde') {
      helpers.setFeedback(`💡 Pista: la sílaba tónica es «${bare(d.syllables[tonicIndexOf(d)])}».`);
    } else {
      helpers.setFeedback(`💡 Pista: ${d.rule}`);
    }
  }

  function reveal(s) {
    s.stepIdx = s.steps.length - 1;
    const d = s.d;
    if (s.stageId === 'diacriticas') return `Solución: «${d.full}». ${d.rule}`;
    if (s.stageId === 'diptongos') return `Solución: «${d.word}» (${d.syllables.join(' · ')}, ${d.vocalKind}). ${d.why}`;
    return `Solución: «${d.word}» (${d.syllables.join(' · ')}, ${d.type}).`;
  }

  // ---- DUA Adaptation Bar (min/MAYÚS, Imprenta/Escolar) & Printable Worksheets ----
  function initDuaBar(getCurrentMode, getCurrentPrefs, getCurrentDeck) {
    const caseBtn = byId('dua-case');
    const fontBtn = byId('dua-font');
    const printSup = byId('print-support');
    const printPln = byId('print-plain');

    const applyCase = on => {
      document.body.classList.toggle('dua-upper', on);
      if (caseBtn) {
        caseBtn.setAttribute('aria-pressed', String(on));
        caseBtn.textContent = on ? 'A / a · MAYÚSCULAS' : 'a / A · minúsculas';
      }
    };
    const applyFont = on => {
      document.body.classList.toggle('dua-school', on);
      if (fontBtn) {
        fontBtn.setAttribute('aria-pressed', String(on));
        fontBtn.textContent = on ? 'Aa · Escolar' : 'Aa · Imprenta';
      }
    };

    try {
      applyCase(localStorage.getItem(CASE_KEY) === '1');
      applyFont(localStorage.getItem(FONT_KEY) === '1');
    } catch {}

    if (caseBtn) {
      caseBtn.onclick = () => {
        const next = !document.body.classList.contains('dua-upper');
        applyCase(next);
        try { localStorage.setItem(CASE_KEY, next ? '1' : '0'); } catch {}
      };
    }
    if (fontBtn) {
      fontBtn.onclick = () => {
        const next = !document.body.classList.contains('dua-school');
        applyFont(next);
        try { localStorage.setItem(FONT_KEY, next ? '1' : '0'); } catch {}
      };
    }

    function printWorksheet(withSupport) {
      const sheet = byId('print-sheet');
      if (!sheet) return;
      const m = getCurrentMode();
      const pref = getCurrentPrefs()[m];
      const deck = (getCurrentDeck(m) || []).slice(0, 12);
      const upper = document.body.classList.contains('dua-upper');
      const fmt = s => upper ? String(s).toLocaleUpperCase('es') : String(s);

      let title = 'Ficha de ortografía';
      let instructions = '';
      let cardsHtml = '';

      if (m === 'ruta' && pref === 'diacriticas') {
        title = 'Ficha · Tildes diacríticas';
        instructions = withSupport
          ? 'Elige la palabra correcta (🔴 sin tilde / 🟢 con tilde) y escríbela en el hueco.'
          : 'Completa cada oración con la palabra correcta (con o sin tilde).';
        cardsHtml = deck.map((d, i) => `
          <div class="ps-card">
            <div class="ps-word">${i + 1}. ${withSupport ? (d.emoji || '') : ''} ${d.before}_______${d.after}</div>
            ${withSupport ? `<div style="font-size:10pt;">Opciones: <b>${d.opts.join(' / ')}</b></div>` : '<div class="ps-line"></div>'}
          </div>`).join('');
      } else if (m === 'ruta' || m === 'accents') {
        const stObj = RUTA_STAGES.find(x => x.id === pref);
        title = m === 'ruta' && stObj ? `Ficha · Ruta DUA · ${stObj.title}` : 'Ficha · Tildes y acentuación';
        instructions = withSupport
          ? 'Separa en sílabas usando las casillas, rodea la sílaba tónica, clasifica (E · Ll · A) y coloca la tilde si corresponde.'
          : 'Separa en sílabas, escribe si es aguda, llana o esdrújula y coloca la tilde cuando corresponda.';
        cardsHtml = deck.map((d, i) => {
          const plain = fmt(bare(d.word));
          const icon = withSupport ? (d.emoji || WORD_ICONS[d.word] || '') : '';
          const boxes = withSupport
            ? `<div class="ps-boxes">${Array.from(plain).map(ch => `<span class="ps-box">${ch}</span>`).join('')}</div><div style="font-size:9.5pt;">Sílabas (${d.syllables.length}): ____________ · Tipo: [ ] E  [ ] Ll  [ ] A</div>`
            : `<div class="ps-line"></div><div style="font-size:9.5pt;">Tipo: _______________ · Con tilde: _______________</div>`;
          return `<div class="ps-card"><div class="ps-word">${i + 1}. ${icon} ${plain}</div>${boxes}</div>`;
        }).join('');
      } else if (m === 'letters') {
        title = 'Ficha · Letras dudosas';
        instructions = withSupport ? 'Rodea la letra correcta y escribe la palabra completa.' : 'Completa cada palabra con la letra correcta.';
        cardsHtml = deck.map((d, i) => `
          <div class="ps-card">
            <div class="ps-word">${i + 1}. ${fmt(d.pre)}___${fmt(d.suf)}</div>
            <div style="font-size:10pt;">${d.sentence}</div>
            ${withSupport ? `<div style="font-size:9.5pt;margin-top:4px;">Opciones: <b>${d.opts.map(o => o === '∅' ? 'sin h' : o).join(' / ')}</b></div>` : '<div class="ps-line"></div>'}
          </div>`).join('');
      } else {
        title = 'Ficha · Taller de ortografía';
        instructions = 'Revisa el texto despacio y aplica las reglas trabajadas en clase.';
        cardsHtml = deck.slice(0, 6).map((d, i) => `
          <div class="ps-card" style="grid-column:1/-1;">
            <div class="ps-word">${i + 1}. ${d.title || d.prompt || 'Actividad'}</div>
            <div style="font-size:10.5pt;line-height:1.6;">${d.text ? d.text.toLocaleLowerCase('es') : (d.full || (d.paras ? d.paras.map(p => p.join('  ')).join(' / ') : ''))}</div>
            <div class="ps-line"></div>
          </div>`).join('');
      }

      sheet.innerHTML = `
        <h1>${title} (${withSupport ? 'Con apoyo DUA' : 'Sin apoyo'})</h1>
        <div class="ps-meta"><span>Nombre: ___________________________</span><span>Fecha: ____/____/______</span><span>Curso: _____</span></div>
        <p style="font-size:10.5pt;margin:0 0 12px;">${instructions}</p>
        <div class="ps-grid">${cardsHtml}</div>
      `;

      document.body.classList.add('printing-sheet');
      const cleanup = () => {
        document.body.classList.remove('printing-sheet');
        window.removeEventListener('afterprint', cleanup);
      };
      window.addEventListener('afterprint', cleanup);
      window.print();
      setTimeout(cleanup, 1500);
    }

    if (printSup) printSup.onclick = () => printWorksheet(true);
    if (printPln) printPln.onclick = () => printWorksheet(false);
  }

  window.RutaDUA = {
    poolForStage,
    initState,
    renderStageBar,
    renderBoard,
    giveHint,
    reveal,
    initDuaBar
  };
})();
