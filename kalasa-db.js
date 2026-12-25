import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';

export const SUPABASE_URL = 'https://jcbxzkdintbfzncyxljy.supabase.co';
export const SUPABASE_KEY = 'sb_publishable_n_WNZW31QaI9U1ZA4hI9SA_CjMzHkL-';

/* ═════════ HORS CONNEXION ═════════ */

// Tables dont les enregistrements peuvent attendre le retour du réseau
const TABLES_HORS_LIGNE = ['presences', 'notes', 'horaires',
  'inscriptions', 'parents', 'parent_eleves', 'personnel'];
// Tables où l'identifiant est créé sur le téléphone, pour lier les fiches sans réseau
const AVEC_ID = ['inscriptions', 'parents', 'personnel', 'horaires'];
// Fonctions SQL en lecture seule : leur réponse peut être gardée en mémoire
const RPC_LECTURE = ['kalasa_ouvrir_session', 'kalasa_enseignants', 'kalasa_mes_classes',
  'kalasa_peut_appel', 'kalasa_mon_inscription', 'kalasa_mon_emploi', 'kalasa_mon_rang'];
const CLE_UID = 'kalasa_uid';

let base;
function ouvrirBase() {
  base ||= new Promise((ok, ko) => {
    const r = indexedDB.open('kalasa-hors-ligne', 1);
    r.onupgradeneeded = () => {
      r.result.createObjectStore('lectures');
      r.result.createObjectStore('file', { keyPath: 'n', autoIncrement: true });
    };
    r.onsuccess = () => ok(r.result);
    r.onerror = () => ko(r.error);
  });
  return base;
}

async function idb(magasin, mode, action) {
  const db = await ouvrirBase();
  return new Promise((ok, ko) => {
    const t = db.transaction(magasin, mode);
    const r = action(t.objectStore(magasin));
    t.oncomplete = () => ok(r.result);
    t.onerror = t.onabort = () => ko(t.error);
  });
}

// Identifiant de l'utilisateur : chacun ne voit que ses propres données
function utilisateur(entetes) {
  try {
    const jeton = entetes.get('Authorization').split(' ')[1].split('.')[1];
    const { sub } = JSON.parse(atob(jeton.replace(/-/g, '+').replace(/_/g, '/')));
    if (sub) { localStorage.setItem(CLE_UID, sub); return sub; }
  } catch {}
  return localStorage.getItem(CLE_UID) || 'anonyme';
}

async function lire(url, init, entetes) {
  const cle = [utilisateur(entetes), init.method || 'GET', url, init.body || '',
    entetes.get('Accept') || '', entetes.get('Range') || ''].join('|');
  try {
    const rep = await fetch(url, init);
    if (rep.ok) {
      const copie = {
        corps: await rep.clone().text(),
        statut: rep.status,
        entetes: [...rep.headers]
      };
      idb('lectures', 'readwrite', s => s.put(copie, cle)).catch(() => {});
    }
    return rep;
  } catch (e) {
    if (e.name === 'AbortError') throw e;
    const c = await idb('lectures', 'readonly', s => s.get(cle)).catch(() => null);
    if (!c) throw e;
    return new Response(c.corps || null, { status: c.statut, headers: c.entetes });
  }
}

const enAttente = () => idb('file', 'readonly', s => s.getAll()).catch(() => []);

async function mettreEnFile(url, init, entetes) {
  const garde = [...entetes].filter(([k]) => !['authorization', 'apikey'].includes(k.toLowerCase()));
  await idb('file', 'readwrite', s => s.add({
    uid: utilisateur(entetes), url, method: init.method, body: init.body || null,
    entetes: garde, date: Date.now()
  }));
  afficherEtat();

  // Réponse provisoire pour que la page continue normalement
  const retour = (entetes.get('Prefer') || '').includes('return=representation');
  if (!retour) return new Response(null, { status: init.method === 'POST' ? 201 : 204 });
  let lignes = [];
  try { lignes = [].concat(JSON.parse(init.body)); } catch {}
  const unique = (entetes.get('Accept') || '').includes('pgrst.object');
  return new Response(JSON.stringify(unique ? lignes[0] || {} : lignes), {
    status: init.method === 'POST' ? 201 : 200,
    headers: { 'Content-Type': 'application/json' }
  });
}

