import type { ComponentChildren } from 'preact';
import { useState } from 'preact/hooks';
import { Entete } from '../../composants';
import { EssaiEnCours } from './EssaiEnCours';
import { JoursEtSeances } from './JoursEtSeances';
import { MaSalle } from './MaSalle';
import { Sauvegarde } from './Sauvegarde';
import { SoucisSignales } from './SoucisSignales';
import { ToutEffacer } from './ToutEffacer';

/** Réglages (maquette Reglages) : une carte par sujet. Les feuilles s'affichent hors de la partie qui défile. */
export function Reglages() {
  const [feuille, montrer] = useState<ComponentChildren>(null);
  return (
    <div class="ecran" style="padding-top: calc(24px + env(safe-area-inset-top))">
      <Entete titre="Réglages" />
      <div class="defile">
        <JoursEtSeances />
        <MaSalle montrer={montrer} />
        <Sauvegarde montrer={montrer} />
        <EssaiEnCours montrer={montrer} />
        <SoucisSignales montrer={montrer} />
        <ToutEffacer montrer={montrer} />
      </div>
      {feuille}
    </div>
  );
}
