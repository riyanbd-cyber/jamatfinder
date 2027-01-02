import type { Sky } from '@/lib/sky';

const arch = (c: number, w: number, h: number) =>
  `M${c - w / 2} 192V${192 - h * 0.5}Q${c - w / 2} ${192 - h * 0.86} ${c} ${192 - h}Q${c + w / 2} ${192 - h * 0.86} ${c + w / 2} ${192 - h * 0.5}V192z`;

export function starPath(x: number, y: number, r: number) {
  let path = '';
  for (let i = 0; i < 16; i++) {
    const angle = (i * Math.PI) / 8;
    const reach = i % 2 ? r * 0.5 : r;
    path += `${i ? 'L' : 'M'}${(x + reach * Math.sin(angle)).toFixed(1)} ${(y - reach * Math.cos(angle)).toFixed(1)}`;
  }
  return `${path}z`;
}

const DOORS = [[107, 26, 42], [150, 30, 48], [195, 40, 62], [240, 30, 48], [283, 26, 42]];

function Dome({ x, r, y }: { x: number; r: number; y: number }) {
  const top = y - r * 1.25;
  return (
    <>
      <path d={`M${x - r} ${y}C${x - r * 1.08} ${y - r * 0.75} ${x - r * 0.4} ${y - r * 1.02} ${x} ${top}C${x + r * 0.4} ${y - r * 1.02} ${x + r * 1.08} ${y - r * 0.75} ${x + r} ${y}z`} fill="#b45a3a" />
      <path d={`M${x + r * 0.25} ${y}C${x + r * 0.5} ${y - r * 0.5} ${x + r * 0.3} ${y - r} ${x} ${top}C${x + r * 0.4} ${y - r * 1.02} ${x + r * 1.08} ${y - r * 0.75} ${x + r} ${y}z`} fill="#8a3f27" />
      <path d={`M${x} ${top}v-13`} stroke="#f3d9a4" strokeWidth="2.5" />
      <circle cx={x} cy={top - 6} r="3" fill="#f3d9a4" />
      <rect x={x - r - 2} y={y - 3} width={r * 2 + 4} height="8" fill="#7c3721" />
    </>
  );
}

function Tower({ x }: { x: number }) {
  return (
    <>
      <path d={`M${x} 92h22v98h-22z`} fill="#a65035" />
      <path d={`M${x + 14} 92h8v98h-8z`} fill="#843c25" />
      <path d={`M${x - 3} 92h28v-6h-28zM${x - 2} 118h26v-5h-26zM${x - 2} 146h26v-5h-26z`} fill="#d08a5e" />
      <path d={`M${x} 86Q${x + 2} 66 ${x + 11} 61Q${x + 20} 66 ${x + 22} 86z`} fill="#b45a3a" />
      <path d={`M${x + 11} 62v-10`} stroke="#f3d9a4" strokeWidth="2" />
    </>
  );
}

function Palm({ x, h }: { x: number; h: number }) {
  const y = 192 - h;
  return (
    <>
      <path d={`M${x} 192Q${x + 5} ${192 - h / 2} ${x + 2} ${y}`} stroke="#2d4a3a" strokeWidth="4" fill="none" />
      <path d={`M${x + 2} ${y}q-15-11-26 5q14-5 26-3q13-16 27-2q-15-1-26 4q12 3 16 16q-11-10-17-15q-8 6-12 17q-2-13 11-20z`} fill="#2d4a3a" />
    </>
  );
}

/** A terracotta Bengal mosque under the sky of one prayer. Only decoration, so screen readers skip it. */
export default function MosqueScene({ sky, className = '', ground = true }: { sky: Sky; className?: string; ground?: boolean }) {
  return (
    <svg viewBox={`0 10 390 ${ground ? 196 : 176}`} preserveAspectRatio="xMidYMax meet" aria-hidden="true" className={`block w-full overflow-hidden ${className}`}>
      <g opacity={sky.stars} fill="#fff1cf">
        {[[40, 34, 8], [112, 20, 6], [322, 24, 8], [368, 62, 5], [18, 84, 5], [-90, 40, 8], [-190, 86, 6], [-270, 30, 7], [470, 44, 8], [560, 90, 6], [650, 30, 7]].map(([x, y, r]) => (
          <path key={x} d={starPath(x, y, r)} />
        ))}
      </g>
      <circle cx={sky.x} cy={sky.y} r="21" fill={sky.light} />
      <path
        d="M-600 190V150h40v-20h30v26h36v-38h26v30h28V150h40v-14h26v20h20v-32h30v28h34v-18h28v24h30v-36h24v30h40v-22h34v14h30V138h20v-16h22v24h20V190zM330 190V146h16v-20h22v16H390v-24h26v30h30v-16h40v24h30v-34h26v26h40v-18h34v22h40v-28h30v30h40v-20h34v24h40v-36h28v30h60V190z"
        fill="#33211a"
        opacity=".16"
      />
      <Palm x={30} h={74} />
      <Palm x={52} h={52} />
      <Palm x={356} h={66} />
      <Dome x={125} r={31} y={106} />
      <Dome x={265} r={31} y={106} />
      <Dome x={195} r={39} y={97} />
      <path d="M74 122Q195 86 316 122V192H74z" fill="#a65035" />
      <path d="M236 99Q280 106 316 122V192H236z" fill="#984629" />
      <path d="M74 121Q195 85 316 121" stroke="#e0a173" strokeWidth="4" fill="none" />
      <path d="M80 130Q195 95 310 130" stroke="#e0a173" strokeWidth="3" strokeDasharray="5 4" fill="none" />
      <Tower x={60} />
      <Tower x={308} />
      {DOORS.map(([c, w, h]) => (
        <g key={c}>
          <path d={arch(c, w + 8, h + 7)} fill="#d08a5e" />
          <path d={arch(c, w, h)} fill={sky.door} />
        </g>
      ))}
      {ground && <path d="M-700 194Q195 180 1090 194V210H-700z" fill="#fbf5ea" />}
    </svg>
  );
}

/** The curved roof edge of old Bengal mosques, used under page headers. */
export function Cornice() {
  return (
    <svg viewBox="0 0 390 34" preserveAspectRatio="none" aria-hidden="true" className="-mt-px block h-8 w-full print:hidden">
      <path d="M0 0H390V22Q195-10 0 22z" fill="#173f4a" />
      <path d="M0 29Q195-3 390 29" fill="none" stroke="#9c4a2f" strokeWidth="3" strokeDasharray="6 5" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