function ajouterId(url, init) {
  const u = new URL(url);
  const table = u.pathname.split('/rest/v1/')[1];
  if (init.method !== 'POST' || !AVEC_ID.includes(table)
      || u.searchParams.has('on_conflict') || !init.body) return [url, init];
  const completer = ligne => ({ id: crypto.randomUUID(), ...ligne });
  const corps = [].concat(JSON.parse(init.body)).map(completer);
  const colonnes = u.searchParams.get('columns');
  if (colonnes && !colonnes.split(',').includes('"id"')) {
    u.searchParams.set('columns', colonnes + ',"id"');
  }
  const body = JSON.stringify(init.body.trim().startsWith('[') ? corps : corps[0]);
  return [u.href, { ...init, body }];
}

async function ecrire(url, init, entetes) {
  [url, init] = ajouterId(url, init);
  // D'abord les anciens enregistrements, pour garder le bon ordre
  if (navigator.onLine) await synchroniser();
  const reste = (await enAttente()).some(x => !x.erreur);
  if (!reste) {
    try { return await fetch(url, init); }
    catch (e) { if (e.name === 'AbortError') throw e; }
  }
  return mettreEnFile(url, init, entetes);
}

function fetchKalasa(entree, init = {}) {
  const url = String(entree?.url ?? entree);
  const chemin = url.split('/rest/v1/')[1];
  if (!chemin) return fetch(entree, init); // connexion, fonctions Edge, fichiers

  const methode = (init.method || 'GET').toUpperCase();
  const options = { ...init, method: methode };
  const entetes = new Headers(init.headers);
  const [ressource, nomRpc] = chemin.split('?')[0].split('/');

  if (methode === 'GET' || methode === 'HEAD') return lire(url, options, entetes);
  if (ressource === 'rpc') {
    return RPC_LECTURE.includes(nomRpc) ? lire(url, options, entetes) : fetch(url, options);
  }
  if (TABLES_HORS_LIGNE.includes(ressource)) return ecrire(url, options, entetes);
  return fetch(url, options);
}

export const sb = createClient(SUPABASE_URL, SUPABASE_KEY, {
  auth: { persistSession: true, autoRefreshToken: true },
  global: { fetch: fetchKalasa }
});

/* ═════════ SYNCHRONISATION ═════════ */

let envoiEnCours = null;
export function synchroniser() {
  envoiEnCours ||= (navigator.locks
    ? navigator.locks.request('kalasa-sync', envoyer)
    : envoyer()
  ).catch(() => {}).finally(() => { envoiEnCours = null; afficherEtat(); });
  return envoiEnCours;
}

async function envoyer() {
  const file = (await enAttente()).filter(x => !x.erreur);
  if (!file.length) return;
  const { data: { session } } = await sb.auth.getSession();
  if (!session) return;

  let envoyes = 0;
  for (const x of file) {
    if (x.uid !== session.user.id) continue; // attend le retour de son auteur
    const entetes = new Headers(x.entetes);
    entetes.set('apikey', SUPABASE_KEY);
    entetes.set('Authorization', 'Bearer ' + session.access_token);
    let rep;
    try { rep = await fetch(x.url, { method: x.method, headers: entetes, body: x.body }); }
    catch { break; } // réseau encore coupé
    if (rep.ok) {
      await idb('file', 'readwrite', s => s.delete(x.n));
      envoyes++;
    } else if ([401, 408, 429].includes(rep.status) || rep.status >= 500) {
      break; // on réessaiera
    } else {
      // Refusé par la base : on le garde avec le motif, rien n'est perdu
      const motif = await rep.json().then(j => j.message).catch(() => 'Erreur ' + rep.status);
      await idb('file', 'readwrite', s => s.put({ ...x, erreur: motif }));
    }
  }
  if (envoyes) window.dispatchEvent(new CustomEvent('kalasa-synchronise', { detail: envoyes }));
}

/* ═════════ BANDEAU D'ÉTAT ═════════ */

