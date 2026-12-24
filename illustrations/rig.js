/* Biche InShape — moteur de dessin des exercices.
 * Dessins SVG en style plat, contour sombre, muscle travaillé en orange.
 * Script classique (pas de module) : fonctionne aussi en ouvrant le fichier directement.
 * Conventions : angles en degrés, 0° = vers la droite, 90° = vers le bas (repère de l'écran).
 * Vue de profil : la personne regarde vers la droite. */
(function () {
  'use strict';

  // ---------- palette (cahier des charges : pas de rose) ----------
  const C = {
    out: '#24384A', skin: '#F2C6A0', skinFar: '#E2B08A', hair: '#EDC66B', hairDark: '#C99A3E', tie: '#2A72B5',
    top: '#3E9B66', topFar: '#33845A', legs: '#24577E', legsFar: '#1D4566',
    shoe: '#FFFFFF', shoeFar: '#E3E9ED', sole: '#9AA0A3',
    muscle: '#F08A3C', iron: '#4F5659', ironLight: '#7C8488', pad: '#4F6B82', padLight: '#6C88A0',
    metal: '#A9B0B4', metalDark: '#8A9296', cable: '#5B6366', foam: '#C9DDEB', band: '#F7D46A',
    floor: '#9CC3E2', cue: '#2A72B5', eye: '#2D3436', stack: '#5E6A72', mat: '#BFD9EC'
  };
  const OW = 1.7;                   // épaisseur du contour
  const OFF = [6, -3];              // décalage du côté éloigné (profondeur)

  // Longueurs du corps (px) : taille debout ≈ 216 px
  const L = { shin: 52, thigh: 54, torso: 66, neck: 21, uarm: 40, farm: 35, head: 13.5 };

  // ---------- vecteurs ----------
  const add = (a, b) => [a[0] + b[0], a[1] + b[1]];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1]];
  const mul = (a, k) => [a[0] * k, a[1] * k];
  const len = a => Math.hypot(a[0], a[1]);
  const norm = a => { const l = len(a) || 1; return [a[0] / l, a[1] / l]; };
  const perp = a => [-a[1], a[0]];
  const rad = d => d * Math.PI / 180;
  const dir = d => [Math.cos(rad(d)), Math.sin(rad(d))];
  const angOf = v => Math.atan2(v[1], v[0]) * 180 / Math.PI;
  const rotv = (v, d) => { const c = Math.cos(rad(d)), s = Math.sin(rad(d)); return [v[0] * c - v[1] * s, v[0] * s + v[1] * c]; };
  const lerp = (a, b, t) => a + (b - a) * t;
  const lerpAng = (a, b, t) => { let d = ((b - a) % 360 + 540) % 360 - 180; return a + d * t; };
  const lerpPt = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
  const f = n => (Math.round(n * 100) / 100).toString();
  const mid = (a, b) => lerpPt(a, b, 0.5);

  // Articulation intermédiaire (genou, coude) : side = +1 ou -1 choisit le côté
  function ik(a, la, b, lb, side) {
    let d = len(sub(b, a));
    d = Math.max(Math.abs(la - lb) + 0.01, Math.min(d, la + lb - 0.01));
    const x = (la * la - lb * lb + d * d) / (2 * d);
    const h = Math.sqrt(Math.max(0, la * la - x * x));
    const u = norm(sub(b, a));
    return add(add(a, mul(u, x)), mul(perp(u), h * side));
  }

  // ---------- formes ----------
  const circle = (c, r) => ({ t: 'c', c, r });
  const ellipse = (c, rx, ry, rot) => ({ t: 'e', c, rx, ry, rot: rot || 0 });
  const path = d => ({ t: 'p', d });
  const poly = pts => path('M' + pts.map(p => f(p[0]) + ',' + f(p[1])).join('L') + 'Z');
  function seg(p1, p2, w1, w2) {
    const n = norm(perp(sub(p2, p1)));
    return [poly([add(p1, mul(n, w1 / 2)), add(p2, mul(n, w2 / 2)), add(p2, mul(n, -w2 / 2)), add(p1, mul(n, -w1 / 2))]),
            circle(p1, w1 / 2), circle(p2, w2 / 2)];
  }
  function rrect(x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    return path(`M${f(x + r)},${f(y)}H${f(x + w - r)}A${f(r)},${f(r)} 0 0 1 ${f(x + w)},${f(y + r)}V${f(y + h - r)}A${f(r)},${f(r)} 0 0 1 ${f(x + w - r)},${f(y + h)}H${f(x + r)}A${f(r)},${f(r)} 0 0 1 ${f(x)},${f(y + h - r)}V${f(y + r)}A${f(r)},${f(r)} 0 0 1 ${f(x + r)},${f(y)}Z`);
  }
  // Rectangle arrondi orienté : centre c, longueur l selon l'angle a, épaisseur h
  function obox(c, l, h, a, r) {
    const u = dir(a), n = perp(u);
    const p = [add(add(c, mul(u, -l / 2)), mul(n, -h / 2)), add(add(c, mul(u, l / 2)), mul(n, -h / 2)),
               add(add(c, mul(u, l / 2)), mul(n, h / 2)), add(add(c, mul(u, -l / 2)), mul(n, h / 2))];
    if (!r) return poly(p);
    return { t: 'g', d: `<rect x="${f(-l / 2)}" y="${f(-h / 2)}" width="${f(l)}" height="${f(h)}" rx="${f(r)}" transform="translate(${f(c[0])} ${f(c[1])}) rotate(${f(a)})"` };
  }
  function shapeSvg(s, attrs) {
    if (s.t === 'c') return `<circle cx="${f(s.c[0])}" cy="${f(s.c[1])}" r="${f(s.r)}" ${attrs}/>`;
    if (s.t === 'e') return `<ellipse cx="0" cy="0" rx="${f(s.rx)}" ry="${f(s.ry)}" transform="translate(${f(s.c[0])} ${f(s.c[1])}) rotate(${f(s.rot)})" ${attrs}/>`;
    if (s.t === 'g') return `${s.d} ${attrs}/>`;
    return `<path d="${s.d}" ${attrs}/>`;
  }
  // Une pièce : contour commun dessous, remplissage dessus (les formes se fondent sans trait intérieur)
  function part(shapes, fill, opts) {
    opts = opts || {};
    const ow = opts.ow === undefined ? OW : opts.ow, out = opts.out || C.out;
    const under = ow > 0 ? shapes.map(s => shapeSvg(s, `fill="${out}" stroke="${out}" stroke-width="${ow * 2}" stroke-linejoin="round"`)).join('') : '';
    const over = shapes.map(s => shapeSvg(s, `fill="${fill}"`)).join('');
    return `<g${opts.op !== undefined ? ` opacity="${f(opts.op)}"` : ''}>${under}${over}</g>`;
  }
  const muscle = shapes => part(shapes, C.muscle, { ow: 0 });
  function hexagon(c, r, rot) {
    const pts = [];
    for (let i = 0; i < 6; i++) pts.push(add(c, mul(dir(60 * i + (rot || 0)), r)));
    return poly(pts);
  }
  function line(a, b, color, w, extra) {
    return `<line x1="${f(a[0])}" y1="${f(a[1])}" x2="${f(b[0])}" y2="${f(b[1])}" stroke="${color}" stroke-width="${w}" stroke-linecap="round" ${extra || ''}/>`;
  }

  // ---------- repères visuels (consignes) ----------
  const Cue = {
    floor(x1, x2, y) { return line([x1, y], [x2, y], C.floor, 3); },
    dashed(a, b, op) { return op > 0.01 ? line(a, b, C.cue, 2, `stroke-dasharray="6 6" opacity="${f(op)}"`) : ''; },
    label(x, y, text, op, anchor) {
      return op > 0.01 ? `<text x="${f(x)}" y="${f(y)}" text-anchor="${anchor || 'end'}" font-family="Nunito, sans-serif" font-weight="800" font-size="12" fill="${C.cue}" opacity="${f(op)}">${text}</text>` : '';
    },
    arrowHead(tip, d, size, op, color) {
      const u = norm(d), n = perp(u), b = sub(tip, mul(u, size));
      return `<path d="M${f(tip[0])},${f(tip[1])}L${f(add(b, mul(n, size * 0.6))[0])},${f(add(b, mul(n, size * 0.6))[1])}L${f(add(b, mul(n, -size * 0.6))[0])},${f(add(b, mul(n, -size * 0.6))[1])}Z" fill="${color || C.cue}" opacity="${f(op)}"/>`;
    },
    // flèche droite pâle
    arrow(a, b, op) {
      op = op === undefined ? 0.35 : op;
      const u = norm(sub(b, a));
      return line(a, sub(b, mul(u, 6)), C.cue, 3, `opacity="${f(op)}"`) + Cue.arrowHead(add(b, mul(u, 3)), u, 9, op);
    },
    // arc pâle autour de c, de l'angle a0 à a1 (degrés, repère écran)
    arc(c, r, a0, a1, op) {
      op = op === undefined ? 0.35 : op;
      const st = add(c, mul(dir(a0), r)), en = add(c, mul(dir(a1), r));
      const sweep = a1 > a0 ? 1 : 0, large = Math.abs(a1 - a0) > 180 ? 1 : 0;
      const tan = mul(perp(dir(a1)), sweep ? 1 : -1);
      return `<path d="M${f(st[0])},${f(st[1])}A${f(r)},${f(r)} 0 ${large} ${sweep} ${f(en[0])},${f(en[1])}" fill="none" stroke="${C.cue}" stroke-width="3" stroke-linecap="round" opacity="${f(op)}"/>` +
             Cue.arrowHead(add(en, mul(tan, 6)), tan, 9, op);
    },
    pill(x, y, text, op) {
      if (!(op > 0.01)) return '';
      const w = text.length * 7.2 + 22;
      return `<g opacity="${f(op)}"><rect x="${f(x - w / 2)}" y="${f(y - 13)}" width="${f(w)}" height="26" rx="13" fill="#FFFFFF" stroke="${C.muscle}" stroke-width="2"/>` +
             `<text x="${f(x)}" y="${f(y + 5)}" text-anchor="middle" font-family="Nunito, sans-serif" font-weight="800" font-size="13" fill="#B4531A">${text}</text></g>`;
    }
  };

  // ---------- matériel ----------
  const Gear = {
    bench(x1, x2, top, floorY, opts) {
      opts = opts || {};
      const legs = [rrect(x1 + 10, top + 12, 8, floorY - top - 12, 2), rrect(x2 - 18, top + 12, 8, floorY - top - 12, 2),
                    rrect(x1 + 4, floorY - 5, x2 - x1 - 8, 5, 2)];
      return part(legs, C.metal) + part([rrect(x1, top, x2 - x1, 13, 6)], opts.color || C.pad);
    },
    // banc incliné : assise basse + dossier incliné (angle du dossier en degrés au-dessus de l'horizontale, vers la gauche)
    inclineBench(seatX1, seatX2, seatTop, floorY, backAngle, backLen) {
      const hinge = [seatX1 + 4, seatTop + 6];
      const d = dir(180 + backAngle);
      const backEnd = add(hinge, mul(d, backLen));
      let s = part([rrect(seatX1 + 14, seatTop + 12, 8, floorY - seatTop - 12, 2), rrect(seatX2 - 20, seatTop + 12, 8, floorY - seatTop - 12, 2),
                    rrect(seatX1, floorY - 5, seatX2 - seatX1, 5, 2), ...seg(add(hinge, [0, 6]), add(mid(hinge, backEnd), [0, 8]), 6, 6),
                    ...seg(add(mid(hinge, backEnd), [0, 8]), [mid(hinge, backEnd)[0], floorY - 3], 6, 6)], C.metal);
      s += part([...seg(hinge, backEnd, 13, 13)], C.pad);
      s += part([rrect(seatX1, seatTop, seatX2 - seatX1, 13, 6)], C.pad);
      return s;
    },
    // haltère vu par le bout (axe vers l'écran)
    dbEnd(c, r, opts) {
      r = r || 9; opts = opts || {};
      const o = opts.depth || [2.5, -2.5];
      return part([hexagon(add(c, o), r)], C.iron) + part([hexagon(c, r)], opts.far ? C.iron : C.ironLight) +
             `<circle cx="${f(c[0])}" cy="${f(c[1])}" r="${f(r * 0.32)}" fill="${C.iron}"/>`;
    },
    // haltère vu de côté : centre c, axe selon l'angle a
    dbSide(c, a, size) {
      size = size || 1;
      const u = dir(a), hl = 9 * size;
      const e1 = add(c, mul(u, -hl)), e2 = add(c, mul(u, hl));
      return part([...seg(add(c, mul(u, -hl - 4)), add(c, mul(u, hl + 4)), 3.5, 3.5)], C.metalDark) +
             part([obox(add(e1, mul(u, -3)), 7 * size, 17 * size, a, 2.5), obox(add(e2, mul(u, 3)), 7 * size, 17 * size, a, 2.5)], C.iron);
    },
    // disque de barre (vu de profil) : c centre, r rayon
    plate(c, r, opts) {
      opts = opts || {};
      return part([circle(c, r)], opts.color || C.iron) +
             `<circle cx="${f(c[0])}" cy="${f(c[1])}" r="${f(r * 0.7)}" fill="none" stroke="${C.ironLight}" stroke-width="2"/>` +
             part([circle(c, Math.max(4, r * 0.22))], C.ironLight);
    },
    barEnd(c) { return part([circle(c, 4.2)], C.metal); },
    // poulie : tour verticale + poulie à la hauteur y
    cableTower(x, top, floorY, pulleyY, side) {
      side = side || 1;
      let s = part([rrect(x - 7, top, 14, floorY - top, 4), rrect(x - 16, floorY - 6, 32, 6, 2)], C.metal);
      s += part([rrect(x - 4 + side * 9, top + 8, 9, floorY - top - 30, 3)], C.stack);
      s += part([circle([x, pulleyY], 6.5)], C.ironLight);
      return s;
    },
    cable(a, b) { return line(a, b, C.cable, 2.2); },
    // corde de poulie : deux brins autour de la main
    rope(attach, hand, spread) {
      spread = spread || 5;
      const u = norm(sub(hand, attach)), n = perp(u);
      return line(attach, add(hand, mul(n, spread)), C.out, 4.5) + line(attach, add(hand, mul(n, -spread)), C.out, 4.5) +
             line(attach, add(hand, mul(n, spread)), '#D8C9A3', 2.6) + line(attach, add(hand, mul(n, -spread)), '#D8C9A3', 2.6);
    },
    handle(c, a) { return part([obox(c, 16, 6, a, 3)], C.iron); },
    ankleStrap(c) { return part([circle(c, 7.5)], C.iron, { ow: 1.4 }); },
    pad(c, l, h, a, color) { return part([obox(c, l, h, a, Math.min(l, h) / 2)], color || C.pad); },
    stack(x, y, w, h) {
      let s = part([rrect(x, y, w, h, 3)], C.metal);
      for (let i = 0; i < 6; i++) s += part([rrect(x + 3, y + h - 8 - i * 7, w - 6, 6, 1.5)], i < 2 ? C.iron : C.stack, { ow: 1 });
      return s;
    },
    band(a, b) { return line(a, b, C.out, 6) + line(a, b, C.band, 3.6); },
    mat(x1, x2, floorY) { return part([rrect(x1, floorY - 4, x2 - x1, 5, 2)], C.mat, { ow: 1.2 }); }
  };

  // =====================================================================
  // VUE DE PROFIL
  // =====================================================================
  /* Pose : { root: 'ankle'|'hip'|'shoulder'|'knee', at:[x,y],
   *   shin, thigh, torso, neck, uarm, farm (angles absolus des segments :
   *   shin = genou→cheville, thigh = hanche→genou, torso = hanche→épaule, uarm = épaule→coude, farm = coude→poignet),
   *   foot (angle du pied, 0 = à plat vers l'avant),
   *   côté éloigné : shinF, thighF, uarmF, farmF, footF (sinon = côté proche),
   *   cibles : footAt / footAtF (cheville), handAt / handAtF (poignet), kneeSide, elbowSide } */
  function solve(P) {
    const J = {};
    const d = k => dir(P[k]);
    if (P.root === 'ankle') {
      J.ankle = P.at; J.knee = sub(J.ankle, mul(d('shin'), L.shin)); J.hip = sub(J.knee, mul(d('thigh'), L.thigh));
    } else if (P.root === 'knee') {
      J.knee = P.at; J.hip = sub(J.knee, mul(d('thigh'), L.thigh));
    } else if (P.root === 'shoulder') {
      J.shoulder = P.at; J.hip = sub(J.shoulder, mul(d('torso'), L.torso));
    } else {
      J.hip = P.at;
    }
    if (!J.shoulder) J.shoulder = add(J.hip, mul(d('torso'), L.torso));
    // jambe proche
    if (P.footAt) { J.ankle = P.footAt; J.knee = ik(J.hip, L.thigh, J.ankle, L.shin, P.kneeSide || -1); J.ankle = add(J.knee, mul(norm(sub(P.footAt, J.knee)), L.shin)); }
    else if (!J.ankle) { if (!J.knee) J.knee = add(J.hip, mul(d('thigh'), L.thigh)); J.ankle = add(J.knee, mul(d('shin'), L.shin)); }
    // jambe éloignée
    J.hipF = add(J.hip, OFF);
    if (P.footAtF) { J.kneeF = ik(J.hipF, L.thigh, P.footAtF, L.shin, P.kneeSideF || P.kneeSide || -1); J.ankleF = add(J.kneeF, mul(norm(sub(P.footAtF, J.kneeF)), L.shin)); }
    else if (P.thighF !== undefined) { J.kneeF = add(J.hipF, mul(dir(P.thighF), L.thigh)); J.ankleF = add(J.kneeF, mul(dir(P.shinF), L.shin)); }
    else { J.kneeF = add(J.knee, OFF); J.ankleF = add(J.ankle, OFF); }
    // buste
    J.td = norm(sub(J.shoulder, J.hip));
    J.front = perp(J.td);
    J.post = mul(J.front, -1);
    J.sh = add(J.shoulder, mul(J.td, -4));        // articulation de l'épaule
    J.shF = add(J.sh, OFF);
    // bras proche
    if (P.elbowAt) { J.elbow = P.elbowAt; J.wrist = P.handAt; }
    else if (P.handAt) { J.wrist = P.handAt; J.elbow = ik(J.sh, L.uarm, J.wrist, L.farm, P.elbowSide || 1); J.wrist = add(J.elbow, mul(norm(sub(P.handAt, J.elbow)), L.farm)); }
    else { J.elbow = add(J.sh, mul(d('uarm'), L.uarm)); J.wrist = add(J.elbow, mul(d('farm'), L.farm)); }
    // bras éloigné
    if (P.handAtF) { J.elbowF = ik(J.shF, L.uarm, P.handAtF, L.farm, P.elbowSideF || P.elbowSide || 1); J.wristF = add(J.elbowF, mul(norm(sub(P.handAtF, J.elbowF)), L.farm)); }
    else if (P.uarmF !== undefined) { J.elbowF = add(J.shF, mul(dir(P.uarmF), L.uarm)); J.wristF = add(J.elbowF, mul(dir(P.farmF), L.farm)); }
    else { J.elbowF = add(J.elbow, OFF); J.wristF = add(J.wrist, OFF); }
    // tête
    J.hd = rotv(J.td, P.neck || 0);
    J.head = add(J.shoulder, mul(J.hd, L.neck));
    J.face = perp(J.hd);
    J.foot = P.foot || 0;
    J.footF = P.footF === undefined ? J.foot : P.footF;
    return J;
  }

  function interp(a, b, t) {
    const r = {};
    for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
      const x = a[k], y = b[k] === undefined ? x : b[k];
      if (x === undefined) { r[k] = y; continue; }
      if (typeof x === 'number' && typeof y === 'number') r[k] = k === 'side' ? x : lerpAng(x, y, t);
      else if (Array.isArray(x) && Array.isArray(y)) r[k] = lerpPt(x, y, t);
      else r[k] = t < 0.5 ? x : y;
    }
    return r;
  }

  function shoe(ankle, a, fill) {
    const u = dir(a), n = perp(u);
    const P = (x, y) => add(add(ankle, mul(u, x)), mul(n, y));
    return part([path(`M${f(P(-8, -3)[0])},${f(P(-8, -3)[1])}L${f(P(19, 1)[0])},${f(P(19, 1)[1])}Q${f(P(25, 3)[0])},${f(P(25, 3)[1])} ${f(P(23, 9)[0])},${f(P(23, 9)[1])}L${f(P(-8, 9)[0])},${f(P(-8, 9)[1])}Z`)], fill) +
           line(P(-7, 8), P(22, 8), C.sole, 3);
  }

  function sideArm(sh, el, wr, fill) {
    return part([circle(sh, 6.5), ...seg(sh, el, 10.5, 9), ...seg(el, wr, 9, 7.5), circle(wr, 5.5)], fill);
  }

  // Surlignage des muscles (côté proche)
  function sideMuscles(J, hl) {
    const s = [];
    const ud = norm(sub(J.elbow, J.sh)), ant = mul(perp(ud), -1);
    const td = J.td;
    const T = len(sub(J.shoulder, J.hip));
    const thighD = norm(sub(J.knee, J.hip)), thAnt = mul(perp(thighD), -1);
    const torsoAt = (k, side, off) => add(add(J.hip, mul(td, T * k)), mul(side, off));
    if (hl.has('lats')) s.push(muscle([ellipse(torsoAt(0.58, J.post, 6.5), T * 0.27, 6.5, angOf(td))]));
    if (hl.has('midback')) s.push(muscle([ellipse(torsoAt(0.82, J.post, 7.5), T * 0.17, 5.5, angOf(td))]));
    if (hl.has('chest')) s.push(muscle([ellipse(torsoAt(0.76, J.front, 7), 12, 7, angOf(td))]));
    if (hl.has('abs')) s.push(muscle([ellipse(torsoAt(0.42, J.front, 7), T * 0.22, 5, angOf(td))]));
    if (hl.has('obliques')) s.push(muscle([ellipse(torsoAt(0.42, J.front, 0), T * 0.2, 7, angOf(td))]));
    if (hl.has('quads')) s.push(muscle([ellipse(add(add(J.hip, mul(thighD, L.thigh * 0.52)), mul(thAnt, 5)), L.thigh * 0.34, 6, angOf(thighD))]));
    if (hl.has('hams')) s.push(muscle([ellipse(add(add(J.hip, mul(thighD, L.thigh * 0.55)), mul(thAnt, -5)), L.thigh * 0.32, 5.5, angOf(thighD))]));
    if (hl.has('calves')) {
      const shinD = norm(sub(J.ankle, J.knee)), arriere = perp(shinD);
      s.push(muscle([ellipse(add(add(J.knee, mul(shinD, 19)), mul(arriere, 3)), 14, 5, angOf(shinD))]));
    }
    return s.join('');
  }
  function armMuscles(J, hl) {
    const s = [];
    const ud = norm(sub(J.elbow, J.sh)), ant = mul(perp(ud), -1);
    if (hl.has('deltoid')) s.push(part([...seg(add(J.sh, mul(ud, -1)), add(J.sh, mul(ud, 19)), 14, 9.5)], C.muscle));
    if (hl.has('reardelt')) s.push(muscle([ellipse(add(add(J.sh, mul(ud, 6)), mul(ant, -2.5)), 8, 4.5, angOf(ud))]));
    if (hl.has('frontdelt')) s.push(muscle([ellipse(add(add(J.sh, mul(ud, 6)), mul(ant, 2.5)), 8, 4.5, angOf(ud))]));
    if (hl.has('biceps')) s.push(muscle([ellipse(add(add(J.sh, mul(ud, L.uarm * 0.58)), mul(ant, 1.6)), L.uarm * 0.3, 3.4, angOf(ud))]));
    if (hl.has('triceps')) s.push(muscle([ellipse(add(add(J.sh, mul(ud, L.uarm * 0.55)), mul(ant, -1.6)), L.uarm * 0.32, 3.4, angOf(ud))]));
    if (hl.has('forearm')) { const fd = norm(sub(J.wrist, J.elbow)); s.push(muscle([ellipse(add(J.elbow, mul(fd, L.farm * 0.35)), L.farm * 0.28, 3, angOf(fd))])); }
    return s.join('');
  }

  /* Dessine le personnage de profil.
   * layers : { bg, mid, front, top } — fonctions (J) => svg insérées entre les couches du corps
   * opts : { hl: [...muscles], hairDown } */
  function drawSide(J, opts, layers) {
    opts = opts || {}; layers = layers || {};
    const hl = new Set(opts.hl || []);
    const o = [];
    if (layers.bg) o.push(layers.bg(J));
    // bras éloigné
    o.push(sideArm(J.shF, J.elbowF, J.wristF, C.skinFar));
    if (layers.farHand) o.push(layers.farHand(J));
    // jambe éloignée
    o.push(part([...seg(J.hipF, J.kneeF, 25, 16), ...seg(J.kneeF, J.ankleF, 16, 11)], C.legsFar));
    o.push(shoe(J.ankleF, J.footF, C.shoeFar));
    if (layers.mid) o.push(layers.mid(J));
    // buste : débardeur
    const T = len(sub(J.shoulder, J.hip));
    const waist = add(J.hip, mul(J.td, T * 0.33));
    o.push(part([...seg(add(J.shoulder, mul(J.td, -2)), add(J.hip, mul(J.td, T * 0.28)), 27, 24),
                 ellipse(add(add(J.hip, mul(J.td, T * 0.7)), mul(J.front, 5)), 12, 8, angOf(J.td))], C.top));
    // legging : bassin + jambe proche + fessier
    const thighD = norm(sub(J.knee, J.hip));
    const gDir = norm(add(mul(J.td, -1), thighD));
    const G = add(J.hip, mul(J.post, 3.5));
    const gAng = angOf(gDir);
    o.push(part([...seg(waist, J.hip, 24, 29), ...seg(J.hip, J.knee, 27, 17), ...seg(J.knee, J.ankle, 17, 11), ellipse(G, 16, 11.5, gAng)], C.legs));
    if (hl.has('glutes')) o.push(muscle([ellipse(add(G, mul(J.post, 0.5)), 13.5, 9.2, gAng)]));
    o.push(shoe(J.ankle, J.foot, C.shoe));
    o.push(sideMuscles(J, hl));
    if (layers.front) o.push(layers.front(J));
    // tête
    o.push(sideHead(J, opts));
    // bras proche
    o.push(sideArm(J.sh, J.elbow, J.wrist, C.skin));
    o.push(armMuscles(J, hl));
    if (layers.top) o.push(layers.top(J));
    return o.join('');
  }


  // Cheveux bouclés : chaîne de boucles le long d'une courbe (racine → pointe)
  function curlChain(root, ctrl, tip, r0, r1) {
    const out = [], n = 7;
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      const p = [u * u * root[0] + 2 * u * t * ctrl[0] + t * t * tip[0], u * u * root[1] + 2 * u * t * ctrl[1] + t * t * tip[1]];
      const d = norm([2 * u * (ctrl[0] - root[0]) + 2 * t * (tip[0] - ctrl[0]), 2 * u * (ctrl[1] - root[1]) + 2 * t * (tip[1] - ctrl[1])]);
      out.push(circle(add(p, mul(perp(d), (i % 2 ? 1.6 : -1.6) * (i ? 1 : 0))), lerp(r0, r1, t)));
    }
    return out;
  }
  // Petits traits de boucles à l'intérieur de la chevelure
  function curlMarks(c, up, fwd) {
    const arc = (q, r, a0) => {
      const p0 = add(q, mul(rotv(up, a0), r)), p1 = add(q, mul(rotv(up, a0 + 200), r));
      return `<path d="M${f(p0[0])},${f(p0[1])}A${f(r)},${f(r)} 0 1 1 ${f(p1[0])},${f(p1[1])}" fill="none" stroke="${C.hairDark}" stroke-width="1.3" stroke-linecap="round"/>`;
    };
    return arc(add(c, mul(up, 5)), 2.6, 30) + arc(add(add(c, mul(up, -3)), mul(fwd, -3)), 2.4, 120);
  }

  function sideHead(J, opts) {
    const Hc = J.head, fc = J.face, hd = J.hd;
    let s = '';
    // queue de cheval bouclée : part de l'arrière du crâne et tombe vers le bas
    const root = add(add(Hc, mul(fc, -10)), mul(hd, 5));
    const g = opts.hairDir || [0, 1];
    const tip = add(add(root, mul(g, 25)), mul(fc, -6));
    const ctrl = add(add(root, mul(fc, -15)), mul(g, 6));
    s += part(curlChain(root, ctrl, tip, 6.4, 4), C.hair);
    s += part([...seg(J.shoulder, add(Hc, mul(hd, -4)), 12, 11)], C.skin);
    // chevelure bouclée : un fond rond + des boucles sur le dessus et l'arrière
    const curls = [circle(Hc, 13.4)];
    for (let k = 0; k <= 7; k++) {
      const ph = (-28 + k * 25) * Math.PI / 180;
      curls.push(circle(add(Hc, add(mul(hd, 12.6 * Math.cos(ph)), mul(fc, -12.6 * Math.sin(ph)))), k % 2 ? 4.4 : 5));
    }
    s += part(curls, C.hair);
    s += part([circle(add(Hc, mul(fc, 2.8)), 11.2)], C.skin, { ow: 0 });
    s += curlMarks(add(Hc, mul(fc, -6)), hd, fc);
    const eye = add(add(Hc, mul(fc, 8)), mul(hd, 2.5));
    s += `<ellipse cx="${f(eye[0])}" cy="${f(eye[1])}" rx="1.7" ry="2.2" fill="${C.eye}" transform="rotate(${f(angOf(hd) + 90)} ${f(eye[0])} ${f(eye[1])})"/>`;
    s += `<circle cx="${f(root[0])}" cy="${f(root[1])}" r="3.2" fill="${C.tie}" stroke="${C.out}" stroke-width="1.4"/>`;
    return s;
  }

  // =====================================================================
  // VUE DE FACE
  // =====================================================================
  /* spec : { cx, dy (décalage vertical), arms: {L:{up, fore}, R:{up, fore}} (angles depuis la verticale basse,
   *   positif = vers l'extérieur ; fore absolu), legs: 'stand' | {seated:true, kx (écart des genoux), seatY},
   *   hl: Set, hands: (side, H, foreDir) => svg, face: 'smile' } */
  function drawFront(spec, layers) {
    layers = layers || {};
    const cx = spec.cx || 180, dy = spec.dy || 0, floorY = spec.floorY || 234;
    const hl = new Set(spec.hl || []);
    const Y = y => y + dy;
    const o = [];
    if (layers.bg) o.push(layers.bg());
    // queue de cheval (de face : derrière la tête, sur le côté)
    if (!spec.back) o.push(part(curlChain([cx + 6, Y(16)], [cx + 30, Y(24)], [cx + 22, Y(58)], 6.4, 4), C.hair));
    // jambes
    const legs = [];
    const knees = {};
    if (spec.legs && spec.legs.seatedBack) {
      const seatY = spec.legs.seatY;
      if (layers.seat) o.push(layers.seat());
      o.push(part([path(`M${cx - 23},${Y(120)} L${cx + 23},${Y(120)} L${cx + 28},${seatY - 2} Q${cx},${seatY + 4} ${cx - 28},${seatY - 2} Z`)], C.legs));
    } else if (!spec.legs || spec.legs === 'stand' || spec.legs.stand) {
      const lg = spec.legs || {};
      const spread = lg.spread || 0;
      for (const s of [-1, 1]) {
        const hip = [cx + s * 13, Y(134)];
        let knee = [cx + s * (15 + spread * 0.5), Y(183)], ank = [cx + s * (16 + spread), Y(223)];
        const abd = s > 0 ? (lg.abdR || 0) : 0;            // écart de la jambe droite du dessin (abduction)
        if (abd) { knee = add(hip, rotv(sub(knee, hip), -abd)); ank = add(hip, rotv(sub(ank, hip), -abd)); }
        if (lg.knees) { knee = [cx + s * 15, Y(178)]; legs.push(...seg(hip, knee, 25, 18)); }
        else legs.push(...seg(hip, knee, 25, 17), ...seg(knee, ank, 17, 11));
        knees[s] = knee; knees['a' + s] = ank; knees['r' + s] = abd;
      }
      legs.push(path(`M${cx - 23},${Y(120)} L${cx + 23},${Y(120)} L${cx + 26},${Y(140)} Q${cx},${Y(150)} ${cx - 26},${Y(140)} Z`));
      o.push(part(legs, C.legs));
      if (!lg.knees) for (const s of [-1, 1]) {
        const a = knees['a' + s], r = knees['r' + s];
        if (r) { o.push(part([ellipse(add(a, rotv([s * 2, 5], -r)), 12, 6.5, -r)], C.shoe)); continue; }
        o.push(part([ellipse([a[0] + s * 2, floorY - 6], 12, 6.5, 0)], C.shoe));
        o.push(`<path d="M${f(a[0] + s * 2 - 11)},${floorY - 3} Q${f(a[0] + s * 2)},${floorY + 1} ${f(a[0] + s * 2 + 11)},${floorY - 3}" stroke="${C.sole}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`);
      }
      if (hl.has('gmed')) for (const s of [-1, 1]) o.push(muscle([ellipse(add([cx + s * 21, Y(132)], rotv([0, 0], 0)), 6.5, 10, s * 8)]));
    } else {
      // assise : cuisses vers nous (raccourcies), tibias qui descendent
      const kx = spec.legs.kx, seatY = spec.legs.seatY;
      if (layers.seat) o.push(layers.seat());
      for (const s of [-1, 1]) {
        const hip = [cx + s * 14, seatY - 8], knee = [cx + s * kx, seatY + 6];
        const ank = [cx + s * (kx * 0.78 + 6), floorY - 10];
        legs.push(...seg(knee, ank, 17, 11));
        legs.push(...seg(hip, knee, 28, 24));
        knees[s] = knee; knees['a' + s] = ank;
      }
      legs.push(path(`M${cx - 23},${Y(120)} L${cx + 23},${Y(120)} L${cx + 27},${seatY - 4} L${cx - 27},${seatY - 4} Z`));
      o.push(part(legs, C.legs));
      for (const s of [-1, 1]) {
        const a = knees['a' + s];
        o.push(part([ellipse([a[0] + s * 2, floorY - 5], 11, 6, 0)], C.shoe));
      }
      if (hl.has('gmed')) for (const s of [-1, 1]) o.push(muscle([ellipse([cx + s * 22, seatY - 10], 6.5, 9, s * 12)]));
    }
    if (layers.legs) o.push(layers.legs(knees));
    // buste + cou
    o.push(part([
      path(`M${cx - 25},${Y(62)} C${cx - 30},${Y(63)} ${cx - 34},${Y(66)} ${cx - 34},${Y(75)} L${cx - 28},${Y(96)} C${cx - 22},${Y(106)} ${cx - 21},${Y(112)} ${cx - 22},${Y(120)} L${cx + 22},${Y(120)} C${cx + 21},${Y(112)} ${cx + 22},${Y(106)} ${cx + 28},${Y(96)} L${cx + 34},${Y(75)} C${cx + 34},${Y(66)} ${cx + 30},${Y(63)} ${cx + 25},${Y(62)} Z`),
      path(`M${cx - 6.5},${Y(44)} L${cx + 6.5},${Y(44)} L${cx + 7.5},${Y(64)} L${cx - 7.5},${Y(64)} Z`)
    ], C.skin));
    o.push(part([path(`M${cx - 25},${Y(63)} L${cx - 16},${Y(63)} Q${cx},${Y(86)} ${cx + 16},${Y(63)} L${cx + 25},${Y(63)} Q${cx + 23},${Y(82)} ${cx + 29},${Y(95)} C${cx + 22},${Y(106)} ${cx + 21},${Y(112)} ${cx + 22},${Y(119)} L${cx + 25},${Y(127)} Q${cx},${Y(131)} ${cx - 25},${Y(127)} L${cx - 22},${Y(119)} C${cx - 21},${Y(112)} ${cx - 22},${Y(106)} ${cx - 29},${Y(95)} Q${cx - 23},${Y(82)} ${cx - 25},${Y(63)} Z`)], C.top));
    if (hl.has('chest')) for (const s of [-1, 1]) o.push(muscle([ellipse([cx + s * 13, Y(80)], 10, 6.5, s * -8)]));
    if (hl.has('abs')) o.push(muscle([rrect(cx - 9, Y(92), 18, 24, 7)]));
    if (hl.has('obliques')) for (const s of [-1, 1]) o.push(muscle([ellipse([cx + s * 20, Y(108)], 4.5, 10, s * -12)]));
    if (hl.has('lats')) for (const s of [-1, 1]) o.push(muscle([ellipse([cx + s * 24, Y(92)], 5, 14, s * -14)]));
    // bras
    const J = { cx, Y, hands: {} };
    const armSvg = [];
    for (const s of [-1, 1]) {
      const a = spec.arms[s < 0 ? 'L' : 'R'];
      const j = [cx + s * 28, Y(73)];
      let E, H, d1, d2;
      if (a.E) { E = a.E; H = a.H; d1 = norm(sub(E, j)); d2 = norm(sub(H, E)); }
      else {
        d1 = [s * Math.sin(rad(a.up)), Math.cos(rad(a.up))];
        d2 = [s * Math.sin(rad(a.fore)), Math.cos(rad(a.fore))];
        E = add(j, mul(d1, a.ul || 42)); H = add(E, mul(d2, a.fl || 35));
      }
      const ul = len(sub(E, j));
      J.hands[s] = { H, E, j, d1, d2 };
      let t = '';
      if (layers.behindArm) t += layers.behindArm(s, J.hands[s]);
      t += part([circle(j, 9.5), ...seg(j, E, 13.5, 10.5), ...seg(E, H, 10.5, 8.5), circle(H, 5.8)], C.skin);
      if (!a.plain && hl.has('deltoid')) t += part([...seg(add(j, mul(d1, -1)), add(j, mul(d1, 22)), 18, 11)], C.muscle);
      if (!a.plain && hl.has('biceps')) t += muscle([ellipse(add(j, mul(d1, ul * 0.6)), ul * 0.28, 4, angOf(d1))]);
      if (!a.plain && hl.has('triceps')) t += muscle([ellipse(add(j, mul(d1, ul * 0.6)), ul * 0.28, 4, angOf(d1))]);
      if (layers.hand) t += layers.hand(s, J.hands[s]);
      armSvg.push(t);
    }
    if (spec.back) {
      // vue de dos : les bras sont devant elle, donc derrière son dos pour nous
      const torsoStart = o.length - 2;
      o.splice(torsoStart, 0, armSvg.join(''));
      if (hl.has('reardelt')) for (const s of [-1, 1]) o.push(part([ellipse([cx + s * 29, Y(72)], 9, 7, 0)], C.muscle));
      if (hl.has('midback')) for (const s of [-1, 1]) o.push(muscle([ellipse([cx + s * 10, Y(88)], 6, 11, s * 10)]));
      if (hl.has('backlats')) for (const s of [-1, 1]) o.push(muscle([ellipse([cx + s * 20, Y(100)], 7, 16, s * -12)]));
    }
    if (layers.torso) o.push(layers.torso());
    if (!spec.back) o.push(armSvg.join(''));
    // tête
    const hy = Y(33);
    if (spec.back) {
      const back = [ellipse([cx, hy], 14.5, 17, 0)];
      for (let k = 0; k < 14; k++) { const a = k / 14 * Math.PI * 2; back.push(circle([cx + 14.5 * Math.cos(a), hy + 16.5 * Math.sin(a)], k % 2 ? 4.4 : 5.2)); }
      o.push(part(back, C.hair));
      o.push(part(curlChain([cx, hy - 6], [cx - 6, hy + 14], [cx, hy + 36], 6.6, 4.2), C.hair));
      o.push(curlMarks([cx - 3, hy + 2], [0, -1], [1, 0]));
      o.push(`<circle cx="${cx}" cy="${hy - 6}" r="3.6" fill="${C.tie}" stroke="${C.out}" stroke-width="1.4"/>`);
      if (layers.top) o.push(layers.top(J));
      return o.join('');
    }
    o.push(part([ellipse([cx, hy], 14.5, 17, 0)], C.skin));
    const cap = [ellipse([cx, hy - 11], 15.5, 9, 0)];
    for (let k = 0; k <= 11; k++) {
      const a = (152 + k * 21) * Math.PI / 180;
      cap.push(circle([cx + 16 * Math.cos(a), hy - 1 + 18.5 * Math.sin(a)], k % 2 ? 4.6 : 5.4));
    }
    o.push(part(cap, C.hair));
    o.push(`<circle cx="${cx + 7}" cy="${hy - 19}" r="3.4" fill="${C.tie}" stroke="${C.out}" stroke-width="1.4"/>`);
    o.push(`<ellipse cx="${cx - 5.3}" cy="${hy + 2}" rx="1.7" ry="2.3" fill="${C.eye}"/><ellipse cx="${cx + 5.3}" cy="${hy + 2}" rx="1.7" ry="2.3" fill="${C.eye}"/>`);
    o.push(`<path d="M${cx - 4},${hy + 9.5} Q${cx},${hy + 12.5} ${cx + 4},${hy + 9.5}" stroke="${C.eye}" stroke-width="1.5" fill="none" stroke-linecap="round"/>`);
    if (layers.top) o.push(layers.top(J));
    return o.join('');
  }

  // ---------- animation ----------
  const ease = t => 0.5 - 0.5 * Math.cos(Math.PI * t);
  // tempo : liste de [durée s, p départ, p arrivée, maintien?]
  const TEMPO = {
    std: [[0.6, 0, 0], [1.2, 0, 1], [0.4, 1, 1], [1.8, 1, 0]],
    squeeze: [[0.6, 0, 0], [1.2, 0, 1], [1.0, 1, 1, true], [2.6, 1, 0]],
    slowDown: [[0.6, 0, 0], [1.4, 0, 1], [0.4, 1, 1], [2.8, 1, 0]],   // descente lente (RDL, squats)
    hold: [[0.5, 0, 0], [1.0, 0, 1], [2.5, 1, 1, true], [1.0, 1, 0]]   // gainages
  };
  function at(phases, t) {
    const total = phases.reduce((s, ph) => s + ph[0], 0);
    t = ((t % total) + total) % total;
    for (const [d, a, b, hold] of phases) {
      if (t <= d) { const k = t / d; return { p: lerp(a, b, ease(k)), hold: hold ? Math.min(1, k * 5, (1 - k) * 5) : 0 }; }
      t -= d;
    }
    return { p: 0, hold: 0 };
  }

  // ---------- registre ----------
  const EXOS = [];
  function register(e) { EXOS.push(e); }

  // Rendu d'un exercice à l'instant p. mini = vignette (sans texte)
  function render(e, p, hold, mini) {
    return e.draw(p, { hold: hold || 0, mini: !!mini });
  }
  // Raccourci pour un exercice de profil défini par deux poses
  function sideExo(e) {
    e.vue = 'profil';
    e.draw = (p, ctx) => {
      const P = e.pose ? e.pose(p) : interp(e.start, e.end, p);
      const J = solve(P);
      let s = '';
      if (e.floorY !== undefined) s += Cue.floor(e.floorX1 === undefined ? -20 : e.floorX1, e.floorX2 === undefined ? 380 : e.floorX2, e.floorY);
      if (e.cues) s += e.cues(J, p, ctx, 'under') || '';
      s += drawSide(J, { hl: e.hl, hairDir: e.hairDir }, e.layers ? e.layers(p, ctx) : {});
      if (e.cues) s += e.cues(J, p, ctx, 'over') || '';
      return s;
    };
    register(e);
    return e;
  }

  // personne debout de profil, cheville proche en x
  function stand(x, floorY, o) { return Object.assign({ root: 'ankle', at: [x, floorY - 9.5], shin: 92, thigh: 88, torso: 271, neck: 0, uarm: 92, farm: 90 }, o || {}); }

  window.Rig = { stand, C, L, OFF, add, sub, mul, len, norm, perp, dir, angOf, rotv, lerp, lerpAng, lerpPt, mid, f, ik,
    circle, ellipse, path, poly, seg, rrect, obox, part, muscle, hexagon, line, Cue, Gear,
    solve, interp, drawSide, drawFront, TEMPO, at, EXOS, register, sideExo, render };
})();
