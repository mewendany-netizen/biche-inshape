"""Contrôle : aucune partie du corps ne doit rentrer dans le sol (vues de profil)."""
from pathlib import Path
from playwright.sync_api import sync_playwright
here = Path(__file__).parent
with sync_playwright() as p:
    b = p.chromium.launch(); pg = b.new_page()
    pg.goto((here / "catalogue.html").as_uri() + "?t=1"); pg.wait_for_timeout(400)
    res = pg.evaluate("""() => {
      const R = window.Rig, out = [];
      for (const e of R.EXOS) {
        if (e.vue !== 'profil' || e.floorY === undefined) continue;
        let worst = { d: 0 };
        for (let k = 0; k <= 40; k++) {
          const t = k / 40;
          const P = e.pose ? e.pose(t) : R.interp(e.start, e.end, t);
          const J = R.solve(P);
          const pts = [];
          for (const [a, ang, nm] of [[J.ankle, J.foot, 'pied'], [J.ankleF, J.footF, 'pied éloigné']]) {
            const u = R.dir(ang), n = R.perp(u);
            for (const [x, y] of [[-8, 9], [23, 9], [19, 1]]) pts.push([R.add(R.add(a, R.mul(u, x)), R.mul(n, y)), nm]);
          }
          pts.push([[J.knee[0], J.knee[1] + 8.5], 'genou'], [[J.kneeF[0], J.kneeF[1] + 8], 'genou éloigné']);
          pts.push([R.add(J.hip, R.mul(J.post, 15)), 'fessiers'], [R.add(J.shoulder, R.mul(J.post, 13.5)), 'dos']);
          pts.push([[J.head[0], J.head[1] + 13.4], 'tête'], [[J.wrist[0], J.wrist[1] + 5.5], 'main'], [[J.wristF[0], J.wristF[1] + 5.5], 'main éloignée']);
          pts.push([[J.elbow[0], J.elbow[1] + 5], 'coude'], [[J.elbowF[0], J.elbowF[1] + 5], 'coude éloigné']);
          for (const [q, nm] of pts) { const d = q[1] - e.floorY; if (d > worst.d) worst = { d, nm, t }; }
        }
        if (worst.d > 2.5) out.push(e.id + ' : ' + worst.nm + ' dans le sol de ' + worst.d.toFixed(1) + ' px (p=' + worst.t + ')');
      }
      return out;
    }""")
    print("\n".join(res) or "aucune pénétration du sol")
    b.close()
