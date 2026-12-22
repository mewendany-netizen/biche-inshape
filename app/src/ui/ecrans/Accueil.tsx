/** Accueil (maquettes Main, AccueilRepos et SeanceManquee). */
import { useState } from 'preact/hooks';
import {
  type SeancePlanifiee,
  accepterSemaineLegere,
  appliquerFocus,
  bilanAProposer,
  biche,
  citationDuJour,
  deciderSeanceManquee,
  planDeLaSemaine,
  programmeFini,
  seanceManquee,
} from '../../moteur/actions';
import { semaineLegereAProposer, semaineReelle } from '../../moteur/app';
import { type DateISO, ajouterJours, lundiDe } from '../../moteur/rythme';
import { rappelSauvegarde } from '../../stockage/donnees';
import {
  BarreOnglets,
  BoutonPrincipal,
  BoutonRond,
  BoutonSecondaire,
  CARTE,
  CARTE_LEGERE,
  Etoile,
  Feuille,
  Icone,
  IconePlay,
  STYLE_SECONDAIRE,
  Surtitre,
} from '../composants';
import { useCtx } from '../contexte';
import { dateEntete, dateLongue, jourCourt, jourNomme, nomDuJour } from '../dates';
import { citation } from '../donnees/citations';
import { Biche } from '../images';
import { NOM_ZONE_COURT, dureeDe, texteDuree, zonesDeLaSeance } from '../logique';
import { lireMemo, ecrireMemo } from '../memo';

/** La prochaine séance à faire : cette semaine (jour prévu ou à placer), sinon la semaine suivante. */
export function prochaineSeance(app: import('../../moteur/app').EtatApp, aujourdhui: DateISO): SeancePlanifiee | null {
  const plan = planDeLaSemaine(app, aujourdhui);
  const aVenir = plan.filter((p) => p.statut === 'a-venir' && p.date !== null).sort((a, b) => ((a.date as string) < (b.date as string) ? -1 : 1));
  const ici = aVenir[0] ?? plan.find((p) => p.statut === 'a-placer') ?? null;
  if (ici) return ici;
  const lundiSuivant = ajouterJours(lundiDe(aujourdhui), 7);
  try {
    const suite = planDeLaSemaine(app, lundiSuivant).filter((p) => p.date !== null);
    return suite[0] ?? null;
  } catch {
    return null;
  }
}

function MotDuJour(p: { texte: string; grand?: boolean }) {
  return (
    <div style={`background: #E2F1E6; border-radius: ${p.grand ? 24 : 20}px; padding: ${p.grand ? '14px 18px' : '10px 14px'}; display: flex; flex-direction: column; gap: ${p.grand ? 4 : 2}px`}>
      <Surtitre couleur="#2E6B45">Le mot du jour</Surtitre>
      <span style={`font-size: ${p.grand ? 16 : 15}px; font-weight: 700; line-height: ${p.grand ? 1.4 : 1.3}; color: #2D3436`}>{p.texte}</span>
    </div>
  );
}

function BoutonReglages() {
  const { aller } = useCtx();
  return <BoutonRond label="Réglages" icone="reglages" onClick={() => aller({ nom: 'reglages' })} style="align-self: flex-start" />;
}

