/* KALASA 6.0 — Paramètres, À propos, Contact */
const VERSION = '6.0';
const CLE = 'kalasa_prefs';
const DEFAUT = { taille: '100', couleur: '#2563eb', theme: 'auto' };
const TAILLES = [['93.75', 'Petite'], ['100', 'Normale'], ['112.5', 'Grande'], ['125', 'Très grande']];
const COULEURS = [['#2563eb', 'Bleu'], ['#15803d', 'Vert'], ['#7c3aed', 'Violet'], ['#b91c1c', 'Rouge'], ['#c2410c', 'Orange'], ['#0f766e', 'Turquoise']];
const THEMES = [['auto', 'Automatique'], ['light', 'Clair'], ['dark', 'Sombre']];

let P = { ...DEFAUT };
try { P = { ...P, ...JSON.parse(localStorage.getItem(CLE)) }; } catch (_) {}

const st = document.createElement('style');
st.textContent = `
:root[data-theme="light"]{--bg:#f5f7fb;--c:#fff;--t:#1b2430;color-scheme:light}
:root[data-theme="dark"]{--bg:#0f1520;--c:#18212f;--t:#e8edf5;color-scheme:dark}
#nav a.on{background:color-mix(in srgb,var(--m) 12%,transparent)}
#nav .ksep{border-top:1px solid #8883;margin:8px 0}
.kdlg{border:0;border-radius:14px;padding:18px;width:min(92vw,360px);background:var(--c);color:var(--t)}
.kdlg::backdrop{background:#0007}
.kdlg h3{margin:0 0 8px}
.kdlg .kc{display:flex;flex-wrap:wrap;gap:10px}
.kdlg .kc button{width:44px;height:44px;padding:0;border-radius:50%;border:3px solid transparent}
.kdlg .kc button.on{border-color:var(--t)}
.kdlg .kl{display:block;text-align:center;padding:13px;margin-top:10px;border-radius:8px;color:#fff;text-decoration:none;font-weight:600}
.kdlg>button{width:100%;margin-top:14px}
@media print{:root{font-size:100%!important;--m:#2563eb!important;--bg:#fff!important;--c:#fff!important;--t:#000!important}}`;
document.head.appendChild(st);

function appliquer() {
  const r = document.documentElement;
  r.style.fontSize = P.taille + '%';
  r.style.setProperty('--m', P.couleur);
  if (P.theme === 'auto') delete r.dataset.theme; else r.dataset.theme = P.theme;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.content = P.couleur;
}
function enregistrer(k, v) {
  P[k] = v; appliquer();
  try { localStorage.setItem(CLE, JSON.stringify(P)); } catch (_) {}
}
appliquer();

function dialogue(titre, html) {
  const d = document.createElement('dialog');
  d.className = 'kdlg';
  d.innerHTML = `<h3>${titre}</h3>${html}<button type="button" class="sec">Fermer</button>`;
  document.body.appendChild(d);
  d.querySelector(':scope>button').onclick = () => d.close();
  d.addEventListener('close', () => d.remove());
  d.showModal();
  return d;
}

const options = (liste, val) => liste.map(([v, l]) => `<option value="${v}"${v === val ? ' selected' : ''}>${l}</option>`).join('');

function parametres() {
  const d = dialogue('⚙️ Paramètres',
    `<label>Taille de la police</label><select data-k="taille">${options(TAILLES, P.taille)}</select>
     <label>Couleur principale</label><div class="kc">${COULEURS.map(([v, l]) =>
       `<button type="button" data-c="${v}" style="background:${v}" aria-label="${l}" class="${v === P.couleur ? 'on' : ''}"></button>`).join('')}</div>
     <label>Mode d'affichage</label><select data-k="theme">${options(THEMES, P.theme)}</select>`);
  d.addEventListener('change', e => e.target.dataset.k && enregistrer(e.target.dataset.k, e.target.value));
  d.querySelector('.kc').onclick = e => {
    const b = e.target.closest('[data-c]');
    if (!b) return;
    enregistrer('couleur', b.dataset.c);
    d.querySelectorAll('[data-c]').forEach(x => x.classList.toggle('on', x === b));
  };
}

const apropos = () => dialogue('ℹ️ À propos',
  `<p><b>KALASA</b> est une application de gestion scolaire : inscriptions, présences, notes et bulletins, horaires, frais, paiements et communication avec les parents.</p>
   <p>Elle fonctionne sur téléphone, tablette et ordinateur.</p><p><b>Version ${VERSION}</b></p>`);

const contact = () => dialogue('📞 Contact',
  `<a class="kl" style="background:#15803d" href="https://wa.me/243899596498" target="_blank" rel="noopener">WhatsApp : +243 89 95 96 498</a>
   <a class="kl" style="background:#b91c1c" href="mailto:cmtechcongo@gmail.com?subject=KALASA%206.0">Gmail : cmtechcongo@gmail.com</a>`);

export function ajouterAuMenu(nav) {
  const sep = document.createElement('div');
  sep.className = 'ksep';
  nav.append(sep);
  [['⚙️ Paramètres', parametres], ['ℹ️ À propos', apropos], ['📞 Contact', contact]].forEach(([texte, action]) => {
    const a = document.createElement('a');
    a.href = '#';
    a.textContent = texte;
    a.onclick = e => { e.preventDefault(); action(); };
    nav.append(a);
  });
}