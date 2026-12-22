/** Rejoue tout le programme avec 4 profils de réponses et relève les charges. */
import { exercice, regle } from '../src/moteur/bibliotheque';
import { type Charge, mesure, normaliser, precedente, suivante } from '../src/moteur/charges';
import { type EtatApp, nouvelleApp } from '../src/moteur/etat';
import { type Materiel, materielParDefaut } from '../src/moteur/materiel';
import { planDeLaSemaine } from '../src/moteur/plan';
import { preparer, terminer } from '../src/moteur/preparation';
import { type Avis, type Reponse, type Ressenti, estTermine, serieCourante, valider } from '../src/moteur/progression';
import { ajouterJours } from '../src/moteur/rythme';
import { semaineReelle } from '../src/moteur/semaine';
/** Petit générateur au hasard reproductible. */
function hasard(graine: number): () => number {
  let x = graine >>> 0 || 1;
  return () => {
    x ^= x << 13;
    x ^= x >>> 17;
    x ^= x << 5;
    return ((x >>> 0) % 10000) / 10000;
  };
}

export interface Profil {
  nom: string;
  /** Réponse à « combien de plus ? ». */
  reponse: (h: () => number) => Reponse;
  ressenti: (h: () => number) => Ressenti;
  avis: (h: () => number) => Avis;
}

export const PROFILS: Profil[] = [
  { nom: 'Tout va bien', reponse: () => '2-4', ressenti: () => 'bien', avis: () => 'bien' },
  { nom: 'Trop facile au début', reponse: () => '5+', ressenti: () => 'facile', avis: () => 'trop facile' },
  {
    nom: 'Réaliste (au hasard)',
    reponse: (h) => (h() < 0.25 ? '5+' : h() < 0.8 ? '2-4' : '0-1'),
    ressenti: (h) => (h() < 0.2 ? 'facile' : h() < 0.85 ? 'bien' : 'dur'),
    avis: (h) => (h() < 0.3 ? null : h() < 0.45 ? 'trop facile' : h() < 0.9 ? 'bien' : 'trop dur'),
  },
  {
    nom: 'Souvent dur',
    reponse: (h) => (h() < 0.5 ? '0-1' : '2-4'),
    ressenti: (h) => (h() < 0.45 ? 'dur' : 'bien'),
    avis: (h) => (h() < 0.4 ? 'trop dur' : 'bien'),
  },
];

/** Une séance d'un exercice, vue du journal. */
export interface Passage {
  date: string;
  semaine: number;
  test: boolean;
  allegee: boolean;
  /** Version lestée (step-up, bulgare au cycle 2) : un autre exercice du plan, pas une hausse. */
  leste: boolean;
  ressenti: Ressenti | null;
  /** Charges et répétitions de chaque série faite. */
  series: { charge: Charge; cible: number }[];
}

export interface Parcours {
  app: EtatApp;
  /** Passages de chaque exercice, dans l'ordre. */
  passages: Map<string, Passage[]>;
}

/** Le programme entier (25 semaines faites, séances du plan aux jours prévus), avec un profil de réponses. */
export function parcourir(profil: Profil, graine: number, materiel: Materiel = materielParDefaut(), depart = '2027-01-04'): Parcours {
  const h = hasard(graine);
  let app = nouvelleApp(depart, materiel);
  const passages = new Map<string, Passage[]>();
  for (let d = depart; ; d = ajouterJours(d, 1)) {
    const sr = semaineReelle(app, d);
    if (sr.statut === 'fin') break;
    for (const p of planDeLaSemaine(app, d)) {
      if (p.date !== d || p.statut !== 'aujourdhui' || p.seance.facultative) continue;
      const prep = preparer(app, p.seance, sr.semaineProgramme, d);
      const deroulements = prep.exos.map((x) => {
        let dr = x.deroulement;
        const r = regle(x.item.exo, sr.semaineProgramme);
        while (!estTermine(dr)) dr = valider(dr, r, app.materiel, serieCourante(dr)?.question ? profil.reponse(h) : null);
        return dr;
      });
      const ressenti = profil.ressenti(h);
      app = terminer(app, prep, { deroulements, ressenti, avis: prep.exos.map(() => profil.avis(h)) }, d);
      const j = app.journal[app.journal.length - 1];
      prep.exos.forEach((x, k) => {
        const id = x.item.exo;
        const dr = deroulements[k];
        if (!j || !dr) return;
        const ex = j.exos[k];
        const l = passages.get(id) ?? [];
        l.push({
          date: d,
          semaine: sr.semaineProgramme,
          test: dr.calibrage,
          allegee: prep.seance.allegee,
          leste: x.item.leste,
          ressenti,
          series: ex?.series ?? [],
        });
        passages.set(id, l);
      });
    }
  }
  return { app, passages };
}

