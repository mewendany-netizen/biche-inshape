/** La courbe du poids (12 dernières mesures). */
import { kg } from '../moteur/textesCharges';
import { jourEtMois } from './dates';

export function poidsTexte(g: number): string {
  return kg(Math.round(g / 100) * 100);
}

export function Courbe(p: { points: { date: string; g: number }[] }) {
  const pts = p.points.slice(-12);
  const W = 310;
  const H = 140;
  const x0 = 24;
  const x1 = 296;
  if (pts.length === 0) return null;
  const vals = pts.map((x) => x.g);
  let min = Math.min(...vals);
  let max = Math.max(...vals);
  if (max - min < 600) {
    const m = (max + min) / 2;
    min = m - 300;
    max = m + 300;
  }
  const y = (g: number) => 110 - ((g - min) / (max - min)) * 80;
  const x = (k: number) => (pts.length === 1 ? (x0 + x1) / 2 : x0 + ((x1 - x0) * k) / (pts.length - 1));
  const label = `Courbe du poids : ${pts.map((q) => `${poidsTexte(q.g)} le ${jourEtMois(q.date)}`).join(', ')}`;
  const etiquettes = pts.length <= 3 ? pts.map((_, k) => k) : [0, Math.floor((pts.length - 1) / 2), pts.length - 1];
  const dec = (g: number) => (Math.round(g / 100) / 10).toFixed(1).replace('.', ',');
  return (
    <svg role="img" aria-label={label} width="100%" height={H} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid meet">
      <path d="M24 30H300M24 70H300M24 110H300" stroke="#EEEBE6" stroke-width="1.5" />
      <text x="0" y="34" font-size="11" fill="#5F676B" font-family="Nunito, sans-serif" font-weight="700">
        {dec(max)}
      </text>
      <text x="0" y="114" font-size="11" fill="#5F676B" font-family="Nunito, sans-serif" font-weight="700">
        {dec(min)}
      </text>
      <polyline
        points={pts.map((q, k) => `${x(k)},${y(q.g)}`).join(' ')}
        fill="none"
        stroke="#2A72B5"
        stroke-width="3"
        stroke-linejoin="round"
        stroke-linecap="round"
      />
      {pts.map((q, k) => (
        <circle key={k} cx={x(k)} cy={y(q.g)} r="5" fill="#2A72B5" stroke="#FFFFFF" stroke-width="2" />
      ))}
      {etiquettes.map((k, i) => {
        const q = pts[k];
        if (!q) return null;
        return (
          <text
            key={k}
            x={x(k)}
            y="134"
            font-size="11"
            fill="#5F676B"
            font-family="Nunito, sans-serif"
            font-weight="700"
            text-anchor="middle"
          >
            {i === 0 ? jourEtMois(q.date) : String(Number(q.date.slice(8)))}
          </text>
        );
      })}
    </svg>
  );
}
