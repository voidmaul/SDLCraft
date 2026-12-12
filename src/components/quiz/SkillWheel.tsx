import type { CompetencyScore } from "../../utils/competencyMapping";

interface SkillWheelProps {
  scores: CompetencyScore[];
}

const SIZE = 260;
const CENTER = SIZE / 2;
const RADIUS = 82;
const AXIS_COUNT = 5;

function angleFor(index: number): number {
  return -Math.PI / 2 + (index * 2 * Math.PI) / AXIS_COUNT;
}

function pointFor(index: number, radius: number): { x: number; y: number } {
  const angle = angleFor(index);
  return {
    x: CENTER + Math.cos(angle) * radius,
    y: CENTER + Math.sin(angle) * radius,
  };
}

function polygonPoints(values: number[]): string {
  return values
    .map((value, index) => {
      const { x, y } = pointFor(index, value);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");
}

function textAnchorFor(index: number): "start" | "middle" | "end" {
  const x = Math.cos(angleFor(index));
  if (x > 0.2) return "start";
  if (x < -0.2) return "end";
  return "middle";
}

function labelOffsetFor(index: number): number {
  const y = Math.sin(angleFor(index));
  if (y > 0.5) return 12;
  if (y < -0.5) return -4;
  return 4;
}

/**
 * Radar chart 5 kompetensi berbasis SVG murni (tanpa library chart) dengan
 * daftar nilai teks aksesibel sebagai fallback screen reader (REQ-QZ-03).
 */
export function SkillWheel({ scores }: SkillWheelProps) {
  const ringLevels = [0.25, 0.5, 0.75, 1];
  const dataValues = scores.map(
    (score) => (Math.max(0, Math.min(100, score.pct)) / 100) * RADIUS,
  );

  return (
    <figure className="rounded-2xl border-2 border-slate-200 bg-white p-4">
      <figcaption className="mb-1 text-[11px] font-black uppercase tracking-widest text-slate-600">
        Skill Wheel · 5 Kompetensi
      </figcaption>

      <div className="flex justify-center">
        <svg
          viewBox="-12 -12 284 284"
          role="presentation"
          aria-hidden="true"
          className="h-auto w-full max-w-[280px]"
        >
          {/* Grid rings */}
          {ringLevels.map((level) => (
            <polygon
              key={level}
              points={polygonPoints(
                Array.from({ length: AXIS_COUNT }, () => RADIUS * level),
              )}
              fill="none"
              stroke={level === 1 ? "#94a3b8" : "#e2e8f0"}
              strokeWidth={level === 1 ? 1.5 : 1}
            />
          ))}

          {/* Axes */}
          {Array.from({ length: AXIS_COUNT }, (_, index) => {
            const end = pointFor(index, RADIUS);
            return (
              <line
                key={index}
                x1={CENTER}
                y1={CENTER}
                x2={end.x}
                y2={end.y}
                stroke="#cbd5e1"
                strokeWidth={1}
              />
            );
          })}

          {/* Data polygon */}
          <polygon
            points={polygonPoints(dataValues)}
            fill="rgba(255,201,8,0.35)"
            stroke="#0f172a"
            strokeWidth={2}
            strokeLinejoin="round"
          />

          {/* Data points */}
          {dataValues.map((value, index) => {
            const { x, y } = pointFor(index, value);
            return (
              <circle
                key={index}
                cx={x}
                cy={y}
                r={3.5}
                fill="#FFC908"
                stroke="#0f172a"
                strokeWidth={1.5}
              />
            );
          })}

          {/* Axis labels */}
          {scores.map((score, index) => {
            const { x, y } = pointFor(index, RADIUS + 20);
            return (
              <text
                key={score.key}
                x={x}
                y={y + labelOffsetFor(index)}
                textAnchor={textAnchorFor(index)}
                fontSize={11}
                fontWeight={800}
                fill="#0f172a"
              >
                {score.shortLabel}
              </text>
            );
          })}
        </svg>
      </div>

      {/* Fallback teks / tabel aksesibel untuk screen reader */}
      <ul
        className="mt-3 space-y-1.5"
        aria-label="Nilai penguasaan per kompetensi"
      >
        {scores.map((score) => {
          const tone =
            score.pct >= 70
              ? "text-emerald-700"
              : score.pct >= 50
                ? "text-amber-700"
                : "text-rose-700";
          return (
            <li
              key={score.key}
              className="flex items-center justify-between gap-2 text-xs"
            >
              <span className="font-bold text-slate-700">{score.label}</span>
              <span className={`font-black ${tone}`}>
                {score.total > 0
                  ? `${score.pct}% (${score.correct}/${score.total})`
                  : "Belum diuji"}
              </span>
            </li>
          );
        })}
      </ul>
    </figure>
  );
}
