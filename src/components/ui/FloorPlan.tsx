'use client';
import { building, zones } from '@/config/zones';
import { useExperience } from '@/lib/store';

/**
 * 2D floor plan of the shop, drawn from the same zone configuration as the 3D
 * scene. Shown when WebGL is unavailable so every area can still be opened.
 */
export function FloorPlan({ interactive }: { interactive: boolean }) {
  const activeZone = useExperience((s) => s.activeZone);
  const hoverZone = useExperience((s) => s.hoverZone);
  const selectZone = useExperience((s) => s.selectZone);
  const setHover = useExperience((s) => s.setHover);
  const hw = building.width / 2;
  const hd = building.depth / 2;
  const pad = 0.8;
  const vb = `${-hw - pad} ${-hd - pad} ${building.width + pad * 2} ${building.depth + 3.4 + pad}`;

  return (
    <svg viewBox={vb} className="h-auto max-h-[62svh] w-[min(94vw,60rem)]" role="group" aria-label="Floor plan of the shop">
      <rect x={-hw - pad} y={hd} width={building.width + pad * 2} height={3.2} fill="#191615" />
      <rect x={-hw} y={-hd} width={building.width} height={building.depth} fill="#221e1c" stroke="#c2a063" strokeWidth={0.08} />
      <path d={`M ${-hw} -1.3 H -3.4 M -3.4 ${-hd} V -1.3 M 1.6 ${-hd} V -1.3 M 4.8 ${-hd} V -1.3 M 1.6 -1.3 H ${hw}`} stroke="#c2a063" strokeOpacity={0.5} strokeWidth={0.06} fill="none" />
      <path d={`M -0.9 ${hd} H 0.9`} stroke="#221e1c" strokeWidth={0.14} />
      {zones.map((zone) => {
        const { x, z, w, d } = zone.rect;
        const on = activeZone === zone.id;
        const hot = hoverZone === zone.id;
        const words = zone.area.split(' ');
        const mid = Math.ceil(words.length / 2);
        const lines = w < 3.4 && words.length > 1 ? [words.slice(0, mid).join(' '), words.slice(mid).join(' ')] : [zone.area];
        return (
          <g
            key={zone.id}
            role="button"
            tabIndex={interactive ? 0 : -1}
            aria-label={`Open ${zone.area}`}
            aria-pressed={on}
            style={{ cursor: interactive ? 'pointer' : 'default', outline: 'none' }}
            onClick={() => interactive && selectZone(zone.id)}
            onKeyDown={(e) => {
              if (interactive && (e.key === 'Enter' || e.key === ' ')) {
                e.preventDefault();
                selectZone(zone.id);
              }
            }}
            onPointerEnter={() => interactive && setHover(zone.id)}
            onPointerLeave={() => setHover(null)}
            onFocus={() => interactive && setHover(zone.id)}
            onBlur={() => setHover(null)}
          >
            <rect
              x={x - w / 2 + 0.12}
              y={z - d / 2 + 0.12}
              width={w - 0.24}
              height={d - 0.24}
              rx={0.06}
              fill={on ? '#7a1c29' : hot ? 'rgba(122,28,41,0.55)' : 'rgba(234,223,203,0.05)'}
              stroke={on || hot ? '#e3c58a' : 'rgba(234,223,203,0.28)'}
              strokeWidth={on || hot ? 0.07 : 0.04}
              style={{ transition: 'fill 0.25s, stroke 0.25s' }}
            />
            <text x={x} y={z - (lines.length - 1) * 0.24} textAnchor="middle" dominantBaseline="middle" fontSize={0.4} fill="#eadfcb" style={{ fontFamily: 'var(--font-display)', pointerEvents: 'none' }}>
              {lines.map((line, i) => (
                <tspan key={i} x={x} dy={i === 0 ? 0 : 0.5}>{line}</tspan>
              ))}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
