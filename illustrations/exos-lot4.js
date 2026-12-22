/* Lot 4 : nouveautés des semaines 5 à 12 */
(function () {
  const R = window.Rig, { C, Cue, Gear, add, sub, mul, norm, dir, lerp, lerpPt, part, seg, rrect, obox, circle, f, line, rotv, angOf } = R;
  const lot = 4, lotName = 'Lot 4 : semaines 5 à 12';
  const FLOOR = 224, ANK = FLOOR - 9.5;
  const stand = (x, o) => Object.assign({ root: 'ankle', at: [x, ANK], shin: 92, thigh: 88, torso: 271, neck: 0, uarm: 92, farm: 90 }, o || {});

  // ------------------------------------------------------------------
  // Squat machine (barre guidée) — profil
  // ------------------------------------------------------------------
  const barOf = J => add(add(J.shoulder, mul(J.post, 12)), mul(J.td, -1));
  R.sideExo({
    id: 'squat-machine', nom: 'Squat machine', lot, lotName,
    consignes: ['Descendre bas', 'Pousser dans les talons', "Genoux dans l'axe des pieds"],
    tempo: R.TEMPO.slowDown, hl: ['glutes', 'quads'], floorY: FLOOR,
    pose(p) {
      const P = R.interp(stand(172, { torso: 272 }), stand(172, { shin: 112, thigh: 8, torso: 300, neck: -18 }), p);
      const J = R.solve(P);
      P.handAt = add(add(barOf(J), mul(J.front, 4)), mul(J.td, -3)); P.elbowSide = -1;
      P.handAtF = add(P.handAt, R.OFF); P.elbowSideF = -1;
      return P;
    },
    layers() {
      return {
        bg: () => part([rrect(150, 6, 9, FLOOR - 6, 3), rrect(118, FLOOR - 6, 90, 6, 3)], C.metal),
        mid: J => Gear.barEnd(add(barOf(J), R.OFF)),
        front: J => part([circle(barOf(J), 7.5)], C.foam) + Gear.barEnd(barOf(J))
      };
    }
  });

  // ------------------------------------------------------------------
  // KAS glute bridge — profil, petit mouvement en haut
  // ------------------------------------------------------------------
  const S = [104, 161], A = [224, 213], F2 = 222;
  const barAt = J => add(add(J.hip, mul(J.front, 16)), mul(J.td, -2));
  R.sideExo({
    id: 'kas-glute-bridge', nom: 'KAS glute bridge', lot, lotName, viewBox: '-4 76 268 185',
    consignes: ['Rester en haut du mouvement', "Bassin basculé vers l'arrière", 'Fessiers serrés en continu'],
    tempo: R.TEMPO.squeeze, hl: ['glutes'], floorY: F2,
    pose(p) {
      const P = { root: 'shoulder', at: S, torso: lerp(198, 177, p), neck: lerp(18, 24, p), footAt: A, kneeSide: -1 };
      const J = R.solve(P); P.handAt = barAt(J); return P;
    },
    layers() {
      return {
        bg: () => Gear.bench(9, 113, 174, F2),
        mid: J => Gear.plate(add(barAt(J), R.OFF), 30),
        top: J => part([circle(barAt(J), 9)], C.foam) + Gear.barEnd(barAt(J))
      };
    },
    cues(J, p, ctx, layer) {
      if (layer === 'under') return Cue.dashed([60, 161], [262, 161], 0.6);
      return ctx.mini ? '' : Cue.pill(J.hip[0] - 4, 198, 'Serre', ctx.hold);
    }
  });

  // ------------------------------------------------------------------
  // Split squat bulgare — profil, pied arrière sur le banc
  // ------------------------------------------------------------------
  R.sideExo({
    id: 'split-squat-bulgare', nom: 'Split squat bulgare', lot, lotName,
    consignes: ["Genou dans l'axe du pied", 'Pas assez long', 'Descente contrôlée'],
    tempo: R.TEMPO.slowDown, hl: ['glutes', 'quads'], floorY: FLOOR,
    start: { root: 'ankle', at: [214, ANK], shin: 94, thigh: 72, torso: 278, neck: 0, footAtF: [116, 163], footF: 188, uarm: 94, farm: 92 },
    end: { root: 'ankle', at: [214, ANK], shin: 100, thigh: 6, torso: 284, neck: -4, footAtF: [116, 163], footF: 188, uarm: 96, farm: 94 },
    layers() { return { bg: () => Gear.bench(30, 128, 168, FLOOR) }; }
  });

  // ------------------------------------------------------------------
  // Presses à 45° — profil (une jambe / pieds hauts)
  // ------------------------------------------------------------------
  const PR = { hip: [112, 176], d: dir(-45) };
  function pressExo(id, nom, consignes, single) {
    R.sideExo({
      id, nom, lot, lotName, consignes, tempo: R.TEMPO.slowDown, hl: ['glutes', 'quads'], floorY: FLOOR,
      pose(p) {
        const a0 = [158, 128], a1 = add(a0, mul(PR.d, 52));
        const ank = lerpPt(a0, a1, p);
        const P = { root: 'hip', at: PR.hip, torso: 214, neck: 26, footAt: ank, kneeSide: -1, foot: 225, footF: 225 };
        if (single) { P.footAtF = [150, 206]; P.footF = 0; }
        else P.footAtF = add(ank, [3, -4]);
        P.handAt = add(PR.hip, [12, 10]); P.elbowSide = 1; P.handAtF = add(P.handAt, R.OFF);
        return P;
      },
      layers() {
        const plate = (J, off) => {
          const u = dir(225), n = R.perp(u);
          const c = add(add(add(J.ankle, mul(n, 12.5)), mul(u, single ? 6 : -4)), off || [0, 0]);
          return Gear.pad(c, 70, 9, 45, C.iron);
        };
        return {
          bg: J => {
            let s = part([...seg([150, 190], [292, 48], 8, 8), rrect(60, FLOOR - 6, 230, 6, 3), rrect(150, 190, 8, FLOOR - 190, 3)], C.metal);
            s += Gear.pad([88, 146], 92, 15, 214, C.pad) + part([rrect(84, PR.hip[1] + 6, 60, 14, 7)], C.padLight);
            s += part([rrect(96, PR.hip[1] + 20, 10, FLOOR - PR.hip[1] - 20, 3)], C.metal);
            return s;
          },
          mid: J => plate(J, [6, -2]),
          front: J => plate(J)
        };
      }
    });
  }
  pressExo('presse-une-jambe', 'Presse une jambe', ['Bassin collé au siège', 'Pied au centre de la plateforme', 'Descente contrôlée'], true);
  pressExo('presse-pieds-hauts', 'Presse pieds hauts', ['Bas du dos collé au dossier', 'Pieds hauts sur la plateforme', 'Ne pas verrouiller les genoux'], false);

  // ------------------------------------------------------------------
  // Extension de hanche machine — profil, appui sur les avant-bras
  // ------------------------------------------------------------------
  const EH = { hip: [150, 120] };
  R.sideExo({
    id: 'extension-hanche-machine', nom: 'Extension de hanche machine', lot, lotName,
    consignes: ['Pousser avec le talon', "Bassin collé à l'appui", 'Retour lent'],
    tempo: R.TEMPO.std, hl: ['glutes'], floorY: FLOOR,
    start: { root: 'hip', at: EH.hip, torso: 6, neck: -12, thigh: 98, shin: 196, foot: 96, thighF: 90, shinF: 180, footF: 180, uarm: 92, farm: 2 },
    end: { root: 'hip', at: EH.hip, torso: 6, neck: -12, thigh: 190, shin: 198, foot: 104, thighF: 90, shinF: 180, footF: 180, uarm: 92, farm: 2 },
    layers() {
      return {
        bg: () => {
          let s = part([rrect(208, 168, 10, FLOOR - 168, 3), rrect(150, 186, 10, FLOOR - 186, 3), rrect(60, FLOOR - 6, 200, 6, 3)], C.metal);
          s += part([rrect(196, 160, 66, 13, 6)], C.pad);              // appui des avant-bras
          s += part([rrect(128, 176, 54, 12, 6)], C.padLight);          // appui du genou
          return s;
        },
        mid: J => {
          const plateC = add(J.ankle, [-12, 4]);
          return part([...seg(plateC, [118, 196], 7, 7)], C.metalDark) + part([circle([118, 196], 6)], C.ironLight) + Gear.pad(plateC, 34, 8, 90, C.iron);
        },
        front: J => Gear.pad(add(J.hip, [14, 22]), 40, 14, 6, C.padLight)
      };
    }
  });

  // ------------------------------------------------------------------
  // Crunch poulie — profil, à genoux face à la poulie haute
  // ------------------------------------------------------------------
  const CR = { knee: [170, 215], tower: 268 };
  function crunchPose(p) {
    const P = { root: 'knee', at: CR.knee, thigh: 90, shin: 180, foot: 180, torso: lerp(292, 368, p), neck: lerp(4, 28, p) };
    P.thighF = 90; P.shinF = 180; P.footF = 180;
    const J = R.solve(P);
    P.handAt = add(add(J.head, mul(J.face, 10)), mul(J.hd, -6)); P.elbowSide = 1;
    P.handAtF = add(P.handAt, R.OFF);
    return P;
  }
  R.sideExo({
    id: 'crunch-poulie', nom: 'Crunch poulie ou machine', lot, lotName,
    consignes: ['Souffler en enroulant', 'Enrouler le buste', 'Hanches immobiles'],
    tempo: R.TEMPO.std, hl: ['abs'], floorY: FLOOR, pose: crunchPose,
    layers() {
      const pul = [CR.tower - 4, 30];
      return {
        bg: () => Gear.cableTower(CR.tower, 16, FLOOR, 30, 1) + Gear.mat(90, 240, FLOOR),
        mid: J => { const a = add(J.wrist, mul(norm(sub(pul, J.wrist)), 16)); return Gear.cable(pul, a); },
        top: J => { const a = add(J.wrist, mul(norm(sub(pul, J.wrist)), 16)); return Gear.rope(a, J.wrist, 4); }
      };
    },
    cues(J, p, ctx, layer) { return layer === 'under' && !ctx.mini ? Cue.arc([170, 158], 86, -66, 8, 0.3) : ''; }
  });
})();