export function Accueil() {
  const ctx = useCtx();
  const { app, aujourdhui, aller, maj, demarrer, avantDepart, focus } = ctx;
  const [ajustements, setAjustements] = useState<string[] | null>(null);
  const [memo, setMemo] = useState(lireMemo());

  if (avantDepart) {
    return (
      <div class="ecran">
        <div style="display: flex; align-items: center; gap: 10px">
          <div style="flex: 1; display: flex; flex-direction: column; gap: 2px">
            <span style="font-size: 14px; font-weight: 700; color: #5F676B">{dateEntete(aujourdhui)}</span>
            <h1 style="font-size: 30px">Coucou Yléna</h1>
          </div>
          <BoutonReglages />
        </div>
        <div style="background: #DCEEFB; border-radius: 28px; padding: 14px 20px 18px; display: flex; flex-direction: column; align-items: center; gap: 4px">
          <Biche palier={1} dort taille={128} />
          <h2 style="font-size: 24px; text-align: center">Le programme commence {nomDuJour(app.depart)}</h2>
          <span style="font-size: 15px; font-weight: 700; color: #3D5A73; text-align: center">{dateLongue(app.depart)}. Ta biche t'attend.</span>
        </div>
        <span style="font-size: 14px; font-weight: 700; color: #4F5659; text-align: center">La date se change dans les Réglages.</span>
        <div style={`${CARTE_LEGERE}; padding: 16px; display: flex; flex-direction: column; gap: 10px`}>
          <Surtitre>Semaine d'essai</Surtitre>
          <span style="font-size: 15px; font-weight: 700; color: #4F5659">Teste l'app à la salle avant le vrai départ. Rien ne compte : tout est effacé le jour du départ.</span>
          <BoutonSecondaire onClick={ctx.commencerEssai}>Faire une semaine d'essai</BoutonSecondaire>
        </div>
        <BarreOnglets actif="accueil" />
      </div>
    );
  }

  const sr = semaineReelle(app, aujourdhui);
  const b = biche(app, aujourdhui);
  const mot = citation(citationDuJour(app, aujourdhui));
  const entete = `${dateEntete(aujourdhui)} · Semaine ${sr.semaineProgramme}`;

  if (programmeFini(app, aujourdhui)) {
    return (
      <div class="ecran">
        <div style="display: flex; align-items: center; gap: 10px">
          <div style="flex: 1; display: flex; flex-direction: column; gap: 2px">
            <span style="font-size: 14px; font-weight: 700; color: #5F676B">{dateEntete(aujourdhui)} · Programme terminé</span>
            <h1 style="font-size: 30px">Bravo Yléna</h1>
          </div>
          <BoutonReglages />
        </div>
        <button onClick={() => aller({ nom: 'biche' })} style="border: none; background: #FCE7A8; border-radius: 28px; padding: 14px 20px 18px; display: flex; flex-direction: column; align-items: center; gap: 4px">
          <Biche palier={25} taille={140} />
          <h2 style="font-size: 24px">25 semaines, mission accomplie</h2>
          <span style="font-size: 15px; font-weight: 700; color: #4A3A00; text-align: center">Ta biche est au sommet. Tout ton historique est gardé.</span>
        </button>
        <BoutonSecondaire onClick={() => aller({ nom: 'calendrier' })}>Mon calendrier</BoutonSecondaire>
        <BoutonSecondaire onClick={() => aller({ nom: 'en-plus' })}>+ Faire une séance en plus</BoutonSecondaire>
        <BarreOnglets actif="accueil" />
      </div>
    );
  }

  const plan = planDeLaSemaine(app, aujourdhui);
  const duJour = plan.find((p) => p.statut === 'aujourdhui') ?? null;
  const faiteAujourdhui = app.journal.some((j) => j.date === aujourdhui);
  // Une séance en plus faite aujourd'hui ne remplace pas la séance prévue du jour.
  const seanceDuPlanFaite = app.journal.some((j) => j.date === aujourdhui && !j.enPlus);
  const manquee = seanceManquee(app, aujourdhui);
  const legere = semaineLegereAProposer(app) && memo.legereRefusee !== app.journal[app.journal.length - 1]?.date;
  const bilan = bilanAProposer(app, aujourdhui);
  const dimanche = rappelSauvegarde(aujourdhui) && memo.rappelVu !== aujourdhui;

  const feuilles = (
    <>
      {manquee && (
        <Feuille label="Séance manquée">
          <Surtitre>Séance manquée</Surtitre>
          <h2 style="font-size: 26px; line-height: 1.2">
            {manquee.seance.nom} n'a pas été faite {nomDuJour(plan.find((p) => p.seance.id === manquee.seance.id)?.date ?? aujourdhui)}.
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
                <BoutonPrincipal style="flex: 1.4" onClick={() => maj((a) => deciderSeanceManquee(a, aujourdhui, manquee.seance.id, manquee.propose))}>
                  Oui
                </BoutonPrincipal>
              </div>
              <span style="font-size: 13px; font-weight: 700; color: #4F5659">Non : la séance est sautée, le reste de la semaine ne bouge pas.</span>
            </>
          ) : (
            <>
              <span style="font-size: 17px; font-weight: 700; color: #4F5659">Plus de jour libre cette semaine : elle est sautée, le programme continue.</span>
              <BoutonPrincipal onClick={() => maj((a) => deciderSeanceManquee(a, aujourdhui, manquee.seance.id, null))}>D'accord</BoutonPrincipal>
            </>
          )}
        </Feuille>
      )}
      {!manquee && legere && (
        <Feuille label="Semaine légère">
          <Surtitre>Semaine légère</Surtitre>
          <h2 style="font-size: 26px; line-height: 1.2">3 séances dures de suite. On souffle un peu ?</h2>
          <span style="font-size: 16px; font-weight: 700; color: #4F5659">La semaine prochaine : moitié des séries, charges −10 %, mêmes répétitions. Elle compte comme une semaine du programme.</span>
          <div style="display: flex; gap: 10px; align-items: center">
            <BoutonSecondaire
              style="flex: 1"
              onClick={() => {
                const m = { ...memo, legereRefusee: app.journal[app.journal.length - 1]?.date ?? null };
                ecrireMemo(m);
                setMemo(m);
              }}
            >
              Non merci
            </BoutonSecondaire>
            <BoutonPrincipal style="flex: 1.4" onClick={() => maj((a) => accepterSemaineLegere(a, aujourdhui))}>
              Oui
            </BoutonPrincipal>
          </div>
        </Feuille>
      )}
      {ajustements && (
        <Feuille label="Séance ajustée" onFermer={() => setAjustements(null)}>
          <Surtitre>Séance ajustée</Surtitre>
          <ul style="margin: 0; padding-left: 20px; font-size: 16px; font-weight: 700; line-height: 1.45; color: #2D3436">
            {ajustements.map((t, k) => (
              <li key={k}>{t}</li>
            ))}
          </ul>
          <BoutonPrincipal onClick={() => setAjustements(null)}>Compris</BoutonPrincipal>
        </Feuille>
      )}
    </>
  );

  const extras = (
    <>
      {bilan && (
        <button onClick={() => aller({ nom: 'bilan' })} style={`${CARTE_LEGERE}; border: none; padding: 14px 16px; display: flex; align-items: center; gap: 10px; text-align: left`}>
          <span style="flex: 1; display: flex; flex-direction: column; gap: 2px">
            <Surtitre>Bilan · semaine 13</Surtitre>
            <span style="font-size: 16px; font-weight: 800">Sur quoi tu veux insister ?</span>
          </span>
          <Icone nom="droite" couleur="#2D3436" />
        </button>
      )}
      {dimanche && (
        <div style="background: #DCEEFB; border-radius: 20px; padding: 10px 14px; display: flex; align-items: center; gap: 10px">
          <Biche palier={b.palier} dort={!b.eveillee} taille={44} />
          <span style="flex: 1; font-size: 14px; font-weight: 700; color: #24364A">Dimanche : pense à exporter une copie de tes données.</span>
          <button
            onClick={() => {
              const m = { ...memo, rappelVu: aujourdhui };
              ecrireMemo(m);
              setMemo(m);
              aller({ nom: 'reglages' });
            }}
            style="border: none; background: #2A72B5; color: #FFFFFF; border-radius: 18px; height: 36px; padding: 0 12px; font-size: 14px; font-weight: 800"
          >
            Exporter
          </button>
        </div>
      )}
    </>
  );

  // ----- Jour de séance (maquette Main)
  if (duJour && !seanceDuPlanFaite) {
    const s0 = duJour.seance;
    const s = focus && focus.date === aujourdhui && focus.seance === s0.id ? appliquerFocus(app, s0, focus.zone, aujourdhui) : s0;
    const zones = zonesDeLaSeance(s).map((z) => NOM_ZONE_COURT[z]).join(' · ');
    const lundi = lundiDe(aujourdhui);
    const derniere = [...app.journal].filter((j) => j.date <= aujourdhui).sort((x, y) => (x.date < y.date ? -1 : 1)).pop() ?? null;
    const avenir = plan.filter((p) => p.statut === 'a-venir' && p.date !== null).sort((x, y) => ((x.date as string) < (y.date as string) ? -1 : 1))[0] ?? null;
    const faites = new Set(app.journal.map((j) => j.date));
    const prevues = new Set(plan.filter((p) => p.statut === 'a-venir').map((p) => p.date));
    return (
      <div class="ecran">
        <Etoile haut={70} droite={130} taille={12} couleur="#F7D46A" />
        <div style="display: flex; align-items: center; gap: 10px; flex-shrink: 0">
          <div style="flex: 1; display: flex; flex-direction: column; gap: 2px; min-width: 0">
            <span style="font-size: 14px; font-weight: 700; color: #5F676B">{entete}</span>
            <h1 style="font-size: 30px">Coucou Yléna</h1>
          </div>
          <button aria-label="Voir ma biche" onClick={() => aller({ nom: 'biche' })} style="display: block; border: none; padding: 0; border-radius: 20px; background: #FCE7A8">
            <Biche palier={b.palier} taille={60} />
          </button>
          <BoutonReglages />
        </div>
        <div class="defile">
          {extras}
          <div style={`${CARTE}; padding: 18px 20px; display: flex; flex-direction: column; gap: 10px`}>
            <div style="display: flex; justify-content: space-between; align-items: center; gap: 8px">
              <Surtitre>Séance du jour</Surtitre>
              <span style="font-size: 13px; font-weight: 700; color: #24577E; background: #DCEEFB; padding: 4px 10px; border-radius: 12px; white-space: nowrap">{texteDuree(dureeDe(app, s, aujourdhui))}</span>
            </div>
            <button onClick={() => aller({ nom: 'seance-prevue', seance: s.id })} style="border: none; background: none; padding: 0; text-align: left; display: flex; flex-direction: column; gap: 2px; color: #2D3436">
              <h2 style="font-size: 24px">{s.nom}</h2>
              <span style="font-size: 15px; font-weight: 700; color: #4F5659">{zones}</span>
            </button>
            {s.ajustements.length > 0 && (
              <button onClick={() => setAjustements(s.ajustements)} style="align-self: flex-start; border: none; font-size: 13px; font-weight: 800; color: #4A3A00; background: #FCE7A8; padding: 6px 12px; border-radius: 12px">
                Séance ajustée · pourquoi ?
              </button>
            )}
            <BoutonPrincipal onClick={() => demarrer(s0)} style="height: 52px; margin-top: 2px; border-radius: 26px">
              <IconePlay />
              Démarrer
            </BoutonPrincipal>
          </div>
          <div style={`${CARTE_LEGERE}; padding: 16px; display: flex; flex-direction: column; gap: 10px`}>
            <div style="display: flex; justify-content: space-between; align-items: center">
              <h2 style="font-size: 18px">Mon calendrier</h2>
              <button onClick={() => aller({ nom: 'calendrier' })} style="border: none; background: none; color: #2A72B5; font-size: 14px; font-weight: 800; padding: 6px 0">
                Tout voir
              </button>
            </div>
            <div style="display: flex; gap: 5px">
              {Array.from({ length: 7 }, (_, j) => {
                const d = ajouterJours(lundi, j);
                const nom = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'][j];
                if (faites.has(d))
                  return (
                    <div key={j} style="flex: 1; display: flex; flex-direction: column; align-items: center; gap: 4px; padding: 7px 0; border-radius: 14px; background: #E2F1E6; color: #2E6B45">
                      <span style="font-size: 12px; font-weight: 800">{nom}</span>
                      <Icone nom="check" taille={12} couleur="#1D5488" epaisseur={4} />
                    </div>
                  );
                if (d === aujourdhui)
                  return (
                    <div key={j} aria-current="date" style="flex: 1; display: flex; flex-direction: column; align-items: center; gap: 4px; padding: 7px 0; border-radius: 14px; background: #2A72B5; color: #FFFFFF">
                      <span style="font-size: 12px; font-weight: 800">{nom}</span>
                      <span style="width: 8px; height: 8px; margin: 2px; border-radius: 4px; background: #FFFFFF" />
                    </div>
                  );
                if (prevues.has(d))
                  return (
                    <div key={j} style="flex: 1; display: flex; flex-direction: column; align-items: center; gap: 4px; padding: 5px 0; border-radius: 14px; border: 2px solid #8CC9A3; color: #2D3436">
                      <span style="font-size: 12px; font-weight: 800">{nom}</span>
                      <span style="width: 8px; height: 8px; margin: 2px; border-radius: 4px; background: #8CC9A3" />
                    </div>
                  );
                return (
                  <div key={j} style="flex: 1; display: flex; flex-direction: column; align-items: center; gap: 4px; padding: 7px 0; border-radius: 14px; background: #F3F1EE; color: #5F676B">
                    <span style="font-size: 12px; font-weight: 700">{nom}</span>
                    <span style="width: 8px; height: 8px; margin: 2px; border-radius: 4px; background: #E3DED8" />
                  </div>
                );
              })}
            </div>
            <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px">
              <button
                disabled={!derniere}
                onClick={() => derniere && aller({ nom: 'seance-passee', date: derniere.date, seance: derniere.seance })}
                style="border: none; text-align: left; color: #2D3436; background: #DCEEFB; border-radius: 18px; padding: 10px 12px; display: flex; flex-direction: column; gap: 2px; opacity: 1"
              >
                <span style="font-size: 12px; font-weight: 800; text-transform: uppercase; letter-spacing: .05em; color: #24577E">Passées</span>
                <span style="font-size: 15px; font-weight: 800">{derniere ? `${jourCourt(derniere.date)} · ${nomSeanceJournal(derniere)}` : 'Aucune encore'}</span>
                <span style="font-size: 13px; font-weight: 700; color: #3D5A73">{derniere ? (derniere.ressenti ? `Ressenti : ${derniere.ressenti}` : 'Faite') : "C'est parti !"}</span>
              </button>
              <button
                disabled={!avenir}
                onClick={() => avenir && aller({ nom: 'seance-prevue', seance: avenir.seance.id })}
                style="border: none; text-align: left; color: #2D3436; background: #FFF1C9; border-radius: 18px; padding: 10px 12px; display: flex; flex-direction: column; gap: 2px; opacity: 1"
              >
                <span style="font-size: 12px; font-weight: 800; text-transform: uppercase; letter-spacing: .05em; color: #6B4E00">À venir</span>
                <span style="font-size: 15px; font-weight: 800">{avenir ? `${jourCourt(avenir.date as DateISO)} · ${avenir.seance.nom}` : 'Rien cette semaine'}</span>
                <span style="font-size: 13px; font-weight: 700; color: #6B5A2A">{avenir ? texteDuree(dureeDe(app, avenir.seance, aujourdhui)) : 'Repos bien mérité'}</span>
              </button>
            </div>
          </div>
          <MotDuJour texte={mot} />
        </div>
        <BarreOnglets actif="accueil" />
        {feuilles}
      </div>
    );
  }

  // ----- Jour de repos, ou séance déjà faite (maquette AccueilRepos)
  const prochaine = prochaineSeance(app, aujourdhui);
  const titre = faiteAujourdhui ? 'Séance faite !' : 'Jour de repos';
  const sous = faiteAujourdhui ? 'Ta biche est fière. Tes muscles grandissent.' : b.eveillee ? 'Ta biche est prête. Tes muscles aussi.' : 'Ta biche dort. Tes muscles grandissent.';
  const dateProchaine = prochaine?.date ?? null;
  return (
    <div class="ecran" style="gap: 12px; padding-top: calc(24px + env(safe-area-inset-top))">
      <div style="display: flex; justify-content: space-between; align-items: center; flex-shrink: 0">
        <div style="display: flex; flex-direction: column; gap: 2px">
          <span style="font-size: 14px; font-weight: 700; color: #5F676B">{entete}</span>
          <h1 style="font-size: 30px">Coucou Yléna</h1>
        </div>
        <BoutonReglages />
      </div>
      <div class="defile" style="gap: 12px">
        {extras}
        <button onClick={() => aller({ nom: 'biche' })} aria-label="Voir ma biche" style="border: none; background: #DCEEFB; border-radius: 28px; padding: 14px 20px 18px; display: flex; flex-direction: column; align-items: center; gap: 4px; color: #2D3436">
          <Biche palier={b.palier} dort={!b.eveillee && !faiteAujourdhui} taille={128} />
          <h2 style="font-size: 24px">{titre}</h2>
          <span style="font-size: 15px; font-weight: 700; color: #3D5A73; text-align: center">{sous}</span>
        </button>
        <div style={`${CARTE_LEGERE}; padding: 10px 16px 12px; display: flex; flex-direction: column; gap: 2px`}>
          <div style="display: flex; justify-content: space-between; align-items: center">
            <Surtitre>Prochaine séance</Surtitre>
            <button onClick={() => aller({ nom: 'calendrier' })} style="border: none; background: none; color: #2A72B5; font-size: 14px; font-weight: 800; padding: 8px 0">
              Calendrier
            </button>
          </div>
          {prochaine ? (
            <div style="display: flex; justify-content: space-between; align-items: center; gap: 8px">
              <span style="font-size: 17px; font-weight: 800; min-width: 0">
                {dateProchaine ? `${jourCourt(dateProchaine)} · ` : ''}
                {prochaine.seance.nom}
              </span>
              {(dateProchaine === null || dateProchaine < ajouterJours(lundiDe(aujourdhui), 7)) && (
                <button
                  onClick={() => demarrer(prochaine.seance)}
                  style="height: 40px; padding: 0 14px; border: none; border-radius: 20px; background: #2A72B5; color: #FFFFFF; font-size: 14px; font-weight: 800; white-space: nowrap; flex-shrink: 0"
                >
                  Maintenant
                </button>
              )}
            </div>
          ) : (
            <span style="font-size: 17px; font-weight: 800">Semaine terminée. Bravo !</span>
          )}
        </div>
        <button onClick={() => aller({ nom: 'en-plus' })} style={STYLE_SECONDAIRE}>
          + Faire une séance en plus
        </button>
        <MotDuJour texte={mot} grand />
      </div>
      <BarreOnglets actif="accueil" />
      {feuilles}
    </div>
  );
}

/** Nom d'une séance du journal (« Fessiers A », « Séance en plus »). */
export function nomSeanceJournal(j: { seance: string; enPlus: boolean }): string {
  const noms: Record<string, string> = {
    'fessiers-a': 'Fessiers A',
    'fessiers-b': 'Fessiers B',
    'haut-du-corps': 'Haut du corps',
    tirage: 'Tirage',
    poussee: 'Poussée',
    bonus: 'Bonus',
    'en-plus': 'Séance en plus',
  };
  return j.enPlus ? 'Séance en plus' : noms[j.seance] ?? j.seance;
}

