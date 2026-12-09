/* Lot 1 : les 2 dessins tests + Fessiers A de la semaine 1 */
(function () {
  const R = window.Rig, { C, Cue, Gear, add, sub, mul, dir, lerp, part, seg, rrect, obox, circle, f } = R;
  const lot = 1, lotName = 'Lot 1 : Fessiers A (semaine 1)';

  // ------------------------------------------------------------------
  // Élévations latérales haltères — vue de face
  // ------------------------------------------------------------------
  R.register({
    id: 'elevations-laterales-halteres', nom: 'Élévations latérales haltères', lot, lotName, vue: 'face',
    consignes: ["Jusqu'à hauteur d'épaules", "Bras légèrement vers l'avant", 'Pouces légèrement vers le haut'],
    tempo: R.TEMPO.std,
    draw(p, ctx) {
      const th = lerp(9, 88, p), bend = lerp(4, 9, p);
      const cueOp = ctx.mini ? (p > 0.5 ? 0.9 : 0.45) : lerp(0.45, 0.95, p);
      return R.drawFront({ cx: 180, hl: ['deltoid'], arms: { L: { up: th, fore: th - bend }, R: { up: th, fore: th - bend } } }, {
        bg() {
          let s = Cue.floor(16, 344, 234) + Cue.dashed([20, 73], [340, 73], cueOp);
          if (!ctx.mini) s += Cue.label(340, 64, "hauteur d'épaules", cueOp);
          for (const sd of [-1, 1]) s += Cue.arc([180 + sd * 28, 73], 92, sd > 0 ? 66 : 114, sd > 0 ? 12 : 168, 0.35);
          return s;
        },
        hand(sd, h) { return Gear.dbEnd(add(h.H, mul(h.d2, 3)), 10.5, { depth: [sd * 2.5, -2.5] }); }
      });
    }
  });

  // ------------------------------------------------------------------
  // Hip thrust barre — profil
  // ------------------------------------------------------------------
  const HT = { S: [104, 161], A: [224, 213], floor: 222 };
  function hipThrustPose(p) {
    return { root: 'shoulder', at: HT.S, torso: lerp(220, 180, p), neck: lerp(14, 20, p), footAt: HT.A, kneeSide: -1 };
  }
  function barAt(J) { return add(add(J.hip, mul(J.front, 16)), mul(J.td, -2)); }
  R.sideExo({
    id: 'hip-thrust-barre', nom: 'Hip thrust barre', lot, lotName, viewBox: '-4 76 268 185',
    consignes: ['Serrer les fessiers 1 s en haut', 'Pousser dans les talons', 'Menton légèrement rentré'],
    tempo: R.TEMPO.squeeze, hl: ['glutes'], floorY: HT.floor,
    pose(p) { const P = hipThrustPose(p); const J = R.solve(P); P.handAt = barAt(J); return P; },
    layers(p, ctx) {
      return {
        bg: () => Gear.bench(9, 113, 174, HT.floor),
        mid: J => Gear.plate(add(barAt(J), R.OFF), 30),
        top: J => part([circle(barAt(J), 9)], C.foam) + Gear.barEnd(barAt(J))
      };
    },
    cues(J, p, ctx, layer) {
      if (layer === 'under') return Cue.dashed([60, 161], [262, 161], ctx.mini ? (p > 0.5 ? 0.85 : 0) : Math.max(0, (p - 0.6) / 0.4) * 0.85);
      if (!ctx.mini) return Cue.pill(J.hip[0] - 4, 198, 'Serre 1 s', ctx.hold);
      return '';
    }
  });

  // ------------------------------------------------------------------
  // RDL haltères — profil
  // ------------------------------------------------------------------
  R.sideExo({
    id: 'rdl-halteres', nom: 'RDL haltères', lot, lotName,
    consignes: ['Dos plat', "Fesses vers l'arrière", 'Haltères près des jambes'],
    tempo: R.TEMPO.slowDown, hl: ['glutes', 'hams'], floorY: 226,
    start: { root: 'ankle', at: [165, 216.5], shin: 92, thigh: 88, torso: 271, neck: 0, uarm: 87, farm: 85 },
    end: { root: 'ankle', at: [165, 216.5], shin: 96, thigh: 71, torso: 331, neck: 6, uarm: 108, farm: 108 },
    layers() {
      return {
        farHand: J => Gear.dbEnd(add(J.wristF, [0, 4]), 9, { far: true }),
        top: J => Gear.dbEnd(add(J.wrist, [0, 4]), 9)
      };
    },
    cues(J, p, ctx, layer) {
      if (layer !== 'under') return '';
      const op = ctx.mini ? (p > 0.5 ? 0.85 : 0) : Math.max(0, (p - 0.55) / 0.45) * 0.85;
      const a = add(add(J.hip, mul(J.post, 16)), mul(J.td, -6)), b = add(add(J.shoulder, mul(J.post, 15)), mul(J.td, 22));
      let s = Cue.dashed(a, b, op);
      if (!ctx.mini) s += Cue.arrow(add(J.hip, [-26, -4]), add(J.hip, [-56, -4]), 0.35);
      return s;
    }
  });

  // ------------------------------------------------------------------
  // Hip thrust machine — profil
  // ------------------------------------------------------------------
  const PIV = [292, 132];
  R.sideExo({
    id: 'hip-thrust-machine', nom: 'Hip thrust machine', lot, lotName, viewBox: '-4 66 306 211',
    consignes: ['Serrer les fessiers 1 s en haut', 'Pousser dans les talons', 'Menton légèrement rentré'],
    tempo: R.TEMPO.squeeze, hl: ['glutes'], floorY: HT.floor,
    pose(p) { const P = hipThrustPose(p); const J = R.solve(P); P.handAt = add(barAt(J), [-10, 2]); return P; },
    layers() {
      return {
        bg: () => {
          let s = part([rrect(286, 124, 12, HT.floor - 124, 4), rrect(250, HT.floor - 7, 60, 7, 3)], C.metal);
          s += Gear.bench(9, 113, 174, HT.floor, { color: C.pad });
          return s;
        },
        mid: J => {
          const B = add(barAt(J), R.OFF);
          return part([...seg(add(B, [8, 0]), PIV, 8, 8)], C.metalDark) + part([circle(PIV, 7)], C.ironLight);
        },
        top: J => Gear.pad(add(barAt(J), [0, 2]), 34, 17, 0, C.padLight)
      };
    },
    cues(J, p, ctx, layer) {
      if (layer === 'under') return Cue.dashed([60, 161], [262, 161], ctx.mini ? (p > 0.5 ? 0.85 : 0) : Math.max(0, (p - 0.6) / 0.4) * 0.85);
      if (!ctx.mini) return Cue.pill(J.hip[0] - 4, 198, 'Serre 1 s', ctx.hold);
      return '';
    }
  });

  // ------------------------------------------------------------------
  // Pont fessier au sol — profil, allongée
  // ------------------------------------------------------------------
  R.sideExo({
    id: 'pont-fessier-au-sol', nom: 'Pont fessier au sol', lot, lotName, viewBox: '22 118 244 168',
    consignes: ['Serrer les fessiers 1 s en haut', 'Pousser dans les talons', 'Pieds proches des fesses'],
    tempo: R.TEMPO.squeeze, hl: ['glutes'], floorY: 222, hairDir: [-1, -0.15],
    start: { root: 'shoulder', at: [95, 209], torso: 180, neck: 0, footAt: [204, 212.5], kneeSide: -1, uarm: 6, farm: 3 },
    end: { root: 'shoulder', at: [95, 209], torso: 155, neck: 25, footAt: [204, 212.5], kneeSide: -1, uarm: 6, farm: 3 },
    layers() { return { bg: () => Gear.mat(30, 250, 222) }; },
    cues(J, p, ctx, layer) {
      if (layer === 'over' && !ctx.mini) return Cue.pill(J.hip[0] + 6, 146, 'Serre 1 s', ctx.hold);
      return '';
    }
  });

  // ------------------------------------------------------------------
  // Step-up sur banc bas — profil
  // ------------------------------------------------------------------
  const BOX = { x1: 205, x2: 292, top: 186, floor: 222 };
  R.sideExo({
    id: 'step-up-banc-bas', nom: 'Step-up sur banc bas', lot, lotName, viewBox: '42 -38 380 262',
    consignes: ["Pas d'élan avec la jambe arrière", 'Tout le pied sur le banc', 'Redescendre lentement'],
    tempo: R.TEMPO.slowDown, hl: ['glutes', 'quads'], floorY: BOX.floor,
    pose(p) {
      const near = [228, BOX.top - 9.5];
      const fx = lerp(178, 234, p), fy = lerp(212.5, BOX.top - 12.5, p) - 26 * Math.sin(Math.PI * p);
      return { root: 'ankle', at: near, shin: lerp(100, 92, p), thigh: lerp(15, 88, p), torso: lerp(292, 271, p), neck: lerp(-8, 0, p),
               footAtF: [fx, fy], footF: 14 * Math.sin(Math.PI * p), uarm: lerp(70, 90, p), farm: lerp(62, 86, p), uarmF: lerp(108, 92, p), farmF: lerp(96, 88, p) };
    },
    layers() { return { bg: () => Gear.bench(BOX.x1, BOX.x2, BOX.top, BOX.floor) }; },
    cues(J, p, ctx, layer) {
      if (layer === 'under' && !ctx.mini) return Cue.arrow([310, 150], [310, 92], 0.35);
      return '';
    }
  });

  // ------------------------------------------------------------------
  // Abduction machine — vue de face, assise
  // ------------------------------------------------------------------
  R.register({
    id: 'abduction-machine', nom: 'Abduction machine', lot, lotName, vue: 'face',
    consignes: ['Bassin stable', 'Écarter sans élan', 'Contrôler le retour'],
    tempo: R.TEMPO.std,
    draw(p, ctx) {
      const cx = 180, seatY = 168, kx = lerp(17, 47, p);
      return R.drawFront({ cx, dy: 22, hl: ['gmed'], legs: { seated: true, kx, seatY }, arms: { L: { up: 24, fore: 13 }, R: { up: 24, fore: 13 } } }, {
        bg() {
          let s = Cue.floor(16, 344, 234);
          if (!ctx.mini) for (const sd of [-1, 1]) s += Cue.arrow([cx + sd * 92, 196], [cx + sd * 122, 196], 0.35);
          s += part([rrect(cx - 6, seatY, 12, 234 - seatY, 3), rrect(cx - 60, 228, 120, 6, 3)], C.metal);
          s += part([rrect(cx - 40, 50, 80, seatY - 46, 14)], C.pad);
          return s;
        },
        seat() { return part([rrect(cx - 50, seatY - 8, 100, 15, 7)], C.padLight); },
        legs(K) {
          let s = '';
          for (const sd of [-1, 1]) {
            const k = K[sd];
            const padC = [k[0] + sd * 15, k[1] + 4];
            s += part([...seg(add(padC, [0, 14]), [cx + sd * 10, seatY + 30], 6, 6)], C.metalDark);
            s += part([rrect(padC[0] - 6, padC[1] - 19, 12, 38, 6)], C.pad);
          }
          return s;
        },
        hand(sd, h) { return part([R.obox(h.H, 18, 6, 0, 3)], C.iron); }
      });
    }
  });
})();
