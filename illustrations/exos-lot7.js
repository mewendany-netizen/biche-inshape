/* Lot 7 : échauffements (fessiers puis haut du corps) */
(function () {
  const R = window.Rig, { C, Cue, Gear, add, sub, mul, norm, dir, lerp, lerpPt, part, seg, rrect, obox, circle, ellipse, f, line, rotv, angOf, stand } = R;
  const G = { lot: 7, lotName: 'Lot 7 : échauffements' };
  const FLOOR = 222;
  const reg = e => R.sideExo(Object.assign({}, G, e));
  const regF = e => R.register(Object.assign({}, G, e));
  const alias = (srcId, e) => { const src = R.EXOS.find(x => x.id === srcId); if (src) R.register(Object.assign({}, src, G, e)); };
  const shoeFront = (c, r) => part([ellipse(c, 11, 6, r || 0)], C.shoe);

  // =========================== FESSIERS ===========================
  reg({
    id: 'echauf-montee-jambe-mur', nom: 'Montée de jambe tendue, assise dos au mur',
    consignes: ['Genou tendu, monter lentement'], tempo: R.TEMPO.std, floorY: FLOOR,
    start: { root: 'hip', at: [120, 208], torso: 270, neck: 0, thigh: 0, shin: 0, foot: 280, thighF: 0, shinF: 0, footF: 280, handAt: [140, 214], handAtF: [143, 212] },
    end: { root: 'hip', at: [120, 208], torso: 270, neck: 0, thigh: 332, shin: 332, foot: 252, thighF: 0, shinF: 0, footF: 280, handAt: [140, 214], handAtF: [143, 212] },
    layers() { return { bg: () => part([rrect(70, 20, 30, FLOOR - 20, 3)], '#C9D9E6', { ow: 1.4 }) + Gear.mat(90, 300, FLOOR) }; }
  });

  reg({
    id: 'echauf-90-90-genoux-dresses', nom: 'Passage 90/90 vers genoux dressés',
    consignes: ['Buste droit en haut'], tempo: R.TEMPO.squeeze, floorY: FLOOR,
    start: { root: 'knee', at: [182, 213], thigh: 32, shin: 180, foot: 180, thighF: 32, shinF: 180, footF: 180, torso: 274, neck: 0, uarm: 96, farm: 70 },
    end: { root: 'knee', at: [182, 213], thigh: 90, shin: 180, foot: 180, thighF: 90, shinF: 180, footF: 180, torso: 271, neck: 0, uarm: 96, farm: 70 },
    layers() { return { bg: () => Gear.mat(80, 280, FLOOR) }; },
    cues(J, p, ctx, layer) { return layer === 'over' && !ctx.mini ? Cue.pill(J.hip[0] + 64, 60, 'Tiens 3 s', ctx.hold) : ''; }
  });

  regF({
    id: 'echauf-90-90-jambe-arriere', nom: 'Levé de la jambe arrière en position 90/90', vue: 'face',
    consignes: ['Bassin immobile'], tempo: R.TEMPO.std,
    draw(p, ctx) {
      const cx = 172, seatY = 206, lift = lerp(0, 26, p);
      return R.drawFront({ cx, dy: 66, legs: { seatedBack: true, seatY }, arms: { L: { up: 30, fore: 18, plain: true }, R: { up: 24, fore: 10 } } }, {
        seat() {
          // jambe arrière (droite du dessin) : cuisse sur le côté, tibia vers l'arrière ; elle se soulève
          const hipR = [cx + 16, seatY - 6], kneeR = [cx + 74, seatY + 4 - lift], footR = [cx + 86, seatY - 8 - lift * 1.2];
          let s = part([...seg(kneeR, footR, 16, 11), ...seg(hipR, kneeR, 26, 18)], C.legs);
          s += shoeFront(add(footR, [6, -3]), -60);
          return Gear.mat(20, 340, 228) + Cue.floor(-20, 380, 228) + s;
        },
        torso() {
          // jambe avant (gauche du dessin) : cuisse vers nous, tibia devant le bassin
          const hipL = [cx - 16, seatY - 4], kneeL = [cx - 62, seatY + 14], footL = [cx + 24, seatY + 16];
          return part([...seg(hipL, kneeL, 26, 18), ...seg(kneeL, footL, 17, 11)], C.legs) + shoeFront(add(footL, [8, 0]), 0) +
                 (ctx.mini ? '' : Cue.arrow([cx + 112, 214], [cx + 112, 180], 0.35));
        }
      });
    }
  });

  reg({
    id: 'echauf-rock-back', nom: 'Rock back adducteurs',
    consignes: ['Dos plat en reculant'], tempo: R.TEMPO.slowDown, floorY: FLOOR,
    pose(p) {
      return { root: 'knee', at: [138, 212], thigh: lerp(90, 56, p), shin: 180, foot: 180, thighF: lerp(90, 56, p), shinF: 180, footF: 180,
               torso: lerp(347, 352, p), neck: -6, handAt: [218, 214], handAtF: [221, 213], elbowSide: 1 };
    },
    layers() { return { bg: () => Gear.mat(40, 300, FLOOR) }; },
    cues(J, p, ctx, layer) { return layer === 'under' && !ctx.mini ? Cue.arrow([96, 140], [62, 156], 0.35) : ''; }
  });

  regF({
    id: 'echauf-papillon-leste', nom: 'Papillon lesté', vue: 'face', chrono: true,
    consignes: ['Laisser descendre les genoux'], tempo: R.TEMPO.std,
    draw(p, ctx) {
      const cx = 180, seatY = 200, ky = lerp(184, 198, p);
      const kL = [cx - 66, ky], kR = [cx + 66, ky], ft = [cx, 214];
      return R.drawFront({ cx, dy: 62, legs: { seatedBack: true, seatY }, arms: { L: { up: 12, fore: -8 }, R: { up: 12, fore: -8 } } }, {
        seat: () => Gear.mat(20, 340, 226) + Cue.floor(-20, 380, 226),
        torso() {
          let s = '';
          for (const [k, sd] of [[kL, -1], [kR, 1]]) s += part([...seg([cx + sd * 16, seatY - 4], k, 26, 18), ...seg(k, add(ft, [sd * 8, 0]), 17, 11)], C.legs);
          s += shoeFront(add(ft, [-9, 2]), 70) + shoeFront(add(ft, [9, 2]), -70);
          s += Gear.dbEnd(add(kL, [0, -14]), 8) + Gear.dbEnd(add(kR, [0, -14]), 8);
          if (!ctx.mini) s += Cue.arrow([cx - 108, 168], [cx - 108, 196], 0.35) + Cue.arrow([cx + 108, 168], [cx + 108, 196], 0.35);
          return s;
        }
      });
    }
  });

  regF({
    id: 'echauf-passage-jambe-halteres', nom: 'Passage de jambe tendue par-dessus deux haltères', vue: 'face',
    consignes: ['Jambe tendue au-dessus'], tempo: R.TEMPO.std,
    draw(p, ctx) {
      const cx = 170, seatY = 190;
      const fx = lerp(cx + 26, cx + 110, p), fy = lerp(226, 226, p) - 46 * Math.sin(Math.PI * p);
      return R.drawFront({ cx, dy: 56, legs: { seatedBack: true, seatY }, arms: { L: { up: 36, fore: 28, plain: true }, R: { up: 36, fore: 28 } } }, {
        seat: () => Gear.mat(10, 350, 232) + Cue.floor(-20, 380, 232) + Gear.dbEnd([cx + 60, 223], 8) + Gear.dbEnd([cx + 76, 223], 8),
        torso() {
          let s = part([...seg([cx - 14, seatY - 2], [cx - 26, 226], 26, 13)], C.legs) + shoeFront([cx - 28, 228], 0);
          s += part([...seg([cx + 14, seatY - 2], [fx, fy], 26, 13)], C.legs) + shoeFront([fx + 1, fy + 2], 0);
          if (!ctx.mini) s += Cue.arc([cx + 68, 232], 50, 196, 344, 0.3);
          return s;
        }
      });
    }
  });

  alias('pont-fessier-au-sol', { id: 'echauf-pont-fessier', nom: 'Pont fessier au poids du corps', consignes: ['Serrer les fessiers en haut'] });

  // =========================== HAUT DU CORPS ===========================
  regF({
    id: 'echauf-cercles-bras', nom: 'Cercles de bras et de poignets', vue: 'face', chrono: true,
    consignes: ['Grands cercles lents'], tempo: [[2.4, 0, 1]],
    draw(p, ctx) {
      const cx = 180, a = p * Math.PI * 2, arms = {};
      for (const sd of [-1, 1]) {
        const j = [cx + sd * 28, 73];
        const H = [cx + sd * 104 + 12 * Math.cos(a) * sd, 70 + 12 * Math.sin(a)];
        const E = add(lerpPt(j, H, 0.52), [0, -2]);
        arms[sd < 0 ? 'L' : 'R'] = { E, H };
      }
      return R.drawFront({ cx, arms }, {
        bg() {
          let s = Cue.floor(16, 344, 234);
          if (!ctx.mini) for (const sd of [-1, 1]) s += Cue.arc([cx + sd * 104, 70], 26, -150, 160, 0.35);
          return s;
        }
      });
    }
  });

  function quadBase(o) { return Object.assign({ root: 'hip', at: [140, 160], torso: 347, neck: -6, thigh: 90, shin: 180, foot: 180, thighF: 90, shinF: 180, footF: 180, uarmF: 92, farmF: 90 }, o); }
  reg({
    id: 'echauf-rotation-buste-4-pattes', nom: 'Rotation du buste à quatre pattes, main derrière la tête',
    consignes: ['Suivre la main des yeux'], tempo: R.TEMPO.std, floorY: FLOOR,
    pose(p) {
      const P = quadBase({ neck: lerp(-6, -40, p) });
      const J = R.solve(P);
      P.handAt = add(add(J.head, mul(J.face, -9)), mul(J.hd, 3));
      P.elbowAt = add(J.sh, [lerp(4, -4, p), lerp(34, -34, p)]);
      return P;
    },
    layers() { return { bg: () => Gear.mat(20, 320, FLOOR) }; },
    cues(J, p, ctx, layer) { return layer === 'under' && !ctx.mini ? Cue.arrow([250, 120], [250, 60], 0.35) : ''; }
  });

  reg({
    id: 'echauf-pompes-scapulaires', nom: 'Pompes scapulaires, mains sur un banc',
    consignes: ['Bras tendus, seules les omoplates bougent'], tempo: R.TEMPO.std, hl: [], floorY: FLOOR,
    pose(p) {
      const a = lerp(35.5, 38, p);
      return { root: 'ankle', at: [56, 198.5], shin: 180 - a, thigh: 180 - a, torso: 360 - a, foot: 50, neck: -4, handAt: [206, 166], handAtF: [209, 165] };
    },
    layers() { return { bg: () => Gear.bench(160, 300, 170, FLOOR) }; },
    cues(J, p, ctx, layer) { return layer === 'under' && !ctx.mini ? Cue.arrow([250, 110], [250, 82], 0.35) : ''; }
  });

  regF({
    id: 'echauf-ecartes-elastique', nom: "Écartés à l'élastique, bras tendus", vue: 'face',
    consignes: ['Omoplates serrées'], tempo: R.TEMPO.std,
    draw(p, ctx) {
      const cx = 180, arms = {};
      for (const sd of [-1, 1]) {
        const j = [cx + sd * 28, 73];
        const H = lerpPt([cx + sd * 20, 82], [cx + sd * 110, 76], p);
        const E = add(lerpPt(j, H, 0.55), [sd * 4 * (1 - p), 2]);
        arms[sd < 0 ? 'L' : 'R'] = { E, H };
      }
      return R.drawFront({ cx, hl: ['reardelt'], arms }, {
        bg: () => Cue.floor(16, 344, 234),
        top(J) {
          const a = J.hands[-1].H, b = J.hands[1].H;
          let s = Gear.band(a, b);
          for (const sd of [-1, 1]) s += part([circle(J.hands[sd].H, 5.8)], C.skin);
          if (!ctx.mini) for (const sd of [-1, 1]) s += Cue.arrow([cx + sd * 120, 112], [cx + sd * 150, 112], 0.35);
          return s;
        }
      });
    }
  });

  regF({
    id: 'echauf-rotations-externes', nom: "Rotations externes à l'élastique, coude collé au corps", vue: 'face',
    consignes: ['Coude collé au corps'], tempo: R.TEMPO.std,
    draw(p, ctx) {
      const cx = 180;
      const E = [cx + 34, 114], H = lerpPt([cx + 26, 122], [cx + 76, 114], p);
      return R.drawFront({ cx, arms: { L: { up: 8, fore: 4, plain: true }, R: { E, H } } }, {
        bg: () => Cue.floor(16, 344, 234) + part([rrect(cx - 170, 10, 10, 224, 3)], C.metal),
        top(J) {
          return Gear.band([cx - 160, 120], J.hands[1].H) + part([circle(J.hands[1].H, 5.8)], C.skin) +
                 (ctx.mini ? '' : Cue.arc(E, 50, 100, 4, 0.35));
        }
      });
    }
  });

  reg({
    id: 'echauf-tirage-haut-elastique', nom: "Tirage haut à l'élastique vers le visage",
    consignes: ['Coudes hauts'], tempo: R.TEMPO.std, floorY: 224,
    pose(p) {
      const P = stand(160, 224, { torso: 268, neck: 0 });
      const J = R.solve(P);
      P.handAt = lerpPt(add(J.sh, [72, -6]), add(J.head, [14, 6]), p); P.elbowSide = -1; P.handAtF = add(P.handAt, R.OFF); P.elbowSideF = -1;
      return P;
    },
    layers() {
      return { bg: () => part([rrect(258, 10, 10, 214, 3), rrect(240, 218, 46, 6, 3)], C.metal), mid: J => Gear.band([258, 52], J.wrist) };
    }
  });

  alias('bird-dog', { id: 'echauf-bird-dog', nom: 'Bird dog', consignes: ['Dos plat', 'Bras et jambe opposés', 'Mouvement lent'] });
})();
