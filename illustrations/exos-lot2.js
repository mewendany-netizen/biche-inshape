/* Lot 2 : Haut du corps de la semaine 1 */
(function () {
  const R = window.Rig, { C, Cue, Gear, add, sub, mul, dir, lerp, part, seg, rrect, obox, circle, f, line } = R;
  const lot = 2, lotName = 'Lot 2 : Haut du corps (semaine 1)';

  // ------------------------------------------------------------------
  // Tirage vertical — vue de face, assise
  // ------------------------------------------------------------------
  R.register({
    id: 'tirage-vertical', nom: 'Tirage vertical', lot, lotName, vue: 'face',
    consignes: ['Barre vers le haut de la poitrine', 'Poitrine sortie', 'Jamais derrière la nuque'],
    tempo: R.TEMPO.std,
    draw(p, ctx) {
      const cx = 180, seatY = 170, dy = 24;
      const up = lerp(150, 36, p), fore = lerp(170, 176, p);
      return R.drawFront({ cx, dy, hl: ['lats'], legs: { seated: true, kx: 30, seatY }, arms: { L: { up, fore }, R: { up, fore } } }, {
        bg() {
          let s = Cue.floor(16, 344, 234);
          s += part([rrect(cx - 6, seatY, 12, 234 - seatY, 3), rrect(cx - 60, 228, 120, 6, 3)], C.metal);
          return s;
        },
        seat() { return part([rrect(cx - 46, seatY - 8, 92, 15, 7)], C.padLight); },
        legs(K) {
          // boudins au-dessus des cuisses
          return part([...seg([cx - 52, seatY - 2], [cx + 52, seatY - 2], 14, 14)], C.pad);
        },
        top(J) {
          const y = J.hands[1].H[1] - 2;
          let s = line([cx, y], [cx, -40], C.cable, 2.4);
          s += line([cx - 84, y + 9], [cx - 72, y], C.out, 7) + line([cx - 72, y], [cx + 72, y], C.out, 7) + line([cx + 72, y], [cx + 84, y + 9], C.out, 7);
          s += line([cx - 84, y + 9], [cx - 72, y], C.metalDark, 4) + line([cx - 72, y], [cx + 72, y], C.metalDark, 4) + line([cx + 72, y], [cx + 84, y + 9], C.metalDark, 4);
          for (const sd of [-1, 1]) s += part([circle(J.hands[sd].H, 5.8)], C.skin);
          if (!ctx.mini) for (const sd of [-1, 1]) s += Cue.arrow([cx + sd * 112, 40], [cx + sd * 112, 92], 0.35 * (1 - p * 0.6));
          return s;
        }
      });
    }
  });

  // ------------------------------------------------------------------
  // Chest press machine — profil, assise
  // ------------------------------------------------------------------
  const CP = { hip: [150, 161], floor: 224 };
  R.sideExo({
    id: 'chest-press-machine', nom: 'Chest press machine', lot, lotName,
    consignes: ['Omoplates serrées', 'Coudes à 45° du corps', 'Ne pas verrouiller les coudes'],
    tempo: R.TEMPO.std, hl: ['chest'], floorY: CP.floor,
    pose(p) {
      const P = { root: 'hip', at: CP.hip, torso: 264, thigh: 2, shin: 96, neck: 0 };
      const J = R.solve(P);
      const chest = add(J.sh, [22, 10]), reach = add(J.sh, [72, 4]);
      P.handAt = R.lerpPt(chest, reach, p); P.elbowSide = 1;
      return P;
    },
    layers() {
      return {
        bg: () => {
          let s = part([rrect(98, 70, 14, CP.floor - 70, 4), rrect(80, CP.floor - 6, 150, 6, 3), rrect(138, CP.hip[1] + 12, 10, CP.floor - CP.hip[1] - 12, 3)], C.metal);
          s += Gear.pad([118, 123], 100, 16, 264, C.pad);
          s += part([rrect(120, CP.hip[1] + 4, 66, 14, 7)], C.padLight);
          return s;
        },
        mid: J => part([...seg(add(J.wristF, [0, 0]), [112, 76], 7, 7)], C.metalDark),
        top: J => part([R.obox(J.wrist, 22, 7, 90, 3.5)], C.iron)
      };
    }
  });

  // ------------------------------------------------------------------
  // Rowing haltère un bras — profil, genou et main sur le banc
  // ------------------------------------------------------------------
  const RW = { floor: 222, benchTop: 168, hip: [140, 114] };
  R.sideExo({
    id: 'rowing-haltere-un-bras', nom: 'Rowing haltère un bras', lot, lotName,
    consignes: ['Coude vers la hanche', 'Dos plat', 'Buste immobile'],
    tempo: R.TEMPO.std, hl: ['lats', 'midback'], floorY: RW.floor,
    start: { root: 'hip', at: RW.hip, torso: 344, neck: 4, footAt: [128, 212.5], kneeSide: -1, thighF: 92, shinF: 180, footF: 180, uarm: 92, farm: 92, handAtF: [210, 160] },
    end: { root: 'hip', at: RW.hip, torso: 344, neck: 4, footAt: [128, 212.5], kneeSide: -1, thighF: 92, shinF: 180, footF: 180, uarm: 212, farm: 98, handAtF: [210, 160] },
    layers() {
      return {
        bg: () => Gear.bench(88, 250, RW.benchTop, RW.floor),
        top: J => Gear.dbSide(add(J.wrist, [0, 3]), 0, 1)
      };
    },
  });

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
  // Oiseau machine — vue de dos, assise face à la machine
  // ------------------------------------------------------------------
  R.register({
    id: 'oiseau-machine', nom: 'Oiseau machine', lot, lotName, vue: 'dos',
    consignes: ['Épaules basses', 'Bras presque tendus', "Écarter vers l'arrière"],
    tempo: R.TEMPO.std,
    draw(p, ctx) {
      const cx = 180, dy = 24, seatY = 170, sy = 73 + dy;
      const alpha = lerp(28, 86, p);           // angle horizontal du bras : 0 = devant, 90 = sur le côté
      const arms = {};
      for (const sd of [-1, 1]) {
        const j = [cx + sd * 28, sy];
        const proj = Math.sin(alpha * Math.PI / 180);
        const E = [j[0] + sd * 40 * proj, sy + 2], H = [j[0] + sd * 74 * proj, sy + 4];
        arms[sd < 0 ? 'L' : 'R'] = { E, H };
      }
      return R.drawFront({ cx, dy, back: true, hl: ['reardelt', 'midback'], legs: { seatedBack: true, seatY }, arms }, {
        bg() {
          let s = Cue.floor(16, 344, 234);
          s += part([rrect(cx - 10, 20, 20, 214, 5), rrect(cx - 70, 228, 140, 6, 3)], C.metal);
          s += part([rrect(cx - 38, 30, 76, 18, 8)], C.metalDark);
          if (!ctx.mini) for (const sd of [-1, 1]) s += Cue.arrow([cx + sd * 112, 150], [cx + sd * 146, 150], 0.35);
          return s;
        },
        seat() { return part([rrect(cx - 44, seatY - 4, 88, 14, 7), rrect(cx - 6, seatY + 10, 12, 224 - seatY - 10, 3)], C.padLight); },
        behindArm(sd, h) {
          const piv = [cx + sd * 14, 40];
          return part([...seg(piv, [h.H[0], h.H[1] - 12], 7, 7)], C.metalDark) + part([R.obox(h.H, 24, 7, 90, 3.5)], C.iron);
        }
      });
    }
  });

  // ------------------------------------------------------------------
  // Curl incliné haltères — profil, banc incliné
  // ------------------------------------------------------------------
  const CI = { hip: [196, 160], floor: 225 };
  R.sideExo({
    id: 'curl-incline-halteres', nom: 'Curl incliné haltères', lot, lotName,
    consignes: ['Coudes fixes', 'Banc à 30-45°', 'Descendre bras presque tendus'],
    tempo: R.TEMPO.std, hl: ['biceps'], floorY: CI.floor,
    start: { root: 'hip', at: CI.hip, torso: 228, thigh: 4, shin: 94, neck: 18, uarm: 92, farm: 90 },
    end: { root: 'hip', at: CI.hip, torso: 228, thigh: 4, shin: 94, neck: 18, uarm: 92, farm: 288 },
    layers() {
      return {
        bg: () => Gear.inclineBench(178, 236, CI.hip[1] + 11, CI.floor, 48, 100),
        farHand: J => Gear.dbEnd(add(J.wristF, mul(R.norm(sub(J.wristF, J.elbowF)), 4)), 8.5, { far: true }),
        top: J => Gear.dbEnd(add(J.wrist, mul(R.norm(sub(J.wrist, J.elbow)), 4)), 8.5)
      };
    },
    cues(J, p, ctx, layer) {
      if (layer === 'under' && !ctx.mini) return Cue.arc(J.elbow, 50, 70, -55, 0.3);
      return '';
    }
  });

  // ------------------------------------------------------------------
  // Extension haltère assise au-dessus de la tête — profil
  // ------------------------------------------------------------------
  const EX = { hip: [168, 170], floor: 233 };
  R.sideExo({
    id: 'extension-haltere-assise', nom: 'Extension haltère assise au-dessus de la tête', lot, lotName,
    consignes: ["Coudes vers l'avant", 'Deux mains, dos adossé', 'Descendre derrière la tête'],
    tempo: R.TEMPO.std, hl: ['triceps'], floorY: EX.floor,
    start: { root: 'hip', at: EX.hip, torso: 268, thigh: 2, shin: 96, neck: 0, uarm: 280, farm: 122 },
    end: { root: 'hip', at: EX.hip, torso: 268, thigh: 2, shin: 96, neck: 0, uarm: 278, farm: 274 },
    layers() {
      return {
        bg: () => Gear.inclineBench(150, 206, EX.hip[1] + 11, EX.floor, 86, 104),
        top: J => {
          const d = R.norm(sub(J.wrist, J.elbow));
          return Gear.dbSide(add(J.wrist, mul(d, 9)), R.angOf(d), 1.05);
        }
      };
    },
    cues(J, p, ctx, layer) {
      if (layer === 'under' && !ctx.mini) return Cue.arc(J.elbow, 48, 130, 262, 0.3);
      return '';
    }
  });

  // ------------------------------------------------------------------
  // Dead bug — profil, allongée sur le dos
  // ------------------------------------------------------------------
  R.sideExo({
    id: 'dead-bug', nom: 'Dead bug', lot, lotName, viewBox: '20 78 300 207',
    consignes: ['Bas du dos plaqué', 'Bras et jambe opposés', 'Souffler en tendant'],
    tempo: R.TEMPO.slowDown, hl: ['abs'], floorY: 222, hairDir: [-1, -0.15],
    start: { root: 'shoulder', at: [100, 209], torso: 180, neck: 0, thigh: 270, shin: 0, foot: 280,
             thighF: 270, shinF: 0, footF: 280, uarm: 270, farm: 270, uarmF: 270, farmF: 270 },
    end: { root: 'shoulder', at: [100, 209], torso: 180, neck: 0, thigh: 270, shin: 0, foot: 280,
           thighF: 352, shinF: 352, footF: 300, uarm: 217, farm: 214, uarmF: 270, farmF: 270 },
    layers() { return { bg: () => Gear.mat(28, 300, 222) }; }
  });
})();
