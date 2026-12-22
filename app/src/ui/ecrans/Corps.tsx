import { useState } from 'preact/hooks';
import { type Zone, PRIORITE_ZONES } from '../../moteur/bibliotheque';
import { zonesFocusPossibles } from '../../moteur/focus';
import { planDeLaSemaine } from '../../moteur/plan';
import { recapDeLaSemaine } from '../../moteur/recap';
import { BarreOnglets, BoutonPrincipal, BoutonSecondaire, CARTE, Entete, Icone } from '../composants';
import { useCtx } from '../contexte';
import { NIVEAUX, couleursDuRecap } from '../couleurs';
import { Silhouettes } from '../images';
import { NOM_ZONE_COURT, labelRecap } from '../textes';

const PLURIEL: Record<Zone, string> = {
  fessiers: 'Fessiers un peu moins travaillés',
  bras: 'Bras un peu moins travaillés',
  dos: 'Dos un peu moins travaillé',
  epaules: 'Épaules un peu moins travaillées',
  abdos: 'Abdos un peu moins travaillés',
  pecs: 'Pecs un peu moins travaillés',
};

export function Corps() {
  const { app, aujourdhui, aller, avantDepart } = useCtx();
  if (avantDepart) {
    return (
      <div class="ecran">
        <h1 style="font-size: 30px">Mon corps</h1>
        <span style="font-size: 16px; font-weight: 700; color: #4F5659">Le récap commence avec ta première séance.</span>
        <BarreOnglets actif="corps" />
      </div>
    );
  }
  const r = recapDeLaSemaine(app, aujourdhui);
  // Message sous la légende : zone prioritaire à rattraper (+1 série la semaine suivante), sinon la zone la moins
  // travaillée (les pecs au cycle 1, c'est prévu).
  let info: { titre: string; texte: string } | null = null;
  const z = r.aRattraper[0];
  if (r.seancesFaites === 0) info = { titre: 'Pas encore de séance cette semaine', texte: 'Les couleurs arrivent avec ta première séance.' };
  else if (z) info = { titre: PLURIEL[z], texte: 'Quelques séries passées : +1 série la semaine prochaine.' };
  else if (r.niveaux.pecs === 3 && r.semaine <= 13) info = { titre: PLURIEL.pecs, texte: "C'est prévu : ils montent au cycle 2." };
  else info = { titre: 'Tout est dans le plan', texte: 'Continue comme ça.' };
  return (
    <div class="ecran">
      <div style="display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; gap: 12px; flex-shrink: 0">
        <div style="display: flex; flex-direction: column; gap: 2px">
          <h1 style="font-size: 30px">Mon corps</h1>
          <span style="font-size: 14px; font-weight: 700; color: #5F676B">Récap de la semaine {r.semaine}</span>
        </div>
        <button onClick={() => aller({ nom: 'focus' })} style="height: 44px; padding: 0 16px; border: none; border-radius: 22px; background: #FCE7A8; color: #4A3A00; font-size: 15px; font-weight: 800; display: flex; align-items: center; gap: 6px; flex-shrink: 0">
          <Icone nom="cible" taille={18} epaisseur={2.2} />
          Focus du jour
        </button>
      </div>
      <div class="defile">
        <div style={`${CARTE}; padding: 16px 12px; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; justify-items: center`}>
          <Silhouettes couleurs={couleursDuRecap(r)} labelFace={labelRecap(r, 'face')} labelDos={labelRecap(r, 'dos')} titres hauteur={290} />
        </div>
        <div style="display: flex; flex-direction: column; gap: 8px">
          <div style="display: flex; height: 14px; border-radius: 7px; overflow: hidden" aria-hidden="true">
            {NIVEAUX.map((c) => (
              <span key={c} style={`flex: 1; background: ${c}`} />
            ))}
          </div>
          <div style="display: flex; justify-content: space-between; font-size: 13px; font-weight: 700; color: #4F5659">
            <span>Très sollicité</span>
            <span>Pas assez</span>
          </div>
          <span style="display: flex; align-items: center; gap: 6px; font-size: 13px; font-weight: 700; color: #4F5659">
            <span style="width: 12px; height: 12px; border-radius: 6px; background: #D9D4CF" />
            Mollets : entretien
          </span>
        </div>
        {info && (
          <div style="background: #DCEEFB; border-radius: 20px; padding: 10px 14px; display: flex; flex-direction: column; gap: 2px">
            <span style="font-size: 15px; font-weight: 800; color: #24364A">{info.titre}</span>
            <span style="font-size: 14px; font-weight: 700; line-height: 1.35; color: #3D5A73">{info.texte}</span>
          </div>
        )}
      </div>
      <BarreOnglets actif="corps" />
    </div>
  );
}

