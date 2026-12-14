// Drawn skyline used as a stand-in until a licensed Dubai skyline photo is added (see public/credits.md).
export function Skyline({ className = "" }: { className?: string }) {
  const b: [number, number, number][] = [[0,60,90],[62,40,140],[104,54,110],[160,34,190],[196,60,120],[258,46,230],[306,30,300],[338,70,150],[410,44,210],[456,24,420],[482,66,170],[550,50,250],[602,36,330],[640,80,130],[722,48,200],[772,40,280],[814,62,160],[878,30,360],[910,70,140],[982,52,220],[1036,44,180],[1082,60,260],[1144,56,120]];
  return (
    <svg viewBox="0 0 1200 440" preserveAspectRatio="xMidYMax slice" className={className} aria-hidden="true">
      {b.map(([x, w, h], i) => <rect key={i} x={x} y={440 - h} width={w} height={h} fill="currentColor" opacity={0.35 + (i % 3) * 0.2} />)}
      <polygon points="456,20 468,-60 480,20" fill="currentColor" opacity="0.75" />
      <polygon points="306,140 322,90 338,140" fill="currentColor" opacity="0.55" />
    </svg>
  );
}
