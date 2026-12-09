/* Lot 5 : exercices du cycle 2 (semaines 14 à 25)
 * 5a : fessiers, dos, pecs, épaules — 5b : abdos et bras (dont le bonus) */
(function () {
  const R = window.Rig, { C, Cue, Gear, add, sub, mul, norm, dir, lerp, lerpPt, part, seg, rrect, obox, circle, f, line, rotv, angOf, stand } = R;
  const FLOOR = 224, ANK = FLOOR - 9.5;
  const A = { lot: '5a', lotName: 'Lot 5a : cycle 2 — fessiers, dos, pecs, épaules' };
  const B = { lot: '5b', lotName: 'Lot 5b : cycle 2 — abdos et bras' };
  const st = (x, o) => stand(x, FLOOR, o);
  const reg = (grp, e) => R.sideExo(Object.assign({}, grp, e));
  const dbHang = (J, far) => Gear.dbEnd(add(far ? J.wristF : J.wrist, [0, 4]), 9, { far });

  // =========================== 5a : FESSIERS ===========================
  const BOX = { x1: 205, x2: 292, top: 186 };
  reg(A, {
    id: 'step-up-leste', nom: 'Step-up lesté', viewBox: '42 -38 380 262',
    consignes: ["Pas d'élan avec la jambe arrière", 'Tout le pied sur le banc', 'Redescendre lentement'],
    tempo: R.TEMPO.slowDown, hl: ['glutes', 'quads'], floorY: 222,
    pose(p) {
      const fx = lerp(178, 234, p), fy = lerp(212.5, BOX.top - 12.5, p) - 26 * Math.sin(Math.PI * p);
      return { root: 'ankle', at: [228, BOX.top - 9.5], shin: lerp(100, 92, p), thigh: lerp(15, 88, p), torso: lerp(292, 271, p), neck: lerp(-8, 0, p),
               footAtF: [fx, fy], footF: 14 * Math.sin(Math.PI * p), uarm: lerp(98, 91, p), farm: lerp(96, 90, p) };
    },
    layers() { return { bg: () => Gear.bench(BOX.x1, BOX.x2, BOX.top, 222), farHand: J => dbHang(J, true), top: J => dbHang(J) }; }
  });

  reg(A, {
    id: 'split-squat-bulgare-leste', nom: 'Split squat bulgare lesté',
    consignes: ["Genou dans l'axe du pied", 'Pas assez long', 'Descente contrôlée'],
    tempo: R.TEMPO.slowDown, hl: ['glutes', 'quads'], floorY: FLOOR,
    start: { root: 'ankle', at: [214, ANK], shin: 94, thigh: 72, torso: 278, neck: 0, footAtF: [116, 163], footF: 188, uarm: 92, farm: 91 },
    end: { root: 'ankle', at: [214, ANK], shin: 100, thigh: 6, torso: 284, neck: -4, footAtF: [116, 163], footF: 188, uarm: 92, farm: 91 },
    layers() { return { bg: () => Gear.bench(30, 128, 168, FLOOR), farHand: J => dbHang(J, true), top: J => dbHang(J) }; }
  });

  const S = [104, 161];
  reg(A, {
    id: 'hip-thrust-une-jambe', nom: 'Hip thrust une jambe', viewBox: '-4 60 290 200',
    consignes: ['Bassin bien droit', 'Pied au centre', 'Serrer 1 s en haut'],
    tempo: R.TEMPO.squeeze, hl: ['glutes'], floorY: 222,
    start: { root: 'shoulder', at: S, torso: 220, neck: 14, footAt: [224, 213], kneeSide: -1, thighF: 292, shinF: 16, footF: 300, uarm: 176, farm: 182, uarmF: 176, farmF: 182 },
    end: { root: 'shoulder', at: S, torso: 180, neck: 20, footAt: [224, 213], kneeSide: -1, thighF: 300, shinF: 22, footF: 300, uarm: 176, farm: 182, uarmF: 176, farmF: 182 },
    layers() { return { bg: () => Gear.bench(9, 113, 174, 222) }; },
    cues(J, p, ctx, layer) { return layer === 'over' && !ctx.mini ? Cue.pill(J.hip[0] - 4, 198, 'Serre 1 s', ctx.hold) : ''; }
  });

  reg(A, {
    id: 'rdl-une-jambe', nom: 'RDL une jambe',
    consignes: ['Hanches de face', 'Une main en appui', 'Dos plat'],
    tempo: R.TEMPO.slowDown, hl: ['glutes', 'hams'], floorY: FLOOR,
    pose(p) {
      return { root: 'ankle', at: [176, ANK], shin: lerp(92, 96, p), thigh: lerp(88, 78, p), torso: lerp(272, 345, p), neck: lerp(0, 8, p),
               thighF: lerp(96, 168, p), shinF: lerp(104, 170, p), footF: lerp(10, 80, p),
               uarm: lerp(92, 96, p), farm: lerp(90, 96, p), handAtF: [266, lerp(110, 150, p)] };
    },
    layers() {
      return { bg: () => part([rrect(268, 10, 9, FLOOR - 10, 3), rrect(250, FLOOR - 6, 46, 6, 3)], C.metal), top: J => dbHang(J) };
    }
  });

  // =========================== 5a : DOS ===========================
  const RW = { hip: [140, 114] };
  const rowBase = { root: 'hip', at: RW.hip, torso: 344, neck: 4, footAt: [128, 212.5], kneeSide: -1, thighF: 92, shinF: 180, footF: 180, handAtF: [210, 160] };
  reg(A, {
    id: 'rowing-poulie-un-bras', nom: 'Rowing poulie un bras',
    consignes: ['Coude vers la hanche', 'Genou sur le banc', 'Dos plat'],
    tempo: R.TEMPO.std, hl: ['lats', 'midback'], floorY: 222,
    start: Object.assign({}, rowBase, { uarm: 62, farm: 58 }), end: Object.assign({}, rowBase, { uarm: 212, farm: 98 }),
    layers() {
      const pul = [282, 196];
      return { bg: () => Gear.bench(88, 250, 168, 222) + Gear.cableTower(290, 30, 222, 196, 1), mid: J => Gear.cable(pul, J.wrist), top: J => Gear.handle(J.wrist, 90) };
    }
  });

  const TM = { hip: [140, 168] };
  reg(A, {
    id: 'tirage-machine-prise-large', nom: 'Tirage machine prise large',
    consignes: ['Coudes vers le bas', "Poitrine contre l'appui", 'Retour lent'],
    tempo: R.TEMPO.std, hl: ['lats'], floorY: FLOOR,
    pose(p) {
      const P = { root: 'hip', at: TM.hip, torso: 276, thigh: 2, shin: 96, neck: -4 };
      const J = R.solve(P);
      P.handAt = lerpPt(add(J.sh, [46, -52]), add(J.sh, [14, 16]), p); P.elbowSide = -1;
      P.handAtF = add(P.handAt, R.OFF); P.elbowSideF = -1;
      return P;
    },
    layers() {
      const piv = [238, 20];
      return {
        bg: () => part([rrect(232, 14, 12, FLOOR - 14, 4), rrect(100, FLOOR - 6, 160, 6, 3), rrect(130, TM.hip[1] + 18, 10, FLOOR - TM.hip[1] - 18, 3)], C.metal) +
                  part([rrect(112, TM.hip[1] + 6, 60, 14, 7)], C.padLight) + part([circle(piv, 7)], C.ironLight),
        mid: J => part([...seg(J.wristF, piv, 7, 7)], C.metalDark),
        front: J => Gear.pad(add(J.shoulder, [26, 26]), 54, 14, 96, C.pad),
        top: J => part([obox(J.wrist, 20, 7, 90, 3.5)], C.iron)
      };
    }
  });

  reg(A, {
    id: 'rowing-barre-buste-penche', nom: 'Rowing barre buste penché',
    consignes: ['Dos plat', 'Barre vers le nombril', 'Genoux légèrement fléchis'],
    tempo: R.TEMPO.std, hl: ['lats', 'midback'], floorY: FLOOR,
    pose(p) {
      const P = st(150, { shin: 98, thigh: 66, torso: 330, neck: 4 });
      const J = R.solve(P);
      const hang = add(J.sh, mul(dir(92), 73)), belly = add(add(J.hip, mul(J.td, 22)), mul(J.front, 14));
      P.handAt = lerpPt(hang, belly, p); P.elbowSide = -1; P.handAtF = add(P.handAt, R.OFF); P.elbowSideF = -1;
      return P;
    },
    layers() { return { mid: J => Gear.plate(add(J.wrist, R.OFF), 28), top: J => Gear.barEnd(J.wrist) }; }
  });

  // =========================== 5a : PECS ===========================
  reg(A, {
    id: 'developpe-incline-halteres', nom: 'Développé incliné haltères',
    consignes: ['Omoplates serrées', 'Banc à 30-45°', 'Coudes à 45° du corps'],
    tempo: R.TEMPO.std, hl: ['chest'], floorY: 225,
    pose(p) {
      const P = { root: 'hip', at: [200, 162], torso: 216, thigh: 6, shin: 94, neck: 16 };
      const J = R.solve(P);
      P.handAt = lerpPt(add(J.sh, [4, -16]), add(J.sh, [12, -71]), p); P.elbowSide = -1;
      P.handAtF = add(P.handAt, R.OFF); P.elbowSideF = -1;
      return P;
    },
    layers() {
      return {
        bg: () => Gear.inclineBench(184, 240, 173, 225, 36, 112),
        farHand: J => Gear.dbEnd(add(J.wristF, [0, -4]), 9, { far: true }),
        top: J => Gear.dbEnd(add(J.wrist, [0, -4]), 9)
      };
    }
  });

  R.register(Object.assign({}, A, {
    id: 'ecarte-poulie-bas-haut', nom: 'Écarté poulie, de bas en haut', vue: 'face',
    consignes: ['Bras légèrement fléchis', 'Remonter vers le menton', 'Retour lent'],
    tempo: R.TEMPO.std,
    draw(p, ctx) {
      const cx = 180, arms = {};
      for (const sd of [-1, 1]) {
        const j = [cx + sd * 28, 73];
        const H = lerpPt([cx + sd * 76, 150], [cx + sd * 16, 90], p);
        const E0 = R.ik(j, 42, [cx + sd * 76, 150], 35, sd < 0 ? -1 : 1);
        const E1 = add(lerpPt(j, H, 0.5), [sd * 12, 8]);
        const E = lerpPt(E0, E1, p);
        arms[sd < 0 ? 'L' : 'R'] = { E, H };
      }
      return R.drawFront({ cx, hl: ['chest'], arms }, {
        bg() {
          let s = Cue.floor(-20, 380, 234);
          for (const sd of [-1, 1]) s += Gear.cableTower(cx + sd * 156, 10, 234, 214, -sd);
          return s;
        },
        hand(sd, h) { return Gear.cable([cx + sd * 150, 214], h.H) + part([obox(h.H, 16, 7, 90, 3.5)], C.iron); }
      });
    }
  }));

  const BP = { S: [104, 158] };
  reg(A, {
    id: 'developpe-couche-barre', nom: 'Développé couché barre', viewBox: '10 20 330 228',
    consignes: ['Omoplates serrées', 'Barre vers le bas des pecs', 'Pieds bien au sol'],
    tempo: R.TEMPO.std, hl: ['chest'], floorY: 224,
    pose(p) {
      const P = { root: 'shoulder', at: BP.S, torso: 180, neck: 6, footAt: [228, ANK], kneeSide: -1 };
      const J = R.solve(P);
      P.handAt = lerpPt(add(J.sh, [22, -22]), add(J.sh, [10, -72]), p); P.elbowSide = -1;
      P.handAtF = add(P.handAt, R.OFF); P.elbowSideF = -1;
      return P;
    },
    layers() {
      return {
        bg: () => Gear.bench(40, 196, 171, 224) + part([rrect(52, 60, 8, 112, 3), rrect(44, 60, 22, 8, 3)], C.metal),
        mid: J => Gear.plate(add(J.wrist, R.OFF), 26),
        top: J => Gear.barEnd(J.wrist)
      };
    }
  });

  // =========================== 5a : ÉPAULES (vue de face, assise) ===========================
  const seatedBack = (cx, seatY) => ({
    bg: () => Cue.floor(16, 344, 234) + part([rrect(cx - 6, seatY, 12, 234 - seatY, 3), rrect(cx - 60, 228, 120, 6, 3)], C.metal) + part([rrect(cx - 34, 36, 68, seatY - 30, 14)], C.pad),
    seat: () => part([rrect(cx - 46, seatY - 8, 92, 15, 7)], C.padLight)
  });
  function pressArms(p) { return { up: lerp(86, 162, p), fore: lerp(178, 174, p) }; }
  R.register(Object.assign({}, A, {
    id: 'developpe-epaules-halteres-assis', nom: 'Développé épaules haltères assis', vue: 'face',
    consignes: ['Dos collé au dossier', "Coudes un peu vers l'avant", 'Ne pas verrouiller en haut'],
    tempo: R.TEMPO.std,
    draw(p) {
      const cx = 180, seatY = 176, a = pressArms(p);
      const lay = seatedBack(cx, seatY);
      lay.hand = (sd, h) => Gear.dbSide(add(h.H, [0, -3]), 0, 0.9);
      return R.drawFront({ cx, dy: 30, hl: ['deltoid'], legs: { seated: true, kx: 30, seatY }, arms: { L: a, R: a } }, lay);
    }
  }));

  R.register(Object.assign({}, A, {
    id: 'developpe-arnold', nom: 'Développé Arnold', vue: 'face',
    consignes: ['Tourner les poignets en montant', 'Paumes vers soi en bas', 'Descente lente'],
    tempo: R.TEMPO.slowDown,
    draw(p) {
      const cx = 180, seatY = 176, dy = 30, arms = {};
      for (const sd of [-1, 1]) {
        const j = [cx + sd * 28, 73 + dy];
        // 1re moitié : les coudes s'ouvrent ; 2e moitié : on pousse vers le haut
        const q = Math.min(1, p * 2), r2 = Math.max(0, p * 2 - 1);
        const E0 = [cx + sd * 22, 116 + dy], H0 = [cx + sd * 14, 80 + dy];
        const a1 = pressArms(0), a2 = pressArms(1);
        const E1 = add(j, mul([sd * Math.sin(a1.up * Math.PI / 180), Math.cos(a1.up * Math.PI / 180)], 42));
        const H1 = add(E1, mul([sd * Math.sin(a1.fore * Math.PI / 180), Math.cos(a1.fore * Math.PI / 180)], 35));
        const E2 = add(j, mul([sd * Math.sin(a2.up * Math.PI / 180), Math.cos(a2.up * Math.PI / 180)], 42));
        const H2 = add(E2, mul([sd * Math.sin(a2.fore * Math.PI / 180), Math.cos(a2.fore * Math.PI / 180)], 35));
        const E = r2 > 0 ? lerpPt(E1, E2, r2) : lerpPt(E0, E1, q), H = r2 > 0 ? lerpPt(H1, H2, r2) : lerpPt(H0, H1, q);
        arms[sd < 0 ? 'L' : 'R'] = { E, H };
      }
      const lay = seatedBack(cx, seatY);
      lay.hand = (sd, h) => Gear.dbSide(add(h.H, [0, -3]), 0, 0.9);
      return R.drawFront({ cx, dy, hl: ['deltoid'], legs: { seated: true, kx: 30, seatY }, arms }, lay);
    }
  }));

  R.register(Object.assign({}, A, {
    id: 'elevations-laterales-poulie', nom: 'Élévations latérales poulie, un bras', vue: 'face',
    consignes: ["Jusqu'à hauteur d'épaules", 'Câble devant le corps', 'Retour lent'],
    tempo: R.TEMPO.std,
    draw(p, ctx) {
      const cx = 180, j = [cx + 28, 73];
      const H = lerpPt([cx - 4, 150], [cx + 104, 80], p);
      const E = R.ik(j, 42, H, 35, p < 0.35 ? -1 : 1);
      const pul = [cx - 150, 216];
      const lj = [cx - 28, 73], lH = [cx - 112, 112];
      const lE = R.ik(lj, 42, lH, 35, -1);
      return R.drawFront({ cx, hl: ['deltoid'], arms: { L: { E: lE, H: lH, plain: true }, R: { E, H } } }, {
        bg() {
          let s = Cue.floor(-20, 380, 234) + Gear.cableTower(cx - 156, 10, 234, 216, 1);
          s += Cue.dashed([0, 73], [360, 73], ctx.mini ? 0.6 : lerp(0.45, 0.9, p));
          return s;
        },
        hand(sd, h) { return sd > 0 ? Gear.cable(pul, h.H) + part([obox(h.H, 16, 7, 90, 3.5)], C.iron) : ''; }
      });
    }
  }));

  R.register(Object.assign({}, A, {
    id: 'elevation-laterale-penchee', nom: 'Élévation latérale penchée, un bras', vue: 'face',
    consignes: ["Jusqu'à hauteur d'épaules", 'Tenir un poteau, corps incliné', 'Montée lente'],
    tempo: R.TEMPO.slowDown,
    draw(p, ctx) {
      const th = 12, piv = [180, 229], world = [196, 226];
      const toWorld = q => add(world, rotv(sub(q, piv), th));
      const toLocal = q => add(piv, rotv(sub(q, world), -th));
      const poleX = 66;
      const lj = toWorld([152, 73]);
      const lH = toLocal([poleX + 6, lj[1] + 6]), lE = R.ik([152, 73], 42, lH, 35, -1);
      const up = lerp(6, 92, p);
      const g = R.drawFront({ cx: 180, hl: ['deltoid'], arms: { L: { E: lE, H: lH, plain: true }, R: { up, fore: up - 8 } } }, {
        hand(sd, h) { return sd > 0 ? Gear.dbEnd(add(h.H, mul(h.d2, 3)), 9.5, { depth: [2.5, -2.5] }) : ''; }
      });
      let s = Cue.floor(-20, 380, 234) + part([rrect(poleX - 5, 0, 10, 234, 3)], C.metal);
      s += `<g transform="translate(${f(world[0] - piv[0])} ${f(world[1] - piv[1])}) rotate(${f(th)} ${f(piv[0])} ${f(piv[1])})">${g}</g>`;
      return s;
    }
  }));

  // =========================== 5b : ABDOS ===========================
  const plankPose = (p) => {
    const sh = [222, 174], th = 348.5;
    const hip = sub(sh, mul(dir(th), 66));
    const straight = add(hip, mul(dir(th + 180), 106));
    return { root: 'shoulder', at: sh, torso: th, neck: 6, footAt: lerpPt([104, 212], straight, p), kneeSide: -1, foot: lerp(20, 70, p), uarm: 90, farm: 0 };
  };
  reg(B, {
    id: 'planche', nom: 'Planche', chrono: true,
    consignes: ['Corps aligné', 'Coudes sous les épaules', 'Fessiers serrés'],
    tempo: R.TEMPO.hold, hl: ['abs'], floorY: 222, pose: plankPose,
    layers() { return { bg: () => Gear.mat(30, 300, 222) }; },
    cues(J, p, ctx, layer) { return layer === 'under' ? Cue.dashed(add(J.ankle, [0, -24]), add(J.shoulder, [0, -24]), ctx.mini ? (p > 0.5 ? 0.8 : 0) : Math.max(0, p - 0.6) * 2) : ''; }
  });
  reg(B, {
    id: 'planche-lestee', nom: 'Planche lestée', chrono: true,
    consignes: ['Corps aligné', 'Disque sur le haut du dos', 'Arrêt si le bassin descend'],
    tempo: R.TEMPO.hold, hl: ['abs'], floorY: 222, pose: plankPose,
    layers() {
      return {
        bg: () => Gear.mat(30, 300, 222),
        top: J => part([obox(add(add(J.hip, mul(J.td, 46)), mul(J.post, 16)), 34, 6, angOf(J.td), 2)], C.iron)
      };
    }
  });

  reg(B, {
    id: 'releve-jambes-allongee', nom: 'Relevé de jambes allongée', viewBox: '20 60 310 214',
    consignes: ['Bas du dos plaqué', 'Genoux pliés', 'Descente lente'],
    tempo: R.TEMPO.slowDown, hl: ['abs'], floorY: 222, hairDir: [-1, -0.15],
    start: { root: 'shoulder', at: [100, 209], torso: 180, neck: 0, thigh: 342, shin: 24, foot: 300, uarm: 6, farm: 3 },
    end: { root: 'shoulder', at: [100, 209], torso: 180, neck: 0, thigh: 272, shin: 2, foot: 280, uarm: 6, farm: 3 },
    layers() { return { bg: () => Gear.mat(28, 300, 222) }; }
  });

  reg(B, {
    id: 'roll-out-genoux', nom: 'Roll-out à genoux',
    consignes: ['Ne pas creuser le dos', 'Avancer lentement', 'Arrêt si gêne au ventre'],
    tempo: R.TEMPO.slowDown, hl: ['abs'], floorY: 222,
    pose(p) {
      const P = { root: 'knee', at: [118, 213], thigh: lerp(60, 160, p), shin: 180, foot: 180, thighF: lerp(60, 160, p), shinF: 180, footF: 180,
                  torso: lerp(331, 355, p), neck: lerp(10, -6, p) };
      const J = R.solve(P);
      P.handAt = [J.sh[0] + lerp(9, 62, p), 208]; P.elbowSide = 1; P.handAtF = add(P.handAt, R.OFF);
      return P;
    },
    layers() {
      const wheel = J => part([circle([J.wrist[0], 210], 12)], C.iron) + part([circle([J.wrist[0], 210], 4)], C.ironLight);
      return { bg: () => Gear.mat(40, 330, 222), top: J => wheel(J) };
    }
  });

  reg(B, {
    id: 'gainage-banane', nom: 'Gainage banane', chrono: true, viewBox: '10 60 330 228',
    consignes: ['Bas du dos plaqué', 'Bras et jambes tendus', 'Souffler régulièrement'],
    tempo: R.TEMPO.hold, hl: ['abs'], floorY: 222, hairDir: [-1, 0.1],
    start: { root: 'hip', at: [176, 209], torso: 180, neck: 0, thigh: 0, shin: 0, foot: 290, uarm: 180, farm: 180 },
    end: { root: 'hip', at: [176, 209], torso: 196, neck: -8, thigh: 344, shin: 344, foot: 280, uarm: 194, farm: 194 },
    layers() { return { bg: () => Gear.mat(20, 330, 222) }; }
  });

  // =========================== 5b : BRAS ===========================
  const CS = o => st(170, Object.assign({ torso: 274, neck: -2, uarm: 94 }, o));
  reg(B, {
    id: 'curl-barre-ez', nom: 'Curl barre EZ',
    consignes: ['Pas de balancier', 'Coudes le long du corps', 'Descente lente'],
    tempo: R.TEMPO.slowDown, hl: ['biceps'], floorY: FLOOR,
    start: CS({ farm: 86 }), end: CS({ farm: 292 }),
    layers() { return { top: J => part([circle(add(J.wrist, [0, 1]), 6)], C.metalDark) }; },
    cues(J, p, ctx, layer) { return layer === 'under' && !ctx.mini ? Cue.arc(J.elbow, 46, 80, -62, 0.3) : ''; }
  });

  const LY = { S: [104, 158] };
  reg(B, {
    id: 'barre-au-front-halteres', nom: 'Barre au front haltères', viewBox: '10 20 330 228',
    consignes: ['Coudes fixes', 'Descendre vers le front', 'Remonter sans à-coup'],
    tempo: R.TEMPO.slowDown, hl: ['triceps'], floorY: 224,
    start: { root: 'shoulder', at: LY.S, torso: 180, neck: 6, footAt: [228, ANK], kneeSide: -1, uarm: 258, farm: 168 },
    end: { root: 'shoulder', at: LY.S, torso: 180, neck: 6, footAt: [228, ANK], kneeSide: -1, uarm: 258, farm: 262 },
    layers() {
      const db = J => Gear.dbSide(add(J.wrist, mul(norm(sub(J.wrist, J.elbow)), 4)), angOf(sub(J.wrist, J.elbow)) + 90, 0.9);
      return { bg: () => Gear.bench(40, 196, 171, 224), top: db };
    },
    cues(J, p, ctx, layer) { return layer === 'under' && !ctx.mini ? Cue.arc(J.elbow, 44, 172, 258, 0.3) : ''; }
  });

  reg(B, {
    id: 'curl-bayesien-poulie', nom: 'Curl bayésien poulie',
    consignes: ['Bras derrière le corps', 'Coude fixe', 'Retour lent'],
    tempo: R.TEMPO.std, hl: ['biceps'], floorY: FLOOR,
    pose(p) {
      return st(186, { torso: 276, neck: -2, uarm: 112, farm: 118 - 176 * p, thighF: 98, shinF: 100, uarmF: 90, farmF: 80 });
    },
    layers() {
      const pul = [96, FLOOR - 20];
      return { bg: () => Gear.cableTower(90, 20, FLOOR, FLOOR - 20, -1), front: J => Gear.cable(pul, J.wrist), top: J => Gear.handle(J.wrist, 90) };
    },
    cues(J, p, ctx, layer) { return layer === 'under' && !ctx.mini ? Cue.arc(J.elbow, 46, 118, -58, 0.3) : ''; }
  });

  reg(B, {
    id: 'extension-tete-poulie-corde', nom: 'Extension au-dessus de la tête, poulie corde', viewBox: '0 -36 394 272',
    consignes: ["Coudes vers l'avant", 'Dos à la poulie', 'Tendre au-dessus de la tête'],
    tempo: R.TEMPO.std, hl: ['triceps'], floorY: FLOOR,
    pose(p) { return st(176, { torso: 300, neck: -18, thighF: 100, shinF: 92, uarm: 298, farm: 160 + 142 * p }); },
    layers() {
      const pul = [94, 52];
      const att = J => add(J.wrist, mul(norm(sub(pul, J.wrist)), 15));
      return { bg: () => Gear.cableTower(90, 16, FLOOR, 52, -1), mid: J => Gear.cable(pul, att(J)), top: J => Gear.rope(att(J), J.wrist, 4) };
    },
    cues(J, p, ctx, layer) { return layer === 'under' && !ctx.mini ? Cue.arc(J.elbow, 42, 164, 300, 0.3) : ''; }
  });

  reg(B, {
    id: 'curl-marteau-halteres', nom: 'Curl marteau haltères',
    consignes: ['Pouces vers le haut', 'Coudes collés au corps', 'Pas de balancier'],
    tempo: R.TEMPO.std, hl: ['biceps', 'forearm'], floorY: FLOOR,
    start: CS({ farm: 86 }), end: CS({ farm: 292 }),
    layers() { return { top: J => Gear.dbSide(add(J.wrist, mul(norm(sub(J.wrist, J.elbow)), 3)), angOf(sub(J.wrist, J.elbow)) + 90, 0.9) }; },
    cues(J, p, ctx, layer) { return layer === 'under' && !ctx.mini ? Cue.arc(J.elbow, 46, 80, -62, 0.3) : ''; }
  });

  reg(B, {
    id: 'dips-assistes-machine', nom: 'Dips assistés machine',
    consignes: ['Descendre sans douleur', 'Buste légèrement penché', 'Épaules basses'],
    tempo: R.TEMPO.slowDown, hl: ['triceps', 'chest'], floorY: FLOOR,
    pose(p) {
      return { root: 'shoulder', at: [lerp(172, 170, p), lerp(78, 104, p)], torso: lerp(278, 284, p), neck: 0, thigh: 94, shin: 182, foot: 182, handAt: [178, 146], elbowSide: 1 };
    },
    layers() {
      return {
        bg: () => part([rrect(214, 20, 12, FLOOR - 20, 4), rrect(110, FLOOR - 6, 140, 6, 3), rrect(188, 140, 30, 9, 4)], C.metal),
        front: J => Gear.pad(add(J.knee, [-18, 12]), 62, 12, 0, C.padLight) + part([...seg(add(J.knee, [10, 16]), [214, add(J.knee, [10, 16])[1]], 7, 7)], C.metalDark),
        top: J => part([obox([178, 146], 26, 8, 0, 4)], C.iron)
      };
    }
  });

  reg(B, {
    id: 'curl-poulie-basse', nom: 'Curl poulie basse',
    consignes: ['Coudes collés au corps', 'Buste immobile', 'Retour lent'],
    tempo: R.TEMPO.std, hl: ['biceps'], floorY: FLOOR,
    start: CS({ farm: 86 }), end: CS({ farm: 292 }),
    layers() {
      const pul = [258, FLOOR - 18];
      return { bg: () => Gear.cableTower(262, 16, FLOOR, FLOOR - 18, 1), mid: J => Gear.cable(pul, J.wrist), top: J => part([circle(J.wrist, 6)], C.metalDark) };
    },
    cues(J, p, ctx, layer) { return layer === 'under' && !ctx.mini ? Cue.arc(J.elbow, 46, 80, -62, 0.3) : ''; }
  });

  reg(B, {
    id: 'kickback-triceps-poulie', nom: 'Kickback triceps poulie',
    consignes: ['Bras collé au corps', 'Buste penché, dos plat', 'Tendre complètement'],
    tempo: R.TEMPO.std, hl: ['triceps'], floorY: FLOOR,
    pose(p) { return st(160, { shin: 96, thigh: 72, torso: 322, neck: 8, uarm: 154, farm: lerp(94, 156, p), handAtF: [228, 136] }); },
    layers() {
      const pul = [266, FLOOR - 70];
      return { bg: () => Gear.cableTower(272, 16, FLOOR, FLOOR - 70, 1), front: J => Gear.cable(pul, J.wrist), top: J => Gear.handle(J.wrist, 90) };
    },
    cues(J, p, ctx, layer) { return layer === 'under' && !ctx.mini ? Cue.arc(J.elbow, 40, 94, 158, 0.3) : ''; }
  });
})();
