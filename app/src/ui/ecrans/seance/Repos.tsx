/** Le repos entre deux séries, avec son chrono. */
import type { Charge } from '../../../moteur/charges';
import { etapeSuivante, type Etape, type Film } from '../../../moteur/film';
import { serieCourante } from '../../../moteur/progression';
import { texteCharge } from '../../../moteur/textesCharges';
import { EcranRepos } from '../../chrono';
import { useCtx } from '../../contexte';
import { texteCible } from '../../textes';
import { nomExo, texteSerie, type PropsEtape } from './morceaux';

/** Ce qui vient ensuite (écran de repos). */
function ensuite(f: Film, e: Etape, charge: (c: Charge) => string): { titre: string; detail: string } {
  if (e.t === 'serie' || e.t === 'approche' || e.t === 'finisher') {
    const x = f.preparee.exos[e.exo];
    const d = f.deroulements[e.exo];
    if (!x || !d) return { titre: '', detail: '' };
    if (e.t === 'finisher') return { titre: 'Dernier effort !', detail: '≈ 7 min' };
    if (e.t === 'approche') return { titre: `${nomExo(x)} · approche`, detail: `6 reps · ${charge(x.approche[e.i] as Charge)}` };
    const s = serieCourante(d);
    return {
      titre: `${nomExo(x)} · série ${texteSerie(f, e.exo).toLowerCase()}`,
      detail: s ? `${texteCible(x.item.exo, s.cible)} · ${charge(s.charge)}` : '',
    };
  }
  if (e.t === 'essai-traction') return { titre: 'Essai bonus', detail: '1 traction sans aide' };
  return { titre: 'Fin de la séance', detail: 'Bravo, tu y es presque !' };
}

/** Repos entre deux séries, avec ce qui vient ensuite. */
export function Repos({ film, aller }: PropsEtape) {
  const { app } = useCtx();
  const charge = (c: Charge) => texteCharge(c, app.materiel);
  const e = film.etape;
  if (e.t !== 'repos') return null;
  return (
    <EcranRepos
      key={JSON.stringify(e.apres) + film.deroulements.map((d) => d.reponses.length).join()}
      duree={e.duree}
      ensuite={ensuite(film, e.apres, charge)}
      onFin={() => aller(etapeSuivante(film))}
      repere={{ fin: e.fin, reste: e.reste }}
      onRepere={(r) => aller({ ...film, etape: { ...e, fin: r.fin, reste: r.reste } })}
    />
  );
}
