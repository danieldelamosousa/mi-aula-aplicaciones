(() => {
const $=id=>document.getElementById(id);
// --- Números romanos (Anaya 3.º-4.º + tarjetas de aula) ---
let romanLevel = 2;
let romanCurrent = null;
let romanSolved = false;
function toRoman(num) {
  const map = [[1000,'M'],[900,'CM'],[500,'D'],[400,'CD'],[100,'C'],[90,'XC'],[50,'L'],[40,'XL'],[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I']];
  let n = num, out = '';
  for (const [v, s] of map) { while (n >= v) { out += s; n -= v; } }
  return out;
}
function nextRomanChallenge() {
  romanSolved = false;
  const maxN = romanLevel === 1 ? 20 : (romanLevel === 2 ? 100 : 2000);
  const minN = romanLevel === 1 ? 2 : (romanLevel === 2 ? 12 : 105);
  const n = Math.floor(Math.random() * (maxN - minN + 1)) + minN;
  const r = toRoman(n);
  const toArabic = Math.random() < 0.55;
  const vals = new Set([n]);
  const deltas = romanLevel === 1 ? [-3,-2,-1,1,2,3,4,5] : (romanLevel === 2 ? [-10,-5,-2,-1,1,2,5,10,11,-11] : [-100,-50,-10,-1,1,10,50,100,200]);
  while (vals.size < 4) {
    const c = n + deltas[Math.floor(Math.random() * deltas.length)];
    if (c >= 1 && c <= 3999) vals.add(c);
  }
  const opts = [...vals].sort(() => Math.random() - 0.5).map(v => toArabic ? String(v) : toRoman(v));
  romanCurrent = {
    n, r, toArabic,
    prompt: toArabic ? '¿Qué número corresponde a este número romano?' : '¿Cómo se escribe este número en números romanos?',
    shown: toArabic ? r : String(n),
    answer: toArabic ? String(n) : r,
    opts
  };
  $("roman-prompt").textContent = romanCurrent.prompt;
  $("roman-big").textContent = romanCurrent.shown;
  $("roman-feedback").hidden = true;
  $("roman-next-btn").hidden = true;
  $("roman-hint-btn").disabled = false;
  $("roman-reveal-btn").disabled = false;
  const box = $("roman-options");
  box.replaceChildren();
  romanCurrent.opts.forEach(opt => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "secondary";
    b.style.fontSize = "1.15rem";
    b.style.fontWeight = "800";
    b.textContent = opt;
    b.onclick = () => {
      if (romanSolved) return;
      const ok = opt === romanCurrent.answer;
      window.Aula?.activate?.("romanos");
      window.Aula?.attempt?.("romanos", ok, opt);
      if (ok) {
        romanSolved = true;
        b.className = "primary";
        box.querySelectorAll("button").forEach(x => x.disabled = true);
        $("roman-feedback").className = "feedback good";
        $("roman-feedback").textContent = `¡Correcto! ${romanCurrent.r} = ${romanCurrent.n}.`;
        $("roman-feedback").hidden = false;
        $("roman-next-btn").hidden = false;
        $("roman-hint-btn").disabled = true;
        $("roman-reveal-btn").disabled = true;
      } else {
        b.disabled = true;
        $("roman-feedback").className = "feedback bad";
        $("roman-feedback").textContent = "Revisa la chuleta de valores arriba o pulsa «Pista».";
        $("roman-feedback").hidden = false;
      }
    };
    box.append(b);
  });
  window.Aula?.begin?.("romanos", `${romanCurrent.prompt} ${romanCurrent.shown}`, `Nivel ${romanLevel}`);
}
$("roman-levels").querySelectorAll("button").forEach(btn => {
  btn.addEventListener("click", () => {
    romanLevel = Number(btn.dataset.rlvl);
    $("roman-levels").querySelectorAll("button").forEach(b => b.className = b === btn ? "primary" : "secondary");
    nextRomanChallenge();
  });
});
$("roman-hint-btn").addEventListener("click", () => {
  if (!romanCurrent || romanSolved) return;
  window.Aula?.hint?.("romanos");
  $("roman-feedback").className = "feedback";
  const groups = toRoman(romanCurrent.n).match(/CM|CD|XC|XL|IX|IV|[MDCLXVI]/g);
  const parts = [...String(romanCurrent.n)].map((digit,i,all)=>Number(digit)*10**(all.length-i-1)).filter(Boolean);
  $("roman-feedback").textContent = romanCurrent.toArabic
    ? 'Lee por partes · '+groups.join(' · ')+'. Si un símbolo menor va delante de uno mayor, réstalo en esa pareja. Después suma los grupos.'
    : 'Descompón el número · '+parts.join(' + ')+'. Escribe cada parte de mayor a menor. Recuerda que IV es 4 y VI es 6.';
  $("roman-feedback").hidden = false;
});
$("roman-reveal-btn").addEventListener("click", () => {
  if (!romanCurrent || romanSolved) return;
  romanSolved = true;
  window.Aula?.reveal?.("romanos");
  $("roman-options").querySelectorAll("button").forEach(b => {
    b.disabled = true;
    if (b.textContent === romanCurrent.answer) b.className = "primary";
  });
  $("roman-feedback").className = "feedback";
  $("roman-feedback").textContent = `Solución: ${romanCurrent.r} = ${romanCurrent.n}.`;
  $("roman-feedback").hidden = false;
  $("roman-next-btn").hidden = false;
  $("roman-hint-btn").disabled = true;
  $("roman-reveal-btn").disabled = true;
});
$("roman-next-btn").addEventListener("click", nextRomanChallenge);
window.startRomans=nextRomanChallenge;
if(!$('open-roman'))nextRomanChallenge();
})();
