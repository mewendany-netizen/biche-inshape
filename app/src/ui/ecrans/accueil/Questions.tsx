import { useState } from 'preact/hooks';
import { deciderSeanceManquee, planDeLaSemaine, seanceManquee } from '../../../moteur/plan';
import { accepterSemaineLegere, semaineLegereAProposer } from '../../../moteur/semaine';
import { ecrireMemo, lireMemo } from '../../../stockage/souvenirs';
import { BoutonPrincipal, BoutonSecondaire, Feuille, Surtitre } from '../../composants';
import { useCtx } from '../../contexte';
import { jourNomme, nomDuJour } from '../../dates';

/** Les questions posées à l'ouverture : séance manquée (maquette SeanceManquee), semaine légère. */
export function Questions() {
  const { app, aujourdhui } = useCtx();
  const [refusee, setRefusee] = useState(lireMemo().legereRefusee);
  const manquee = seanceManquee(app, aujourdhui);
  if (manquee) return <SeanceManquee manquee={manquee} />;
  const derniere = app.journal[app.journal.length - 1]?.date ?? null;
  if (!semaineLegereAProposer(app) || refusee === derniere) return null;
  const refuser = () => {
    ecrireMemo({ ...lireMemo(), legereRefusee: derniere });
    setRefusee(derniere);
  };
  return <SemaineLegere refuser={refuser} />;
}

function SeanceManquee({ manquee }: { manquee: NonNullable<ReturnType<typeof seanceManquee>> }) {
  const { app, aujourdhui, maj } = useCtx();
  const prevueLe = planDeLaSemaine(app, aujourdhui).find((p) => p.seance.id === manquee.seance.id)?.date ?? aujourdhui;
  return (
    <Feuille label="Séance manquée">
      <Surtitre>Séance manquée</Surtitre>
      <h2 style="font-size: 26px; line-height: 1.2">
        {manquee.seance.nom} n'a pas été faite {nomDuJour(prevueLe)}.
      </h2>
      {manquee.propose ? (
        <>
          <span style="font-size: 17px; font-weight: 700; color: #4F5659">
            La décaler à {manquee.propose === aujourdhui ? `aujourd'hui, ${jourNomme(aujourdhui)}` : jourNomme(manquee.propose)} ?
          </span>
          <div style="display: flex; gap: 10px; margin-top: 6px; align-items: center">
            <BoutonSecondaire style="flex: 1" onClick={() => maj((a) => deciderSeanceManquee(a, aujourdhui, manquee.seance.id, null))}>
              Non
            </BoutonSecondaire>
            <BoutonPrincipal
              style="flex: 1.4"
              onClick={() => maj((a) => deciderSeanceManquee(a, aujourdhui, manquee.seance.id, manquee.propose))}
            >
              Oui
            </BoutonPrincipal>
          </div>
          <span style="font-size: 13px; font-weight: 700; color: #4F5659">
            Non : la séance est sautée, le reste de la semaine ne bouge pas.
          </span>
        </>
      ) : (
        <>
          <span style="font-size: 17px; font-weight: 700; color: #4F5659">
            Plus de jour libre cette semaine : elle est sautée, le programme continue.
          </span>
          <BoutonPrincipal onClick={() => maj((a) => deciderSeanceManquee(a, aujourdhui, manquee.seance.id, null))}>
            D'accord
          </BoutonPrincipal>
        </>
      )}
    </Feuille>
  );
}

function SemaineLegere({ refuser }: { refuser: () => void }) {
  const { aujourdhui, maj } = useCtx();
  return (
    <Feuille label="Semaine légère">
      <Surtitre>Semaine légère</Surtitre>
      <h2 style="font-size: 26px; line-height: 1.2">3 séances dures de suite. On souffle un peu ?</h2>
      <span style="font-size: 16px; font-weight: 700; color: #4F5659">
        La semaine prochaine : moitié des séries, charges −10 %, mêmes répétitions. Elle compte comme une semaine du programme.
      </span>
      <div style="display: flex; gap: 10px; align-items: center">
        <BoutonSecondaire style="flex: 1" onClick={refuser}>
          Non merci
        </BoutonSecondaire>
        <BoutonPrincipal style="flex: 1.4" onClick={() => maj((a) => accepterSemaineLegere(a, aujourdhui))}>
          Oui
        </BoutonPrincipal>
      </div>
    </Feuille>
  );
}