/** La charge la plus lourde de la séance. */
export function plusLourde(p: Passage, m: Materiel): Charge | null {
  let c: Charge | null = null;
  for (const s of p.series) if (c === null || mesure(s.charge, m) > mesure(c, m)) c = s.charge;
  return c;
}

export interface Probleme {
  exo: string;
  date: string;
  quoi: string;
}

/**
 * Règles vérifiées sur chaque exercice :
 * 1. toute charge proposée existe dans le matériel ;
 * 2. d'une séance à l'autre, la charge la plus lourde monte d'un pas au plus ;
 * 3. une seule hausse par exercice et par semaine du programme ;
 * 4. jamais de hausse juste après une séance au ressenti « dur » (les séances allégées ne changent pas la progression) ;
 * 5. un gros pas (plus de 25 %) : une seule série à la nouvelle charge la première fois (montée série par série) ;
 * 6. une baisse : un pas au plus sous la charge la plus lourde de la séance d'avant (ou −20 % au plus après un −10 %
 *    arrondi au pas juste en dessous).
 */
export function verifier(pc: Parcours, m: Materiel): Probleme[] {
  const pbs: Probleme[] = [];
  for (const [id, l] of pc.passages) {
    const eq = regle(id, 1).equipement;
    const hausses = new Map<number, number>();
    let avant: Passage | null = null;
    for (const p of l) {
      for (const s of p.series) {
        const n = normaliser(s.charge, eq, m);
        if (n.recalibrer || mesure(n.charge, m) !== mesure(s.charge, m))
          pbs.push({ exo: id, date: p.date, quoi: `charge qui n'existe pas : ${JSON.stringify(s.charge)}` });
      }
      const c = plusLourde(p, m);
      if (avant && c && !p.test && !avant.test && !p.allegee && !avant.allegee && p.leste === avant.leste) {
        const ca = plusLourde(avant, m);
        if (ca && mesure(c, m) < mesure(ca, m)) {
          // 6. une baisse (trop dur deux fois, plateau, 0 ou 1) : un pas au plus sous la charge la plus lourde
          const pas = precedente(ca, eq, m);
          // (une baisse de −10 %, semaine 13 ou plateau, est arrondie au pas juste en dessous : jamais plus de −20 %)
          if ((!pas || mesure(c, m) < mesure(pas, m)) && mesure(c, m) < mesure(ca, m) * 0.8)
            pbs.push({ exo: id, date: p.date, quoi: `baisse de plus d'un pas (${mesure(ca, m)} → ${mesure(c, m)})` });
        }
        if (ca && mesure(c, m) > mesure(ca, m)) {
          const pas = suivante(ca, eq, m);
          if (!pas || mesure(c, m) > mesure(pas, m))
            pbs.push({ exo: id, date: p.date, quoi: `saut de plus d'un pas (${mesure(ca, m)} → ${mesure(c, m)})` });
          if (avant.ressenti === 'dur') pbs.push({ exo: id, date: p.date, quoi: 'hausse juste après une séance « dur »' });
          hausses.set(p.semaine, (hausses.get(p.semaine) ?? 0) + 1);
          if ((hausses.get(p.semaine) ?? 0) > 1) pbs.push({ exo: id, date: p.date, quoi: `deux hausses la même semaine (S${p.semaine})` });
          // Poids du corps → premier lest : compte comme un petit pas (onglet Semaine type).
          const premierLest = ca.type === 'corps' && ca.lest === null;
          const gros = !premierLest && mesure(c, m) > mesure(ca, m) * 1.25 + 1;
          const aLaNouvelle = p.series.filter((s) => mesure(s.charge, m) === mesure(c, m)).length;
          if (gros && aLaNouvelle > 1 && exercice(id).unite === 'reps' && eq.type !== 'elastique') {
            pbs.push({
              exo: id,
              date: p.date,
              quoi: `gros pas (${mesure(ca, m)} → ${mesure(c, m)} g) avec ${aLaNouvelle} séries d'un coup`,
            });
          }
        }
      }
      if (!p.allegee) avant = p;
    }
  }
  return pbs;
}
