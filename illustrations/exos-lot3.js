/* Lot 3 : Fessiers B (semaine 2) et nouveautés des semaines 3 à 8 */
(function () {
  const R = window.Rig, { C, Cue, Gear, add, sub, mul, norm, dir, lerp, lerpPt, part, seg, rrect, obox, circle, f, line, rotv, angOf } = R;
  const lot = 3, lotName = 'Lot 3 : Fessiers B et semaines 3 à 8';
  const FLOOR = 224, ANK = FLOOR - 9.5;
  // personne debout de profil (cheville proche en x)
  const stand = (x, o) => Object.assign({ root: 'ankle', at: [x, ANK], shin: 92, thigh: 88, torso: 271, neck: 0, uarm: 92, farm: 90 }, o || {});

  // ------------------------------------------------------------------
  // Squat gobelet — profil
  // ------------------------------------------------------------------
  function gobletPose(p) {
    const P = R.interp(stand(172, { torso: 272 }), stand(172, { shin: 118, thigh: 5, torso: 296, neck: -14 }), p);
    const J = R.solve(P);
    P.handAt = add(add(J.sh, mul(J.front, 20)), mul(J.td, -22)); P.elbowSide = 1;
    P.handAtF = add(P.handAt, R.OFF); P.elbowSideF = 1;
    return P;
  }
  R.sideExo({
    id: 'squat-gobelet', nom: 'Squat gobelet', lot, lotName,
    consignes: ['Descendre bas, dos droit', 'Haltère contre la poitrine', "Genoux dans l'axe des pieds"],
    tempo: R.TEMPO.slowDown, hl: ['glutes', 'quads'], floorY: FLOOR, pose: gobletPose,
    layers() { return { top: J => Gear.dbSide(add(J.wrist, mul(J.td, 4)), angOf(J.td) + 180, 1.1) }; }
  });

  // ------------------------------------------------------------------
  // Fentes arrière — profil (la jambe éloignée recule)
  // ------------------------------------------------------------------
  R.sideExo({
    id: 'fentes-arriere', nom: 'Fentes arrière', lot, lotName,
    consignes: ["Genou avant dans l'axe du pied", 'Grand pas en arrière', 'Buste légèrement penché'],
    tempo: R.TEMPO.slowDown, hl: ['glutes', 'quads'], floorY: FLOOR,
    pose(p) {
      const P = R.interp(stand(196), stand(196, { shin: 96, thigh: 2, torso: 279 }), p);
      const J = R.solve(P);
      const start = add([196, ANK], R.OFF), end = [J.hip[0] - 46, ANK - 4];
      const fx = lerp(start[0], end[0], p), fy = lerp(start[1], end[1], p) - 14 * Math.sin(Math.PI * Math.min(1, p * 1.6));
      P.footAtF = [fx, fy]; P.footF = lerp(0, -34, Math.min(1, p * 1.3));
      // mains sur les hanches
      P.handAt = add(add(J.hip, mul(J.td, 16)), mul(J.front, 6)); P.elbowSide = 1;
      P.handAtF = add(P.handAt, R.OFF);
      return P;
    }
  });

  // ------------------------------------------------------------------
  // Kickback poulie — profil, face à la poulie basse
  // ------------------------------------------------------------------
  const KB = { tower: 262, hip: [172, 112] };
  R.sideExo({
    id: 'kickback-poulie', nom: 'Kickback poulie', lot, lotName,
    consignes: ['Ne pas cambrer le dos', "Pousser le talon vers l'arrière", 'Retour lent'],
    tempo: R.TEMPO.std, hl: ['glutes'], floorY: FLOOR,
    start: { root: 'hip', at: KB.hip, torso: 300, neck: -10, thigh: 98, shin: 112, foot: 4, footF: 0, footAtF: [180, ANK], handAt: [250, 106], handAtF: [252, 104] },
    end: { root: 'hip', at: KB.hip, torso: 300, neck: -10, thigh: 136, shin: 134, foot: 46, footF: 0, footAtF: [180, ANK], handAt: [250, 106], handAtF: [252, 104] },
    layers() {
      return {
        bg: () => Gear.cableTower(KB.tower, 16, FLOOR, FLOOR - 18, 1),
        mid: J => Gear.cable([KB.tower - 4, FLOOR - 18], J.ankle),
        front: J => Gear.ankleStrap(J.ankle)
      };
    },
    cues(J, p, ctx, layer) { return layer === 'under' && !ctx.mini ? Cue.arc(J.hip, 118, 96, 138, 0.3) : ''; }
  });

  // ------------------------------------------------------------------
  // Gainage latéral — vu de face, couchée sur le côté
  // ------------------------------------------------------------------
  R.register({
    id: 'gainage-lateral', nom: 'Gainage latéral', lot, lotName, vue: 'face',
    consignes: ['Hanches hautes', "Coude sous l'épaule", 'Corps aligné'], chrono: true,
    tempo: R.TEMPO.hold,
    draw(p, ctx) {
      const th = lerp(-81, -67, p);                  // inclinaison du corps
      const piv = [180, 229], world = [292, 222];       // pieds (repère du personnage → écran)
      const toWorld = q => add(world, rotv(sub(q, piv), th));
      const toLocal = q => add(piv, rotv(sub(q, world), -th));
      // bras du dessous (côté gauche du dessin = vers le sol) : coude au sol sous l'épaule
      const jL = [180 - 28, 73], jw = toWorld(jL);
      const elbowW = [jw[0] + 2, FLOOR - 6];
      const E = toLocal(elbowW), H = toLocal(add(elbowW, [-6, -2]));
      const g = R.drawFront({ cx: 180, hl: ['obliques'], arms: { L: { E, H }, R: { up: 16, fore: -32, ul: 40, fl: 30 } } }, {});
      let s = Gear.mat(40, 330, FLOOR) + Cue.floor(-20, 380, FLOOR);
      if (!ctx.mini) s += Cue.arrow([200, 212], [200, 168], 0.35 * (1 - p * 0.5));
      s += `<g transform="translate(${f(world[0] - piv[0])} ${f(world[1] - piv[1])}) rotate(${f(th)} ${f(piv[0])} ${f(piv[1])})">${g}</g>`;
      return s;
    }
  });

  // ------------------------------------------------------------------
  // Tractions à l'élastique — vue de face
  // ------------------------------------------------------------------
  R.register({
    id: 'tractions-elastique', nom: "Tractions à l'élastique", lot, lotName, vue: 'face', viewBox: '-44 0 448 309',
    consignes: ['Descente contrôlée', 'Marchepied pour monter', 'Menton au-dessus de la barre'],
    tempo: R.TEMPO.slowDown,
    draw(p, ctx) {
      const cx = 180, barY = 54, grip = 58;
      const dy = lerp(50, -4, p);
      const arms = {};
      for (const sd of [-1, 1]) {
        const j = [cx + sd * 28, 73 + dy], Hh = [cx + sd * grip, barY + 3];
        const E = R.ik(j, 42, Hh, 35, sd < 0 ? -1 : 1);
        arms[sd < 0 ? 'L' : 'R'] = { E, H: Hh };
      }
      const feet = 232 + dy;
      return R.drawFront({ cx, dy, hl: ['lats'], legs: { stand: true, spread: -4 }, floorY: 234 + dy, arms }, {
        bg() {
          let s = part([rrect(cx - 150, 0, 10, 300, 3), rrect(cx + 140, 0, 10, 300, 3)], C.metal);
          s += Cue.floor(-40, 400, 302);
          s += Gear.band([cx - 9, barY], [cx - 20, feet + 4]) + Gear.band([cx + 9, barY], [cx + 20, feet + 4]) + Gear.band([cx - 20, feet + 4], [cx + 20, feet + 4]);
          return s;
        },
        top(J) {
          let s = line([cx - 150, barY], [cx + 150, barY], C.out, 9) + line([cx - 150, barY], [cx + 150, barY], C.metalDark, 5.5);
          for (const sd of [-1, 1]) s += part([circle(J.hands[sd].H, 6)], C.skin);
          if (!ctx.mini) for (const sd of [-1, 1]) s += Cue.arrow([cx + sd * 118, 200], [cx + sd * 118, 140], 0.35);
          return s;
        }
      });
    }
  });

  // ------------------------------------------------------------------
  // Pallof press poulie — profil, la poulie est sur le côté (derrière elle)
  // ------------------------------------------------------------------
  function pallofPose(p) {
    const P = stand(168, { shin: 96, thigh: 84 });
    const J = R.solve(P);
    const chest = add(add(J.sh, mul(J.front, 18)), mul(J.td, -20));
    const reach = add(add(J.sh, mul(J.front, 72)), mul(J.td, -16));
    P.handAt = lerpPt(chest, reach, p); P.elbowSide = 1; P.handAtF = add(P.handAt, [3, -1]); P.elbowSideF = 1;
    return P;
  }
  R.sideExo({
    id: 'pallof-press-poulie', nom: 'Pallof press poulie', lot, lotName,
    consignes: ['Ne pas tourner le buste', 'De côté à la poulie', 'Pousser droit devant'],
    tempo: R.TEMPO.squeeze, hl: ['obliques'], floorY: FLOOR, pose: pallofPose,
    layers() {
      return {
        bg: J => Gear.cableTower(150, 20, FLOOR, 66, 1),
        front: J => Gear.cable(add(add(J.shoulder, mul(J.front, 12)), mul(J.td, -24)), J.wrist),
        top: J => Gear.handle(J.wrist, 90)
      };
    },
    cues(J, p, ctx, layer) { return layer === 'over' && !ctx.mini ? Cue.pill(262, 112, 'Tiens 2 s', ctx.hold) : ''; }
  });

  // ------------------------------------------------------------------
  // Curl pupitre haltère — profil, assise au pupitre
  // ------------------------------------------------------------------
  const PU = { hip: [150, 159] };
  R.sideExo({
    id: 'curl-pupitre-haltere', nom: 'Curl pupitre haltère', lot, lotName,
    consignes: ['Pas de rebond en bas', 'Bras posé derrière le banc', 'Descente lente'],
    tempo: R.TEMPO.slowDown, hl: ['biceps'], floorY: FLOOR,
    start: { root: 'hip', at: PU.hip, torso: 284, thigh: 4, shin: 97, neck: 14, uarm: 48, farm: 68, uarmF: 46, farmF: 20 },
    end: { root: 'hip', at: PU.hip, torso: 284, thigh: 4, shin: 97, neck: 14, uarm: 48, farm: 282, uarmF: 46, farmF: 20 },
    layers() {
      return {
        bg: J => part([rrect(132, PU.hip[1] + 8, 40, 12, 6), rrect(146, PU.hip[1] + 20, 10, FLOOR - PU.hip[1] - 20, 3), rrect(118, FLOOR - 6, 66, 6, 3)], C.metal) +
                 part([rrect(140, PU.hip[1] + 4, 50, 13, 6)], C.padLight),
        front: J => {
          const u = dir(48), n = R.perp(u);
          const c = add(add(J.sh, mul(u, 30)), mul(n, 9.5));
          const foot = [c[0] - 4, FLOOR - 4];
          return part([...seg(add(c, mul(n, 6)), foot, 9, 9), rrect(foot[0] - 22, FLOOR - 6, 44, 6, 3)], C.metal) + Gear.pad(c, 66, 13, 48, C.pad);
        },
        top: J => Gear.dbEnd(add(J.wrist, mul(norm(sub(J.wrist, J.elbow)), 4)), 8.5)
      };
    },
    cues(J, p, ctx, layer) { return layer === 'under' && !ctx.mini ? Cue.arc(J.elbow, 48, 62, -70, 0.3) : ''; }
  });

  // ------------------------------------------------------------------
  // Poulie haute / basse face à la machine (profil) : 3 exercices
  // ------------------------------------------------------------------
  const TW = 262;
  function cableStand(o) { return stand(170, Object.assign({ torso: 276, neck: -4, uarm: 94 }, o)); }

  R.sideExo({
    id: 'extension-poulie-corde', nom: 'Extension poulie corde', lot, lotName,
    consignes: ['Coudes collés au corps', 'Écarter les mains en bas', 'Retour lent'],
    tempo: R.TEMPO.std, hl: ['triceps'], floorY: FLOOR,
    start: cableStand({ farm: 302 }), end: cableStand({ farm: 98 }),
    layers() {
      const pul = [TW - 4, 30];
      return {
        bg: () => Gear.cableTower(TW, 16, FLOOR, 30, 1),
        mid: J => { const a = add(J.wrist, mul(norm(sub(pul, J.wrist)), 16)); return Gear.cable(pul, a); },
        top: J => { const a = add(J.wrist, mul(norm(sub(pul, J.wrist)), 16)); return Gear.rope(a, J.wrist, 4.5); }
      };
    },
    cues(J, p, ctx, layer) { return layer === 'under' && !ctx.mini ? Cue.arc(J.elbow, 46, -50, 92, 0.3) : ''; }
  });

  R.sideExo({
    id: 'curl-marteau-poulie-corde', nom: 'Curl marteau poulie corde', lot, lotName,
    consignes: ['Pouces vers le haut', 'Coudes collés au corps', 'Retour lent'],
    tempo: R.TEMPO.std, hl: ['biceps', 'forearm'], floorY: FLOOR,
    start: cableStand({ farm: 86 }), end: cableStand({ farm: 290 }),
    layers() {
      const pul = [TW - 4, FLOOR - 18];
      return {
        bg: () => Gear.cableTower(TW, 16, FLOOR, FLOOR - 18, 1),
        mid: J => { const a = add(J.wrist, mul(norm(sub(pul, J.wrist)), 16)); return Gear.cable(pul, a); },
        top: J => { const a = add(J.wrist, mul(norm(sub(pul, J.wrist)), 16)); return Gear.rope(a, J.wrist, 4.5); }
      };
    },
    cues(J, p, ctx, layer) { return layer === 'under' && !ctx.mini ? Cue.arc(J.elbow, 46, 80, -62, 0.3) : ''; }
  });

  R.sideExo({
    id: 'extension-poulie-un-bras', nom: 'Extension poulie un bras', lot, lotName,
    consignes: ['Coude collé au corps', 'Bras tendu en bas', 'Retour lent'],
    tempo: R.TEMPO.std, hl: ['triceps'], floorY: FLOOR,
    start: cableStand({ farm: 302, uarmF: 96, farmF: 70 }), end: cableStand({ farm: 98, uarmF: 96, farmF: 70 }),
    layers() {
      const pul = [TW - 4, 30];
      return {
        bg: () => Gear.cableTower(TW, 16, FLOOR, 30, 1),
        mid: J => Gear.cable(pul, J.wrist),
        top: J => Gear.handle(J.wrist, 90)
      };
    },
    cues(J, p, ctx, layer) { return layer === 'under' && !ctx.mini ? Cue.arc(J.elbow, 46, -50, 92, 0.3) : ''; }
  });
})();
