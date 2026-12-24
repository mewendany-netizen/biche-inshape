/* Lot 6 : remplaçants des bibliothèques (et exercices « plus tard ») */
(function () {
  const R = window.Rig, { C, Cue, Gear, add, sub, mul, norm, dir, lerp, lerpPt, part, seg, rrect, obox, circle, f, line, rotv, angOf, stand } = R;
  const G = { lot: 6, lotName: 'Lot 6 : remplaçants' };
  const FLOOR = 224, ANK = FLOOR - 9.5;
  const st = (x, o) => stand(x, FLOOR, o);
  const reg = e => R.sideExo(Object.assign({}, G, e));
  const regF = e => R.register(Object.assign({}, G, e));
  // dessin de face pivoté (couchée sur le côté, penchée…)
  function rotated(spec, layers, th, piv, world) {
    const g = R.drawFront(spec, layers || {});
    return `<g transform="translate(${f(world[0] - piv[0])} ${f(world[1] - piv[1])}) rotate(${f(th)} ${f(piv[0])} ${f(piv[1])})">${g}</g>`;
  }

  // =========================== JAMBES (de temps en temps, décision du 24/12) ===========================
  reg({
    id: 'leg-extension', nom: 'Leg extension',
    consignes: ['Dos collé au dossier', 'Tendre sans à-coup', 'Retour lent'],
    tempo: R.TEMPO.slowDown, hl: ['quads'], floorY: FLOOR,
    start: { root: 'hip', at: [130, 150], torso: 262, thigh: 2, shin: 98, foot: 8, neck: 0, uarm: 78, farm: 74 },
    end: { root: 'hip', at: [130, 150], torso: 262, thigh: 2, shin: 8, foot: 286, neck: 0, uarm: 78, farm: 74 },
    layers() {
      return {
        bg: () => part([rrect(112, 166, 10, FLOOR - 166, 3), rrect(62, FLOOR - 6, 150, 6, 3), rrect(166, 164, 10, FLOOR - 164, 3)], C.metal) +
                  Gear.pad([101, 108], 92, 15, 262, C.pad) + part([rrect(94, 163, 86, 14, 7)], C.padLight),
        mid: J => {
          // bras de la machine : son axe est au genou, son rouleau devant la cheville
          const d = norm(sub(J.ankle, J.knee));
          return part([...seg(add(J.knee, [0, 4]), add(J.ankle, mul(d, -10)), 6, 6)], C.metalDark) + part([circle(add(J.knee, [0, 4]), 8)], C.metal);
        },
        front: J => {
          const d = norm(sub(J.ankle, J.knee)), devant = mul(R.perp(d), -1);
          return part([circle(add(add(J.ankle, mul(d, -11)), mul(devant, 13)), 8.5)], C.padLight);
        },
        top: J => Gear.handle(add(J.wrist, [0, 3]), 0)
      };
    },
    cues(J, p, ctx, layer) { return layer === 'under' && !ctx.mini ? Cue.arc(J.knee, 84, 82, 28, 0.35) : ''; }
  });

  reg({
    id: 'mollets-machine', nom: 'Mollets assis',
    consignes: ['Talons bien bas', 'Monter sur la pointe', 'Redescendre lentement'],
    tempo: R.TEMPO.slowDown, hl: ['calves'], floorY: FLOOR,
    pose(p) {
      // l'avant du pied reste posé sur la marche, seul le talon bouge
      const foot = lerp(-16, 36, p), appui = [216, 200];
      const footAt = sub(appui, rotv([17, 7], foot)), hip = [140, 146];
      const genou = R.ik(hip, 54, footAt, 52, -1);
      return { root: 'hip', at: hip, torso: 274, neck: 0, footAt, foot, footAtF: add(footAt, R.OFF), handAt: add(genou, [6, -25]), elbowSide: 1 };
    },
    layers(p) {
      const axe = [286, 150];
      const appuiGenou = J => add(J.knee, [-4, -16]);
      const disque = J => R.lerpPt(axe, appuiGenou(J), 0.42);
      return {
        bg: () => part([rrect(122, 172, 10, FLOOR - 172, 3), rrect(axe[0] - 5, axe[1], 10, FLOOR - axe[1], 3), rrect(96, FLOOR - 6, 204, 6, 3)], C.metal) +
                  part([rrect(98, 160, 74, 14, 7)], C.padLight) + part([rrect(204, 206, 26, 12, 3), rrect(210, 214, 10, 8, 1)], C.metalDark),
        mid: J => part([...seg(axe, appuiGenou(J), 8, 8)], C.metalDark) + part([circle(axe, 7)], C.metal),
        front: J => Gear.plate(disque(J), 19) + Gear.pad(appuiGenou(J), 34, 13, 0, C.pad),
        top: J => part([...seg(add(appuiGenou(J), [8, -5]), add(J.wrist, [0, -4]), 5, 5)], C.metalDark)
      };
    },
    cues(J, p, ctx, layer) { return layer === 'under' && !ctx.mini ? Cue.arrow([178, 214], [178, 184], 0.4) : ''; }
  });

  // =========================== FESSIERS ===========================
  reg({
    id: 'extension-45-fessiers', nom: 'Extension 45° orientée fessiers',
    consignes: ['Monter avec les fessiers', 'Dos plat', "S'arrêter corps aligné"],
    tempo: R.TEMPO.std, hl: ['glutes'], floorY: FLOOR,
    pose(p) {
      const P = { root: 'ankle', at: [92, 194], shin: 134, thigh: 134, foot: 352, torso: 72 - 117 * p, neck: lerp(-24, 0, p) };
      const J = R.solve(P);
      P.handAt = add(add(J.shoulder, mul(J.front, 12)), mul(J.td, -16)); P.elbowSide = 1; P.handAtF = add(P.handAt, R.OFF);
      return P;
    },
    layers() {
      return {
        bg: J => part([...seg([94, 206], [96, FLOOR - 4], 8, 8), ...seg([182, 150], [160, FLOOR - 4], 8, 8), ...seg([96, 206], [170, 160], 7, 7), rrect(60, FLOOR - 6, 140, 6, 3)], C.metal) +
                 part([rrect(72, 203, 46, 8, 3)], C.iron) + part([circle([84, 184], 7)], C.padLight),
        front: J => {
          const t = dir(134), ant = mul(R.perp(t), -1);
          return Gear.pad(add(add(J.hip, mul(t, 16)), mul(ant, 17)), 40, 15, 134, C.pad);
        }
      };
    },
    cues(J, p, ctx, layer) { return layer === 'under' ? Cue.dashed(add(J.ankle, [0, -16]), add(add(J.ankle, [0, -16]), mul(dir(-46), 220)), ctx.mini ? (p > 0.5 ? 0.7 : 0) : Math.max(0, p - 0.6) * 1.8) : ''; }
  });

  regF({
    id: 'abduction-couchee-cote', nom: 'Abduction couchée sur le côté', vue: 'face',
    consignes: ['Corps bien aligné', 'Jambe légèrement en arrière', 'Montée lente'],
    tempo: R.TEMPO.slowDown,
    draw(p, ctx) {
      const piv = [180, 229], world = [300, 188];
      const s = Gear.mat(20, 340, FLOOR) + Cue.floor(-20, 380, FLOOR);
      return s + rotated({ cx: 180, hl: ['gmed'], legs: { stand: true, abdR: lerp(0, 38, p) },
        arms: { L: { up: 178, fore: 150, plain: true }, R: { up: 30, fore: -10 } } }, {}, -90, piv, world);
    }
  });

  reg({
    id: 'leg-curl', nom: 'Leg curl (facultatif)',
    consignes: ['Hanches collées au siège', 'Plier complètement', 'Retour lent'],
    tempo: R.TEMPO.std, hl: ['hams'], floorY: FLOOR,
    start: { root: 'hip', at: [130, 156], torso: 266, thigh: 0, shin: 6, foot: 280, neck: 0, uarm: 70, farm: 20 },
    end: { root: 'hip', at: [130, 156], torso: 266, thigh: 0, shin: 104, foot: 20, neck: 0, uarm: 70, farm: 20 },
    layers() {
      return {
        bg: () => part([rrect(116, 170, 10, FLOOR - 170, 3), rrect(70, FLOOR - 6, 180, 6, 3), rrect(186, 160, 10, FLOOR - 160, 3)], C.metal) +
                  Gear.pad([104, 112], 90, 15, 266, C.pad) + part([rrect(96, 164, 90, 14, 7)], C.padLight),
        front: J => Gear.pad(add(J.knee, [-22, -14]), 40, 12, 0, C.pad) +
                    part([circle(add(J.ankle, mul(R.perp(norm(sub(J.ankle, J.knee))), 12)), 9)], C.padLight)
      };
    }
  });

  // =========================== DOS ===========================
  reg({
    id: 'tractions-assistees-machine', nom: 'Tractions assistées machine',
    consignes: ['Descente contrôlée', "Genoux sur l'appui", 'Menton au-dessus de la barre'],
    tempo: R.TEMPO.slowDown, hl: ['lats'], floorY: FLOOR,
    pose(p) { return { root: 'shoulder', at: [lerp(170, 168, p), lerp(77, 18, p)], torso: 272, neck: lerp(0, -10, p), thigh: 96, shin: 186, foot: 186, handAt: [196, 10], elbowSide: 1 }; },
    viewBox: '-10 -30 380 262',
    layers() {
      return {
        bg: () => part([rrect(226, -16, 12, FLOOR + 16, 4), rrect(110, FLOOR - 6, 140, 6, 3), rrect(190, 4, 40, 9, 4)], C.metal),
        front: J => Gear.pad(add(J.knee, [-20, 12]), 62, 12, 0, C.padLight) + part([...seg(add(J.knee, [10, 16]), [226, add(J.knee, [10, 16])[1]], 7, 7)], C.metalDark),
        top: J => part([obox([196, 10], 24, 8, 0, 4)], C.iron)
      };
    }
  });

  regF({
    id: 'tirage-vertical-prise-neutre', nom: 'Tirage vertical prise neutre serrée', vue: 'face',
    consignes: ['Coudes le long du corps', 'Poitrine sortie', 'Retour lent'],
    tempo: R.TEMPO.std,
    draw(p, ctx) {
      const cx = 180, seatY = 170, dy = 24, arms = {};
      for (const sd of [-1, 1]) {
        const j = [cx + sd * 28, 73 + dy];
        const H = lerpPt([cx + sd * 8, -2 + dy], [cx + sd * 8, 76 + dy], p);
        const E = R.ik(j, 42, H, 35, sd < 0 ? -1 : 1);
        arms[sd < 0 ? 'L' : 'R'] = { E, H };
      }
      return R.drawFront({ cx, dy, hl: ['lats'], legs: { seated: true, kx: 30, seatY }, arms }, {
        bg: () => Cue.floor(16, 344, 234) + part([rrect(cx - 6, seatY, 12, 234 - seatY, 3), rrect(cx - 60, 228, 120, 6, 3)], C.metal),
        seat: () => part([rrect(cx - 46, seatY - 8, 92, 15, 7)], C.padLight),
        legs: () => part([...seg([cx - 52, seatY - 2], [cx + 52, seatY - 2], 14, 14)], C.pad),
        top(J) {
          const y = J.hands[1].H[1];
          let s = line([cx, y - 14], [cx, -40], C.cable, 2.4);
          s += part([R.path(`M${cx - 12},${y + 2} L${cx},${y - 14} L${cx + 12},${y + 2} Z`)], C.iron);
          for (const sd of [-1, 1]) s += part([circle(J.hands[sd].H, 5.8)], C.skin);
          return s;
        }
      });
    }
  });

  reg({
    id: 'rowing-assis-poulie', nom: 'Rowing assis poulie',
    consignes: ['Serrer les omoplates', 'Dos droit', 'Tirer vers le nombril'],
    tempo: R.TEMPO.std, hl: ['lats', 'midback'], floorY: FLOOR,
    pose(p) {
      const P = { root: 'hip', at: [120, 182], torso: lerp(290, 268, p), neck: lerp(-6, 0, p), footAt: [226, 196], kneeSide: -1, foot: 300 };
      const J = R.solve(P);
      P.handAt = lerpPt(add(J.sh, [74, 14]), add(add(J.hip, mul(J.td, 24)), mul(J.front, 18)), p); P.elbowSide = 1; P.handAtF = add(P.handAt, R.OFF);
      return P;
    },
    layers() {
      const pul = [262, 186];
      return {
        bg: () => part([rrect(80, 194, 110, 12, 6)], C.padLight) + part([rrect(124, 206, 10, FLOOR - 206, 3), rrect(60, FLOOR - 6, 230, 6, 3)], C.metal) +
                  Gear.cableTower(268, 40, FLOOR, 186, 1) + part([obox([236, 198], 40, 8, 74, 3)], C.iron),
        mid: J => Gear.cable(pul, J.wrist),
        top: J => part([obox(J.wrist, 20, 7, 90, 3.5)], C.iron)
      };
    }
  });

  function facePullPose(p) {
    const P = st(160, { torso: 268, neck: 0 });
    const J = R.solve(P);
    P.handAt = lerpPt(add(J.sh, [72, -6]), add(J.head, [14, 6]), p); P.elbowSide = -1; P.handAtF = add(P.handAt, R.OFF); P.elbowSideF = -1;
    return P;
  }
  reg({
    id: 'face-pull-poulie-corde', nom: 'Face pull poulie corde',
    consignes: ['Coudes hauts', 'Corde vers le visage', 'Écarter les mains'],
    tempo: R.TEMPO.std, hl: ['reardelt', 'midback'], floorY: FLOOR, pose: facePullPose,
    layers() {
      const pul = [256, 52];
      const att = J => add(J.wrist, mul(norm(sub(pul, J.wrist)), 15));
      return { bg: () => Gear.cableTower(262, 16, FLOOR, 52, 1), mid: J => Gear.cable(pul, att(J)), top: J => Gear.rope(att(J), J.wrist, 4.5) };
    }
  });

  reg({
    id: 'pull-over-poulie', nom: 'Pull-over poulie',
    consignes: ['Bras presque tendus', 'Ramener vers les cuisses', 'Buste immobile'],
    tempo: R.TEMPO.std, hl: ['lats'], floorY: FLOOR,
    pose(p) { const a = 300 + 155 * p; return st(162, { shin: 96, thigh: 80, torso: 290, neck: -10, uarm: a, farm: a + 4 }); },
    layers() {
      const pul = [256, 24];
      return { bg: () => Gear.cableTower(262, 12, FLOOR, 24, 1), mid: J => Gear.cable(pul, J.wrist), top: J => part([circle(J.wrist, 6)], C.metalDark) };
    },
    cues(J, p, ctx, layer) { return layer === 'under' && !ctx.mini ? Cue.arc(J.sh, 82, -56, 86, 0.3) : ''; }
  });

  // =========================== ÉPAULES ===========================
  const seatedBack = (cx, seatY) => ({
    bg: () => Cue.floor(16, 344, 234) + part([rrect(cx - 6, seatY, 12, 234 - seatY, 3), rrect(cx - 60, 228, 120, 6, 3)], C.metal) + part([rrect(cx - 34, 36, 68, seatY - 30, 14)], C.pad),
    seat: () => part([rrect(cx - 46, seatY - 8, 92, 15, 7)], C.padLight)
  });
  regF({
    id: 'elevations-laterales-machine', nom: 'Élévations latérales machine', vue: 'face',
    consignes: ["Jusqu'à hauteur d'épaules", 'Coudes contre les appuis', 'Sans élan'],
    tempo: R.TEMPO.std,
    draw(p) {
      const cx = 180, seatY = 176, up = lerp(14, 86, p);
      const lay = seatedBack(cx, seatY);
      lay.hand = (sd, h) => Gear.pad(add(h.j, mul(h.d1, 30)), 26, 13, angOf(h.d1), C.padLight) + part([obox(h.H, 16, 7, 0, 3.5)], C.iron);
      return R.drawFront({ cx, dy: 30, hl: ['deltoid'], legs: { seated: true, kx: 30, seatY }, arms: { L: { up, fore: up - 34 }, R: { up, fore: up - 34 } } }, lay);
    }
  });

  regF({
    id: 'developpe-epaules-machine', nom: 'Développé épaules machine', vue: 'face',
    consignes: ['Dos collé au dossier', "Poignées à hauteur d'épaules", 'Retour contrôlé'],
    tempo: R.TEMPO.std,
    draw(p) {
      const cx = 180, seatY = 176, a = { up: lerp(80, 160, p), fore: lerp(178, 174, p) };
      const lay = seatedBack(cx, seatY);
      const bg = lay.bg;
      lay.bg = () => bg() + part([rrect(cx - 92, 0, 9, 228, 3), rrect(cx + 83, 0, 9, 228, 3)], C.metal);
      lay.hand = (sd, h) => part([...seg(h.H, [cx + sd * 88, h.H[1]], 6, 6)], C.metalDark) + part([obox(h.H, 8, 20, 0, 4)], C.iron);
      return R.drawFront({ cx, dy: 30, hl: ['deltoid'], legs: { seated: true, kx: 30, seatY }, arms: { L: a, R: a } }, lay);
    }
  });

  regF({
    id: 'developpe-militaire-barre', nom: 'Développé militaire barre', vue: 'face',
    consignes: ['Ne pas cambrer', 'Gainage serré', 'Barre devant le visage'],
    tempo: R.TEMPO.std,
    draw(p) {
      const cx = 180, a = { up: lerp(58, 158, p), fore: lerp(174, 176, p), ul: 38, fl: 34 };
      return R.drawFront({ cx, dy: 20, hl: ['deltoid'], arms: { L: a, R: a } }, {
        bg: () => Cue.floor(-20, 380, 254),
        top(J) {
          const y = J.hands[1].H[1] - 3;
          let s = line([cx - 132, y], [cx + 132, y], C.out, 7) + line([cx - 132, y], [cx + 132, y], C.metalDark, 3.8);
          for (const sd of [-1, 1]) s += part([rrect(cx + sd * 112 - 6, y - 24, 12, 48, 4)], C.iron);
          for (const sd of [-1, 1]) s += part([circle(J.hands[sd].H, 5.8)], C.skin);
          return s;
        }
      });
    },
    viewBox: '-10 0 380 262'
  });

  reg({
    id: 'pompes-pike', nom: 'Pompes pike, puis pompes hindoues',
    consignes: ['Fesses hautes', 'Tête vers le sol entre les mains', "Coudes vers l'arrière"],
    tempo: R.TEMPO.slowDown, hl: ['deltoid'], floorY: 222,
    pose(p) { return { root: 'ankle', at: [84, 199.5], shin: 124, thigh: 124, foot: 40, torso: lerp(50, 66, p), neck: lerp(-6, -24, p), handAt: [222, 212], elbowSide: -1, handAtF: [225, 211], elbowSideF: -1 }; },
    layers() { return { bg: () => Gear.mat(40, 300, 222) }; }
  });

  // =========================== PECS ===========================
  const BPS = [104, 158];
  function benchLying(p, near, far) {
    const P = { root: 'shoulder', at: BPS, torso: 180, neck: 6, footAt: [228, ANK], kneeSide: -1 };
    const J = R.solve(P);
    P.handAt = lerpPt(add(J.sh, near[0]), add(J.sh, near[1]), p); P.elbowSide = -1;
    P.handAtF = add(P.handAt, R.OFF); P.elbowSideF = -1;
    return P;
  }
  reg({
    id: 'developpe-couche-halteres', nom: 'Développé couché haltères', viewBox: '10 20 330 228',
    consignes: ['Omoplates serrées', 'Coudes à 45° du corps', 'Descente contrôlée'],
    tempo: R.TEMPO.std, hl: ['chest'], floorY: 224,
    pose: p => benchLying(p, [[20, -16], [10, -72]]),
    layers() {
      return { bg: () => Gear.bench(40, 196, 171, 224), farHand: J => Gear.dbEnd(add(J.wristF, [0, -4]), 9, { far: true }), top: J => Gear.dbEnd(add(J.wrist, [0, -4]), 9) };
    }
  });

  reg({
    id: 'developpe-incline-machine', nom: 'Développé incliné machine',
    consignes: ['Omoplates serrées', 'Dos collé au dossier', 'Retour lent'],
    tempo: R.TEMPO.std, hl: ['chest'], floorY: FLOOR,
    pose(p) {
      const P = { root: 'hip', at: [150, 161], torso: 252, thigh: 2, shin: 96, neck: 8 };
      const J = R.solve(P);
      P.handAt = lerpPt(add(J.sh, [20, -6]), add(J.sh, [50, -54]), p); P.elbowSide = 1;
      P.handAtF = add(P.handAt, R.OFF);
      return P;
    },
    layers() {
      return {
        bg: () => part([rrect(98, 50, 14, FLOOR - 50, 4), rrect(80, FLOOR - 6, 150, 6, 3), rrect(138, 173, 10, FLOOR - 173, 3)], C.metal) +
                  Gear.pad([116, 117], 104, 16, 252, C.pad) + part([rrect(120, 165, 66, 14, 7)], C.padLight),
        mid: J => part([...seg(J.wristF, [106, 54], 7, 7)], C.metalDark),
        top: J => part([obox(J.wrist, 22, 7, 70, 3.5)], C.iron)
      };
    }
  });

  function pushPose(p, ank, handY, a0, a1) {
    const a = lerp(a0, a1, p);
    return { root: 'ankle', at: ank, shin: 180 - a, thigh: 180 - a, torso: 360 - a, foot: 50, neck: -4, handAt: [ank[0] + 172 * Math.cos(a0 * Math.PI / 180) + 6, handY], elbowSide: -1 };
  }
  reg({
    id: 'pompes-inclinees', nom: 'Pompes inclinées',
    consignes: ['Corps gainé', 'Mains sous les épaules', 'Poitrine vers le banc'],
    tempo: R.TEMPO.slowDown, hl: ['chest'], floorY: 222,
    pose: p => { const P = pushPose(p, [56, 198], 164, 35, 21.6); P.handAtF = add(P.handAt, R.OFF); return P; },
    layers() { return { bg: () => Gear.bench(160, 300, 170, 222) }; }
  });

  regF({
    id: 'pec-deck', nom: 'Pec deck', vue: 'face',
    consignes: ['Bras légèrement fléchis', 'Serrer devant la poitrine', 'Retour contrôlé'],
    tempo: R.TEMPO.std,
    draw(p) {
      const cx = 180, seatY = 176, dy = 30, arms = {};
      for (const sd of [-1, 1]) {
        const E = lerpPt([cx + sd * 72, 76 + dy], [cx + sd * 26, 86 + dy], p);
        const H = lerpPt([cx + sd * 76, 40 + dy], [cx + sd * 18, 52 + dy], p);
        arms[sd < 0 ? 'L' : 'R'] = { E, H };
      }
      const lay = seatedBack(cx, seatY);
      lay.hand = (sd, h) => Gear.pad(R.mid(h.E, h.H), 40, 13, angOf(sub(h.H, h.E)), C.padLight);
      return R.drawFront({ cx, dy, hl: ['chest'], legs: { seated: true, kx: 30, seatY }, arms }, lay);
    }
  });

  reg({
    id: 'pompes-au-sol', nom: 'Pompes au sol',
    consignes: ['Corps gainé', 'Coudes à 45° du corps', 'Poitrine près du sol'],
    tempo: R.TEMPO.slowDown, hl: ['chest'], floorY: 222,
    pose: p => { const P = pushPose(p, [40, 198], 214, 19.2, 4); P.handAtF = add(P.handAt, R.OFF); return P; },
    layers() { return { bg: () => Gear.mat(20, 320, 222) }; }
  });

  // =========================== ABDOS ===========================
  reg({
    id: 'bird-dog', nom: 'Bird dog',
    consignes: ['Dos plat', 'Bras et jambe opposés', 'Mouvement lent'],
    tempo: R.TEMPO.squeeze, hl: ['abs', 'glutes'], floorY: 222,
    start: { root: 'hip', at: [140, 153], torso: 347, neck: -6, thigh: 90, shin: 173, foot: 175, thighF: 90, shinF: 173, footF: 175, uarm: 92, farm: 90, uarmF: 92, farmF: 90 },
    end: { root: 'hip', at: [140, 153], torso: 347, neck: -6, thigh: 90, shin: 173, foot: 175, thighF: 182, shinF: 182, footF: 90, uarm: 352, farm: 352, uarmF: 92, farmF: 90 },
    layers() { return { bg: () => Gear.mat(20, 320, 222) }; }
  });

  function pallofPose(p) {
    const P = st(168, { shin: 96, thigh: 84 });
    const J = R.solve(P);
    const chest = add(add(J.sh, mul(J.front, 18)), mul(J.td, -20)), reach = add(add(J.sh, mul(J.front, 72)), mul(J.td, -16));
    P.handAt = lerpPt(chest, reach, p); P.elbowSide = 1; P.handAtF = add(P.handAt, [3, -1]); P.elbowSideF = 1;
    return P;
  }
  reg({
    id: 'pallof-press-elastique', nom: "Pallof press à l'élastique",
    consignes: ['Ne pas tourner le buste', "De côté à l'attache", 'Pousser droit devant'],
    tempo: R.TEMPO.squeeze, hl: ['obliques'], floorY: FLOOR, pose: pallofPose,
    layers() {
      return {
        bg: () => part([rrect(144, 10, 10, FLOOR - 10, 3), rrect(126, FLOOR - 6, 46, 6, 3)], C.metal),
        front: J => Gear.band(add(add(J.shoulder, mul(J.front, 12)), mul(J.td, -24)), J.wrist)
      };
    },
    cues(J, p, ctx, layer) { return layer === 'over' && !ctx.mini ? Cue.pill(262, 112, 'Tiens 2 s', ctx.hold) : ''; }
  });

  regF({
    id: 'gainage-lateral-genoux', nom: 'Gainage latéral sur les genoux', vue: 'face', chrono: true,
    consignes: ['Hanches hautes', 'Genoux pliés', 'Corps aligné'],
    tempo: R.TEMPO.hold,
    draw(p, ctx) {
      const th = lerp(-80, -62, p), piv = [180, 184], world = [262, 214];
      const toWorld = q => add(world, rotv(sub(q, piv), th)), toLocal = q => add(piv, rotv(sub(q, world), -th));
      const jw = toWorld([152, 73]), elbowW = [jw[0] + 2, FLOOR - 6];
      const E = toLocal(elbowW), H = toLocal(add(elbowW, [-6, -2]));
      let s = Gear.mat(40, 330, FLOOR) + Cue.floor(-20, 380, FLOOR);
      if (!ctx.mini) s += Cue.arrow([196, 212], [196, 170], 0.35 * (1 - p * 0.5));
      return s + rotated({ cx: 180, hl: ['obliques'], legs: { stand: true, knees: true }, arms: { L: { E, H }, R: { up: 16, fore: -32, ul: 40, fl: 30 } } }, {}, th, piv, world);
    }
  });
})();
