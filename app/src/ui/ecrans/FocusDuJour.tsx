/** Focus du jour : insister sur une zone (maquette Focus). */
import { useState } from 'preact/hooks';
import { type Zone, PRIORITE_ZONES } from '../../moteur/bibliotheque';
import { zonesFocusPossibles } from '../../moteur/focus';
import { planDeLaSemaine } from '../../moteur/plan';
import { BoutonPrincipal, BoutonSecondaire, Entete } from '../composants';
import { useCtx } from '../contexte';
import { NOM_ZONE_COURT } from '../textes';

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
        <span style="font-size: 16px; font-weight: 700; color: #4F5659">
          Pas de séance prévue aujourd'hui. Le focus se choisit un jour de séance, avant de la démarrer.
        </span>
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
          {zone
            ? `1 ou 2 exercices ${zone === 'epaules' ? "d'épaules" : zone === 'abdos' ? "d'abdos" : `de ${NOM_ZONE_COURT[zone].toLowerCase()}`} ajoutés ou remplacés.`
            : 'Choisis une zone.'}{' '}
          La séance garde sa durée. Les règles de repos sont respectées.
        </span>
      </div>
      <span style="font-size: 13px; font-weight: 700; color: #5F676B">
        Facultatif. Tu peux aussi ne rien choisir.
        {possibles.length < PRIORITE_ZONES.length ? ' Grisé : pas possible aujourd’hui, à cause des règles de repos.' : ''}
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
