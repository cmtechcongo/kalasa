// Maxima généraux (sans points) et totaux (points)
    const semMax = `<td>${gen.p}</td>${E}${E}<td>${gen.ex}</td>${E}<td>${gen.tot}</td>${E}`;
    tbody += `<tr class="st"><td class="br">MAXIMA GENERAUX</td>${semMax}${semMax}<td>${gen.tot * 2}</td>${E}${E}${E}</tr>`;
    const bas = (label, tv, tg) => {
      const t = i => `<td>${tv ? tv[i] : ''}</td>`;
      const sem = i => `${H}${E}${E}${H}${E}${H}${t(i)}`;
      return `<tr class="ht"><td class="br">${label}</td>${sem(0)}${sem(1)}${H}<td>${tg || ''}</td>${E}${E}</tr>`;
    };
    const pts = (a) => a === null ? '' : f(a);
    const pct = (a, b) => (a !== null && b) ? n2(a / b * 100) + '%' : '';
    // TOTAUX : points obtenus (colonnes MAX hachurées)
    tbody += `<tr class="st"><td class="br">TOTAUX</td>${[0, 1].map(t => `${H}<td>${pts(tot.P[2 * t])}</td><td>${pts(tot.P[2 * t + 1])}</td>${H}<td>${pts(tot.EX[t])}</td>${H}<td>${pts(tot.T[t])}</td>`).join('')}${H}<td>${pts(tot.TG)}</td>${E}${E}</tr>`;
    tbody += bas('POURCENTAGE', [0, 1].map(i => pct(tot.T[i], mxT[i])), pct(tot.TG, mxTG));
    tbody += bas('PLACE / NBRE D’ELEVES', null, rang ? esc(rang) + '/' + esc(nEleves) : '/');
    tbody += bas('APPLICATION');
    tbody += bas('CONDUITE');
    tbody += bas('SIGNATURE');

    const idCases = Array.from({ length: 20 }, () => '<i></i>').join('');
    const codeCases = Array.from({ length: 9 }, () => '<i></i>').join('');
    const permCases = Array.from({ length: 13 }, () => '<i></i>').join('');

    const w = [30, 28, 28, 30, 32, 32, 34];
    const sem = w.map(x => `<col style="width:${x}px">`).join('');
    const colgroup = `<colgroup><col style="width:170px">${sem}${sem}<col style="width:34px"><col style="width:36px"><col style="width:36px"><col style="width:48px"></colgroup>`;
    const subH = (a, b) => `<th>MAX</th><th>${a}</th><th>${b}</th><th>MAX<br>EX.</th><th>EXAM.</th><th>MAX<br>TOT.</th><th>TOTAL</th>`;
    const thead = `<thead>
<tr><th class="br" rowspan="2">BRANCHES</th><th colspan="7">PREMIER SEMESTRE</th><th colspan="7">SECOND SEMESTRE</th><th colspan="2">TOTAL GENERAL</th><th colspan="2">EXAMEN DE REPECHAGE</th></tr>
<tr>${subH('1<sup>ère</sup>P.', '2<sup>e</sup>P.')}${subH('3<sup>e</sup>P.', '4<sup>e</sup>P.')}<th>MAX</th><th>PTS</th><th>%</th><th>SIGN.<br>PROF.</th></tr>
</thead>`;

    return `
<div class="bulletin elem" id="bulletin-${esc(M.ref.replace(/[^0-9A-Za-z]+/g, '-'))}">
  <img class="wm" src="filigrane.jpg" alt="">
  <div class="hd">
    <img class="flag" src="drapeau.png" alt="Drapeau RDC">
    <div class="t">REPUBLIQUE DEMOCRATIQUE DU CONGO<br>MINISTERE DE L’EDUCATION NATIONALE<br>ET NOUVELLE CITOYENNETE</div>
    <img class="logo" src="logo.png" alt="Logo Ministère">
  </div>
  <div class="idr"><span class="lbl">N° ID.</span><span class="bx id">${idCases}</span></div>
  <div class="info">
    <div>
      <div class="f">PROVINCE EDUCATIONNELLE :<span class="l">${esc(etab.province || '')}</span></div>
      <div class="f">VILLE :<span class="l">${esc(etab.ville || '')}</span></div>
      <div class="f">COMMUNE / TER. (1) :<span class="l">${esc(etab.commune || '')}</span></div>
      <div class="f">ECOLE :<span class="l">${esc(etab.nom || '')}</span></div>
      <div class="f bxrow">CODE : <span class="bx code">${codeCases}</span></div>
    </div>
    <div>
      <div class="f">ELEVE :<span class="l">${esc([eleve.nom, eleve.postnom, eleve.prenom].filter(Boolean).join(' '))}</span> SEXE :<span class="l" style="max-width:60px">${eleve.sexe === 'M' ? 'M' : eleve.sexe === 'F' ? 'F' : ''}</span></div>
      <div class="f">NE(E) A :<span class="l">${esc(eleve.lieuNaiss || '')}</span> LE<span class="l" style="max-width:90px">${esc(eleve.naiss || '')}</span></div>
      <div class="f">CLASSE :<span class="l">${esc(classe.nom || '')}</span></div>
      <div class="f bxrow">N° PERM. : <span class="bx perm">${permCases}</span></div>
    </div>
  </div>
  <div class="title"><span>${M.titre}</span><span class="annee">ANNEE SCOLAIRE <span class="a">${esc(annee)}</span></span></div>
  <table>
    ${colgroup}
    ${thead}
    <tbody>${tbody}</tbody>
  </table>
  <div class="ft" style="display:block">
    <div>- L’élève ne pourra passer dans la classe supérieure s’il n’a subi avec succès un examen de repêchage en <span class="dl" style="width:300px"></span> (1)</div>
    <div style="display:flex;justify-content:space-between;margin-top:3px"><div>- L’élève passe dans la classe supérieure (1)<br>- L’élève double la classe (1)</div><div style="align-self:flex-end">Fait à <span class="dl" style="width:150px"></span> le <span class="dl" style="width:40px"></span> / <span class="dl" style="width:40px"></span> / 20<span class="dl" style="width:30px"></span></div></div>
  </div>
  <div class="sg"><div>Signature de l’élève</div><div>Sceau de l’Ecole</div><div>Chef d’Etablissement<br>Noms &amp; Signature</div></div>
  <div class="note"><div>(1) Biffer la mention inutile.<br>Note importante : Le bulletin est sans valeur s’il est raturé ou surchargé.<br><i>Interdiction formelle de reproduire ce bulletin sous peine des sanctions prévues par la loi.</i></div><em>${esc(M.ref)}</em></div>
</div>`;
  }

  /* ---------- Rendu HTML ---------- */
  function render(data) {
    const {
      eleve = {}, classe = {}, etab = {}, annee = '',
      notes = {}, matieres = [], rang = '', nEleves = ''
    } = data;

    // Modèle choisi pour la classe (IGE-010 par défaut pour les anciennes classes)
    const M = MODELES[classe.modeleBulletin] || MODELES[MODELE_DEFAUT];
    if (M.type === 'elementaire') return renderElementaire(data, M);
    if (M.type === 'domaines') return renderDomaines(data, M);
    const exEtat = !!M.examenEtat;

    // Construire la structure des groupes avec matières réelles
    const groupes = M.groupes.map(g => ({
      max: g.max,
      noEx: !!g.noEx,
      lignes: g.matieres.map(mm => {
        const mk = matieres.find(m => mm.re.test(m.nom));
        return { modele: mm.nom, sup: !!mm.sup, matK: mk || null, groupeRef: g };
      })
    }));

    // Matières non reconnues -> groupe « Autres »
    const autres = matieres.filter(m => !mapMatiere(m.nom, M.groupes));
    if (autres.length) {
      const gA = { max: { p: 20, ex: 40 } };
      groupes.push({
        max: gA.max,
        noEx: false,
        lignes: autres.map(m => ({ modele: m.nom, sup: false, matK: m, groupeRef: gA }))
      });
    }

    // Valeurs d'une ligne matière
    const ligneVals = (l) => {
      const empty = { p1: '', p2: '', ex1: '', tot1: '', p3: '', p4: '', ex2: '', tot2: '', tg: '' };
      if (!l.matK) return empty;
      const g = l.groupeRef;
      const raw = (p) => (notes[l.matK.id + '_' + p] || {})[eleve.id];
      const conv = (p, type) => {
        if (type === 'ex' && g.noEx) return null; // groupe sans examen (Pratique d'Enseignement)
        const v = raw(p);
        if (v === undefined || v === null || v === '') return null;
        const maxK = +l.matK.max || 20;
        const maxG = type === 'ex' ? g.max.ex : g.max.p;
        return (+v / maxK) * maxG;
      };
      const p1 = conv('P1', 'p'), p2 = conv('P2', 'p'), ex1 = conv('EX1', 'ex');
      const p3 = conv('P3', 'p'), p4 = conv('P4', 'p'), ex2 = conv('EX2', 'ex');
      const tot1 = (p1 !== null || p2 !== null || ex1 !== null) ? (p1 || 0) + (p2 || 0) + (ex1 || 0) : null;
      const tot2 = (p3 !== null || p4 !== null || ex2 !== null) ? (p3 || 0) + (p4 || 0) + (ex2 || 0) : null;
      const tg = (tot1 !== null || tot2 !== null) ? (tot1 || 0) + (tot2 || 0) : null;
      return {
        p1: p1 !== null ? n(p1) : '', p2: p2 !== null ? n(p2) : '', ex1: ex1 !== null ? n(ex1) : '',
        tot1: tot1 !== null ? n(tot1) : '',
        p3: p3 !== null ? n(p3) : '', p4: p4 !== null ? n(p4) : '', ex2: ex2 !== null ? n(ex2) : '',
        tot2: tot2 !== null ? n(tot2) : '', tg: tg !== null ? n(tg) : ''
      };
    };

    // Totaux généraux
    let sumTG = 0, sumMaxTG = 0;
    groupes.forEach(g => g.lignes.forEach(l => {
      if (!l.matK) return;
      const v = ligneVals(l);
      if (v.tg !== '') { sumTG += +v.tg; sumMaxTG += (g.max.p * 2 + g.max.ex) * 2; }
    }));
    const pourcentage = sumMaxTG ? (sumTG / sumMaxTG * 100) : null;

    // Cases à cocher
    const idCases = Array.from({ length: 20 }, () => '<i></i>').join('');
    const codeCases = Array.from({ length: 9 }, () => '<i></i>').join('');
    const permCases = Array.from({ length: 13 }, () => '<i></i>').join('');

    const blkBas = M.blkBas ? '<td class="blk"></td>' : '<td></td>';

    /* --- Variante « Examen d'Etat » (4ème) : colonnes de droite ---
       Les 3 colonnes de droite sont fusionnées à partir de la 3ème ligne du tableau. */
    const nbLignes = groupes.reduce((s, g) => s + 1 + g.lignes.length, 0) + 7; // + MG, TOTAUX, %, PLACE, APPL., COND., SIGN.
    const cellExEtat = `<td class="ex" colspan="3" rowspan="${nbLignes - 2}">
      <div><b>Pour contrôle</b><br>Le ….. /….. /……</div>
      <div>Nom et signature du Chef de Centre</div>
      <div class="dl"></div><div class="dl"></div>
      <div>Code du Centre</div>
      <div><span class="bx cc"><i></i><i></i><i></i><i></i></span></div>
      <div style="margin-top:8px"><b>RESULTAT FINAL</b></div>
      <div>Diplôme (1)<br>avec………..%</div>
      <div>A échoué (1)</div>
      <div style="margin-top:8px"><b>Pour témoignage</b><br>Le..…/……/…….</div>
      <div class="c">Le Chef<br>d’Etablissement</div>
      <div class="c" style="margin-top:6px">Sceau de l’Ecole</div>
    </td>`;

    let ri = 0; // numéro de ligne du tableau
    // Cellules situées à droite de la colonne noire (après T.G.)
    const fin = (stdTail) => {
      if (!exEtat) return stdTail;
      const i = ri++;
      if (i === 0) return '<td class="lab">M.EC</td><td></td><td></td>';
      if (i === 1) return '<td class="lab">%</td><td colspan="2"></td>';
      if (i === 2) return cellExEtat;
      return '';
    };

    let tbody = '';
    groupes.forEach(g => {
      const maxP = g.max.p, maxEx = g.max.ex;
      const tot1 = maxP * 2 + maxEx;
      const tg = tot1 * 2;
      const cellEx = g.noEx ? '<td class="hat"></td>' : `<td>${maxEx}</td>`;
      tbody += `<tr class="mx"><td class="br">MAXIMA</td>
        <td>${maxP}</td><td>${maxP}</td>${cellEx}<td>${tot1}</td>
        <td>${maxP}</td><td>${maxP}</td>${cellEx}<td>${tot1}</td>
        <td>${tg}</td><td class="blk"></td>${fin('<td class="blk" colspan="2"></td>')}</tr>`;
      g.lignes.forEach(l => {
        const v = ligneVals(l);
        tbody += `<tr><td class="br">${esc(l.modele)}${l.sup ? ' <sup>(1)</sup>' : ''}</td>
          <td>${v.p1}</td><td>${v.p2}</td><td>${v.ex1}</td><td>${v.tot1}</td>
          <td>${v.p3}</td><td>${v.p4}</td><td>${v.ex2}</td><td>${v.tot2}</td>
          <td>${v.tg}</td><td class="blk"></td>${fin('<td></td><td></td>')}</tr>`;
      });
    });

    // Maxima généraux : calcul par branche, ou valeurs imprimées (M.maxGeneraux) si fournies
    let sP = 0, sEx = 0;
    M.groupes.forEach(g => { sP += g.max.p * g.matieres.length; sEx += g.max.ex * g.matieres.length; });
    if (M.maxGeneraux) { sP = M.maxGeneraux.p; sEx = M.maxGeneraux.ex; }
    const sTot = sP * 2 + sEx, maxGen = sTot * 2;
    const mg = M.maxGenDetail
      ? `<td>${sP}</td><td>${sP}</td><td>${sEx}</td><td>${sTot}</td><td>${sP}</td><td>${sP}</td><td>${sEx}</td><td>${sTot}</td>`
      : '<td></td><td></td><td></td><td></td><td></td><td></td><td></td><td></td>';
    tbody += `<tr class="mx"><td class="br">MAXIMA GENERAUX</td>
      ${mg}
      <td>${maxGen}</td><td class="blk"></td>${exEtat ? '' : '<td class="blk" colspan="2"></td>'}</tr>`;

    const boxTotaux = exEtat ? '' : `
      <td class="box" colspan="2" rowspan="6">
        <div>- PASSE <sup>(1)</sup></div>
        <div>- DOUBLE <sup>(1)</sup></div>
        <div class="sm">LE … …/ …… / 20……</div>
        <div class="sm">Le Chef d’Etablissement</div>
        <div class="sm c">Sceau de l’école</div>
      </td>`;
    tbody += `<tr class="mx"><td class="br">TOTAUX</td>
      <td></td><td></td><td></td><td></td><td></td><td></td><td></td><td></td>
      <td>${n2(sumTG)}</td><td class="blk"></td>${boxTotaux}</tr>`;
    tbody += `<tr class="mx"><td class="br">POURCENTAGE</td>
      <td></td><td></td><td></td><td></td><td></td><td></td><td></td><td></td>
      <td>${pourcentage !== null ? n2(pourcentage) + '%' : ''}</td><td class="blk"></td></tr>`;
    tbody += `<tr class="mx"><td class="br">${M.placeLabel || 'PLACE/NBRE D’ELEVES'}</td>
      <td class="sl">/</td><td class="sl">/</td><td class="sl">/</td><td class="sl">/</td>
      <td class="sl">/</td><td class="sl">/</td><td class="sl">/</td><td class="sl">/</td>
      <td class="sl">${rang ? rang + '/' + nEleves : '/'}</td><td class="blk"></td></tr>`;
    tbody += `<tr class="mx"><td class="br">APPLICATION</td>
      <td></td><td></td><td class="hat" colspan="2"></td><td></td><td></td>
      <td class="hat" colspan="2"></td><td></td>${blkBas}</tr>`;
    tbody += `<tr class="mx"><td class="br">CONDUITE</td>
      <td></td><td></td><td class="hat" colspan="2"></td><td></td><td></td>
      <td class="hat" colspan="2"></td><td></td>${blkBas}</tr>`;
    tbody += `<tr class="mx"><td class="br">Signature du responsable</td>
      <td></td><td></td><td></td><td></td><td></td><td></td><td></td><td></td>
      <td></td>${blkBas}</tr>`;

    // Province : dans la colonne de gauche, ou sur sa propre ligne (modèle 3ème)
    const champProvince = `<div class="f">${M.province}<span class="l">${esc(etab.province || '')}</span></div>`;
    const ligneProvince = M.provLigne ? `<div class="prov">${champProvince}</div>` : '';
    const provGauche = M.provLigne ? '' : champProvince;

    // Colonnes et en-tête du tableau (standard ou « Examen d'Etat »)
    const colgroup = exEtat
      ? '<colgroup><col style="width:23%"><col style="width:6.5%"><col style="width:6.5%"><col style="width:7%"><col style="width:7%"><col style="width:6.5%"><col style="width:6.5%"><col style="width:7%"><col style="width:7%"><col style="width:7.5%"><col style="width:2.5%"><col style="width:3.5%"><col style="width:5.5%"><col style="width:4%"></colgroup>'
      : '<colgroup><col style="width:23%"><col style="width:6.5%"><col style="width:6.5%"><col style="width:7%"><col style="width:7%"><col style="width:6.5%"><col style="width:6.5%"><col style="width:7%"><col style="width:7%"><col style="width:7.5%"><col style="width:2.5%"><col style="width:5%"><col style="width:8%"></colgroup>';

    const thead = exEtat
      ? `<thead>
<tr><th class="br" rowspan="3">BRANCHES</th><th colspan="4">PREMIER SEMESTRE</th><th colspan="4">SECOND SEMESTRE</th><th rowspan="3">T.G.</th><th class="blk" rowspan="3"></th><th colspan="3">EXAMEN D’ETAT</th></tr>
<tr><th colspan="2" style="font-size:8px">TRAV. JOURNAL.</th><th rowspan="2">EXAM.</th><th rowspan="2">TOT.</th><th colspan="2" style="font-size:8px">TRAV. JOURNAL.</th><th rowspan="2">EXAM.</th><th rowspan="2">TOT.</th><th rowspan="2" style="padding:0"></th><th rowspan="2" style="font-size:7.5px;white-space:normal;padding:0;line-height:1.05">Points<br>Obtenus</th><th rowspan="2" style="font-size:8px;padding:0">MAX.</th></tr>
<tr><th>1<sup>ère</sup>P.</th><th>${M.pLabels[0]}</th><th>${M.pLabels[1]}</th><th>${M.pLabels[2]}</th></tr>
</thead>`
      : `<thead>
<tr><th class="br" rowspan="3">BRANCHES</th><th colspan="4">PREMIER SEMESTRE</th><th colspan="4">SECOND SEMESTRE</th><th rowspan="3">T.G.</th><th class="blk" rowspan="3"></th><th colspan="2" rowspan="2" style="white-space:normal">EXAMEN DE<br>REPECHAGE</th></tr>
<tr><th colspan="2" style="font-size:8px">TRAV. JOURNAL.</th><th rowspan="2">EXAM.</th><th rowspan="2">TOT.</th><th colspan="2" style="font-size:8px">TRAV. JOURNAL.</th><th rowspan="2">EXAM.</th><th rowspan="2">TOT.</th></tr>
<tr><th>1<sup>ère</sup>P.</th><th>${M.pLabels[0]}</th><th>${M.pLabels[1]}</th><th>${M.pLabels[2]}</th><th>%</th><th style="font-size:8.5px">SIGN. PROF.</th></tr>
</thead>`;

    // Pied de page (standard : repêchage ; « Examen d'Etat » : seulement la date)
    const pied = exEtat
      ? `<div class="ft" style="padding:6px 14px 2px">
    <div style="display:flex;justify-content:flex-end"><div style="margin-right:30px">${M.fait}</div></div>
  </div>`
      : `<div class="ft">
    <div>- L’élève ne pourra passer dans la classe supérieure s’il n’a subi avec succès un examen de repêchage en <span class="dots"></span></div>
    <div><span class="full"></span>(1)</div>
    <div style="display:flex;justify-content:space-between"><div>- L’élève passe dans la classe supérieure (1)<br>- L’élève double sa classe (1)</div><div style="align-self:flex-end;margin-right:30px">${M.fait}</div></div>
  </div>`;

    const classeH = M.rowH && M.rowH !== 20 ? ' rh' + M.rowH : '';

    return `
<div class="bulletin${classeH}" id="bulletin-${esc(M.ref.replace(/[^0-9A-Za-z]+/g, '-'))}">
  <img class="wm" src="filigrane.jpg" alt="">
  <div class="hd">
    <img class="flag" src="drapeau.png" alt="Drapeau RDC">
    <div class="t">REPUBLIQUE DEMOCRATIQUE DU CONGO<br>MINISTERE DE L’EDUCATION NATIONALE<br>ET NOUVELLE CITOYENNETE</div>
    <img class="logo" src="logo.png" alt="Logo Ministère">
  </div>
  <div class="idr"><span class="lbl">N° ID.</span><span class="bx id">${idCases}</span></div>
  ${ligneProvince}
  <div class="info">
    <div>
      ${provGauche}
      <div class="f">VILLE :<span class="l">${esc(etab.ville || '')}</span></div>
      <div class="f">COMMUNE / TERR. (1) :<span class="l">${esc(etab.commune || '')}</span></div>
      <div class="f">ECOLE :<span class="l">${esc(etab.nom || '')}</span></div>
      <div class="f bxrow">CODE : <span class="bx code">${codeCases}</span></div>
    </div>
    <div>
      <div class="f">ELEVE :<span class="l">${esc([eleve.nom, eleve.postnom, eleve.prenom].filter(Boolean).join(' '))}</span></div>
      <div class="f">SEXE :<span class="l">${eleve.sexe === 'M' ? 'M' : eleve.sexe === 'F' ? 'F' : ''}</span></div>
      <div class="f">NE(E) A :<span class="l">${esc(eleve.lieuNaiss || '')}</span> LE<span class="l" style="max-width:90px">${esc(eleve.naiss || '')}</span></div>
      <div class="f">CLASSE :<span class="l">${esc(classe.nom || '')}</span></div>
      <div class="f bxrow">N° PERM. : <span class="bx perm">${permCases}</span></div>
    </div>
  </div>
  <div class="title">${M.titre}<br><span class="annee">ANNEE SCOLAIRE <span class="a">${esc(annee)}</span></span></div>
  <table>
    ${colgroup}
    ${thead}
    <tbody>${tbody}</tbody>
  </table>
  ${pied}
  <div class="sg"><div>Signature de l’élève</div><div>Sceau de l’Ecole</div><div>${M.chef}</div></div>
  <div class="note"><div>(1) Biffer la mention inutile.<br>Note importante : Le bulletin est sans valeur s’il est raturé ou surchargé.<br><i>Interdiction formelle de reproduire ce bulletin sous peine des sanctions prévues par la loi.</i></div><em>${esc(M.ref)}</em></div>
</div>`;
  }

  /* ---------- Overlay ---------- */
  function fitOverlay() {
    const ov = document.getElementById('bulletinOverlay');
    if (!ov) return;
    const wrap = ov.querySelector('.bo-wrap');
    const sheet = ov.querySelector('.bo-sheet');
    if (!wrap || !sheet) return;
    const W = 794, H = 1123;
    const k = Math.min(1, (ov.clientWidth - 24) / W);
    sheet.style.transform = 'scale(' + k + ')';
    wrap.style.width = (W * k) + 'px';
    wrap.style.height = (H * k) + 'px';
  }

  function ouvrir(data) {
    // Garde-fou : refuse si la classe n'a pas de modèle de bulletin
    if (!estDisponible(data && data.classe)) { alert(MOTIF_INDISPO); return false; }
    injectCSS();
    let ov = document.getElementById('bulletinOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.id = 'bulletinOverlay';
      ov.className = 'bulletin-overlay';
      document.body.appendChild(ov);
    }
    ov.innerHTML = `
  <div class="bo-bar">
    <button onclick="window.print()">🖨 Imprimer / PDF</button>
    <button class="sec" onclick="document.getElementById('bulletinOverlay').classList.remove('show')">Fermer</button>
  </div>
  <div class="bo-wrap"><div class="bo-sheet">${render(data)}</div></div>`;
    ov.classList.add('show');
    fitOverlay();
    window.scrollTo(0, 0);
    return true;
  }

  window.addEventListener('resize', fitOverlay);

  /* Exposé aux pages (classe.html lit MODELES ; note.html et espace-eleve.html lisent MOTIF) */
  global.BULLETIN = {
    estDisponible, ouvrir, render, mapMatiere,
    MODELES, MODELE_DEFAUT, MOTIF: MOTIF_INDISPO
  };
})(window);
