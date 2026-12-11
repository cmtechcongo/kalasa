/* KALASA — Statut « obligatoire » dans la liste des frais (finance.html) */
import { sb } from './kalasa-db.js';

const liste = document.getElementById('lf');
const warn = document.getElementById('warn');
const erreur = t => { warn.textContent = t; warn.style.display = t ? 'block' : 'none'; };

async function ajouterCases() {
  const cartes = new Map();
  liste.querySelectorAll('[data-act="ef"]').forEach(b => {
    const carte = b.closest('.card');
    if (carte.dataset.statutOk) return;
    carte.dataset.statutOk = '1';
    cartes.set(b.dataset.id, carte);
  });
  if (!cartes.size) return;

  const { data, error } = await sb.from('frais').select('id, obligatoire').in('id', [...cartes.keys()]);
  if (error) return erreur('Statut des frais illisible : ' + error.message);

  data.forEach(f => {
    const label = document.createElement('label');
    label.style.cssText = 'display:flex;align-items:center;gap:6px;margin-top:6px';
    const box = document.createElement('input');
    box.type = 'checkbox';
    box.checked = f.obligatoire;
    box.style.cssText = 'width:auto;min-height:0;margin:0';
    box.addEventListener('change', () => enregistrer(f.id, box));
    label.append(box, 'Statut : obligatoire');
    cartes.get(f.id).querySelector('.info').append(label);
  });
}

async function enregistrer(id, box) {
  box.disabled = true;
  const { data, error } = await sb.from('frais').update({ obligatoire: box.checked }).eq('id', id).select('id');
  box.disabled = false;
  if (error || !data.length) {
    box.checked = !box.checked;
    return erreur('Statut non enregistré : ' + (error ? error.message : 'accès refusé'));
  }
  erreur('');
}

new MutationObserver(ajouterCases).observe(liste, { childList: true });
ajouterCases();