async function afficherEtat() {
  if (!document.body) return;
  const file = await enAttente();
  const refus = file.filter(x => x.erreur);
  const attente = file.length - refus.length;
  let bandeau = document.getElementById('kalasa-etat');

  if (navigator.onLine && !file.length) { bandeau?.remove(); return; }
  if (!bandeau) {
    bandeau = document.createElement('button');
    bandeau.id = 'kalasa-etat';
    bandeau.type = 'button';
    bandeau.style.cssText = 'position:fixed;left:12px;right:12px;bottom:12px;z-index:9999;'
      + 'padding:10px;border:0;border-radius:10px;background:#1f2937;color:#fff;font-size:14px';
    document.body.appendChild(bandeau);
  }
  bandeau.textContent = [
    navigator.onLine ? '' : 'Hors connexion',
    attente ? attente + ' en attente d’envoi' : '',
    refus.length ? refus.length + ' refusé(s) : toucher pour voir' : ''
  ].filter(Boolean).join(' · ');
  bandeau.onclick = () => refus.length
    ? alert(refus.map(x => new Date(x.date).toLocaleString('fr-FR') + ' : ' + x.erreur).join('\n'))
    : synchroniser();
}

window.addEventListener('online', synchroniser);
window.addEventListener('offline', afficherEtat);
document.addEventListener('visibilitychange', () => { if (!document.hidden) synchroniser(); });
setInterval(() => { if (navigator.onLine) synchroniser(); }, 30000);
setTimeout(() => { afficherEtat(); if (navigator.onLine) synchroniser(); }, 500);

/* ═════════ SESSION ═════════ */

export const ACCUEIL = {
  admin: 'index.html',
  directeur: 'index.html',
  secretaire: 'index.html',
  enseignant: 'index.html',
  caissier: 'index.html',
  eleve: 'espace-eleve.html',
  surveillant: 'presence.html',
  parent: 'espace-parent.html'
};

const CLE = 'kalasa_session';

export async function emailPour(identifiant) {
  const { data, error } = await sb.rpc('email_pour_identifiant', { p_identifiant: identifiant });
  if (error) throw error;
  return data;
}

export async function ouvrirSession() {
  const { data, error } = await sb.rpc('kalasa_ouvrir_session');
  if (error) throw error;
  return data;
}

export function garder(c) {
  localStorage.setItem(CLE, JSON.stringify(c));
}

export function contexte() {
  try { return JSON.parse(localStorage.getItem(CLE)); }
  catch { return null; }
}

export async function deconnexion() {
  if (!navigator.onLine && !confirm('Hors connexion : après déconnexion, vous ne pourrez pas vous reconnecter sans réseau. Continuer ?')) return;
  localStorage.removeItem(CLE);
  try { await sb.auth.signOut(); } catch (e) {}
  localStorage.removeItem(CLE_UID);
  location.replace('login.html');
}

function versLogin() {
  const page = location.pathname.split('/').pop() || 'index.html';
  location.replace('login.html?retour=' + encodeURIComponent(page));
  return new Promise(() => {});
}

function autoriser(role, rolesAutorises) {
  if (Array.isArray(rolesAutorises) && rolesAutorises.length && !rolesAutorises.includes(role)) {
    location.replace(ACCUEIL[role] || 'index.html');
    return false;
  }
  return true;
}

export async function exigerSession(rolesAutorises) {
  const c = contexte();
  if (!c || !c.exp || c.exp < Date.now()) {
    localStorage.removeItem(CLE);
    return versLogin();
  }

  // Sans réseau : on se fie à la session gardée sur l'appareil
  if (!navigator.onLine) {
    return autoriser(c.role, rolesAutorises) ? c : new Promise(() => {});
  }

  const { data: { session } } = await sb.auth.getSession();
  if (!session) {
    localStorage.removeItem(CLE);
    return versLogin();
  }

  let p;
  try { p = await ouvrirSession(); } catch (e) { return versLogin(); }
  if (!p || !p.actif) { await deconnexion(); return new Promise(() => {}); }
  if (!autoriser(p.role, rolesAutorises)) return new Promise(() => {});

  const etabs = p.etablissements || [];
  let etabId = c.etabId;
  if (!etabs.some(e => e.id === etabId)) etabId = etabs[0] ? etabs[0].id : null;

  const ctx = { ...c, ...p, etabId };
  garder(ctx);
  return ctx;
}

/* ═════════ SERVICE WORKER ═════════ */

navigator.serviceWorker?.register('sw.js');