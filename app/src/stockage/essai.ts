/**
 * Semaine d'essai (cahier des charges, Format technique) : avant le vrai départ, Yléna teste l'app à la salle.
 * Ses données sont rangées à part et effacées ensuite ; elles ne comptent pas dans le programme.
 * Option la plus simple : les réglages de la salle (matériel, haltères, plus petit disque, jours de salle, exercices
 * indisponibles, formule) découverts pendant l'essai sont gardés ; tout le reste (séances, charges, notes) est effacé.
 */
import { type EtatApp, nouvelleApp } from '../moteur/app';
import { type DateISO, lundiDe } from '../moteur/rythme';

/** L'essai est possible avant le vrai départ. */
export function essaiPossible(reel: EtatApp, aujourdhui: DateISO): boolean {
  return aujourdhui < reel.depart;
}

/** Données de l'essai : un programme qui démarre cette semaine, avec les réglages de la salle déjà connus. */
export function commencerEssai(reel: EtatApp, aujourdhui: DateISO): EtatApp {
  return {
    ...nouvelleApp(lundiDe(aujourdhui), reel.materiel),
    premierJour: aujourdhui,
    joursDeSalle: [...reel.joursDeSalle],
    indisponibles: [...reel.indisponibles],
    formules: [...reel.formules],
  };
}

/** Le vrai départ est arrivé : l'essai est fini. */
export function essaiFini(reel: EtatApp, aujourdhui: DateISO): boolean {
  return aujourdhui >= reel.depart;
}

/** Fin de l'essai : les vraies données gardent les réglages de la salle trouvés pendant l'essai. */
export function reglagesDeLEssai(reel: EtatApp, essai: EtatApp): EtatApp {
  return {
    ...reel,
    materiel: essai.materiel,
    joursDeSalle: [...essai.joursDeSalle],
    indisponibles: [...essai.indisponibles],
    formules: [...essai.formules],
  };
}