export function FocusDuJour() {
  const { app, aujourdhui, retour, focus, choisirFocus, avantDepart } = useCtx();
  const plan = avantDepart ? [] : planDeLaSemaine(app, aujourdhui);
  const duJour = plan.find((p) => p.statut === 'aujourdhui') ?? null;
  const deja = focus && duJour && focus.date === aujourdhui && focus.seance === duJour.seance.id ? focus.zone : null;
  const [zone, setZone] = useState<Zone | null>(deja);
  if (!duJour || app.journal.some((j) => j.date === aujourdhui)) {
    return (
      <div class="ecran" style="gap: 14px">
        <Entete titre="Focus du jour" />
        <span style="font-size: 16px; font-weight: 700; color: #4F5659">Pas de séance prévue aujourd'hui. Le focus se choisit un jour de séance, avant de la démarrer.</span>
        <BoutonPrincipal onClick={retour} style="margin-top: auto">
          Compris
        </BoutonPrincipal>
      </div>
    );
  }
  const possibles = zonesFocusPossibles(app, duJour.seance, aujourdhui);
  return (
    <div class="ecran" style="gap: 14px">
      <Entete titre="Focus du jour" />
      <span style="font-size: 16px; font-weight: 700; color: #4F5659">Aujourd'hui : {duJour.seance.nom}. Sur quoi tu veux insister ?</span>
      <div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px">
        {PRIORITE_ZONES.map((z) => {
          const actif = zone === z;
          const ok = possibles.includes(z);
          return (
            <button
              key={z}
              aria-pressed={actif}
              disabled={!ok}
              onClick={() => setZone(actif ? null : z)}
              style={`min-height: 52px; border-radius: 18px; background: ${actif ? '#2A72B5' : '#FFFFFF'}; color: ${actif ? '#FFFFFF' : '#2D3436'}; border: 2px solid ${actif ? '#2A72B5' : '#E6E1DA'}; font-size: 17px; font-weight: 800`}
            >
              {NOM_ZONE_COURT[z]}
            </button>
          );
        })}
      </div>
      <div style="background: #DCEEFB; border-radius: 20px; padding: 12px 14px; display: flex; flex-direction: column; gap: 4px">
        <span style="font-size: 15px; font-weight: 800; color: #24364A">Ce qui change</span>
        <span style="font-size: 14px; font-weight: 700; line-height: 1.4; color: #3D5A73">
          {zone ? `1 ou 2 exercices ${zone === 'epaules' ? "d'épaules" : zone === 'abdos' ? "d'abdos" : `de ${NOM_ZONE_COURT[zone].toLowerCase()}`} ajoutés ou remplacés.` : 'Choisis une zone.'} La séance garde sa durée. Les règles de repos sont respectées.
        </span>
      </div>
      <span style="font-size: 13px; font-weight: 700; color: #5F676B">
        Facultatif. Tu peux aussi ne rien choisir.{possibles.length < PRIORITE_ZONES.length ? ' Grisé : pas possible aujourd’hui, à cause des règles de repos.' : ''}
      </span>
      <div style="margin-top: auto; display: flex; gap: 10px; align-items: center">
        <BoutonSecondaire onClick={retour} style="flex: 1">
          Annuler
        </BoutonSecondaire>
        <BoutonPrincipal
          style="flex: 1.4"
          onClick={() => {
            choisirFocus(zone ? { date: aujourdhui, seance: duJour.seance.id, zone } : null);
            retour();
          }}
        >
          Valider
        </BoutonPrincipal>
      </div>
    </div>
  );
}
