import { expect, test } from '@playwright/test';

/** Les 92 dessins, tels qu'ils sont livrés dans l'app. `R` : le moteur de dessin (illustrations/rig.js). */
type Point = [number, number];
type Dessin = {
  id: string;
  lot: number;
  vue: string;
  floorY?: number;
  consignes?: string[];
  pose?: (t: number) => unknown;
  start: unknown;
  end: unknown;
};

test.beforeEach(async ({ page }) => {
  await page.goto('?date=2026-12-22');
});

test('dessins : 92, sans doublon, avec leurs consignes, sans valeur invalide', async ({ page }) => {
  const r = await page.evaluate(() => {
    const R = (window as any).Rig;
    const problemes: string[] = [];
    const vus = new Set<string>();
    for (const e of R.EXOS as Dessin[]) {
      if (vus.has(e.id)) problemes.push(`${e.id} : en double`);
      vus.add(e.id);
      if (!e.consignes?.length) problemes.push(`${e.id} : sans consigne`);
      for (let k = 0; k <= 40; k++) {
        for (const mini of [false, true]) {
          if (/NaN|undefined|Infinity/.test(R.render(e, k / 40, 0.5, mini))) problemes.push(`${e.id} : valeur invalide à ${k / 40}`);
        }
      }
    }
    return { nombre: vus.size, problemes };
  });
  expect(r).toEqual({ nombre: 92, problemes: [] });
});

test('dessins : rien ne rentre dans le sol (vues de profil)', async ({ page }) => {
  const problemes = await page.evaluate(() => {
    const R = (window as any).Rig;
    const out: string[] = [];
    for (const e of R.EXOS as Dessin[]) {
      if (e.vue !== 'profil' || e.floorY === undefined) continue;
      let worst: { d: number; nm?: string; t?: number } = { d: 0 };
      for (let k = 0; k <= 40; k++) {
        const t = k / 40;
        const P = e.pose ? e.pose(t) : R.interp(e.start, e.end, t);
        const J = R.solve(P);
        const pts: [Point, string][] = [];
        for (const [a, ang, nm] of [
          [J.ankle, J.foot, 'pied'],
          [J.ankleF, J.footF, 'pied éloigné'],
        ] as [Point, number, string][]) {
          const u = R.dir(ang),
            n = R.perp(u);
          for (const [x, y] of [
            [-8, 9],
            [23, 9],
            [19, 1],
          ] as Point[])
            pts.push([R.add(R.add(a, R.mul(u, x)), R.mul(n, y)), nm]);
        }
        pts.push([[J.knee[0], J.knee[1] + 8.5], 'genou'], [[J.kneeF[0], J.kneeF[1] + 8], 'genou éloigné']);
        pts.push([R.add(J.hip, R.mul(J.post, 15)), 'fessiers'], [R.add(J.shoulder, R.mul(J.post, 13.5)), 'dos']);
        pts.push(
          [[J.head[0], J.head[1] + 13.4], 'tête'],
          [[J.wrist[0], J.wrist[1] + 5.5], 'main'],
          [[J.wristF[0], J.wristF[1] + 5.5], 'main éloignée'],
        );
        pts.push([[J.elbow[0], J.elbow[1] + 5], 'coude'], [[J.elbowF[0], J.elbowF[1] + 5], 'coude éloigné']);
        for (const [q, nm] of pts) {
          const d = q[1] - e.floorY;
          if (d > worst.d) worst = { d, nm, t };
        }
      }
      if (worst.d > 2.5) out.push(e.id + ' : ' + worst.nm + ' dans le sol de ' + worst.d.toFixed(1) + ' px (p=' + worst.t + ')');
    }
    return out;
  });
  expect(problemes).toEqual([]);
});
