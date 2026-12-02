import "./ResultPie.css";

// Distinct slice colours that keep white labels readable.
const COLORS = [
  "#c8102e",
  "#1d4ed8",
  "#b45309",
  "#0f766e",
  "#7e22ce",
  "#be185d",
  "#4d7c0f",
  "#475569",
];

function point(angle, radius) {
  const radians = ((angle - 90) * Math.PI) / 180;
  return [100 + radius * Math.cos(radians), 100 + radius * Math.sin(radians)];
}

/**
 * Pie chart of the votes in one category.
 *  rows       [{ key, name, position, count }]
 *  winnerKeys Set of "name|position" keys fixed as winners (optional)
 *  final      true once results are published (shows "Winner" not "Leading")
 */
export default function ResultPie({ rows, winnerKeys, final = false }) {
  const sum = rows.reduce((total, row) => total + row.count, 0);
  const top = rows.length ? Math.max(...rows.map((row) => row.count)) : 0;

  const leaders =
    winnerKeys && winnerKeys.size > 0
      ? winnerKeys
      : new Set(
          rows
            .filter((row) => top > 0 && row.count === top)
            .map((row) => row.key)
        );

  let angle = 0;
  const slices = rows.map((row, index) => {
    const fraction = sum ? row.count / sum : 0;
    const start = angle;
    const end = angle + fraction * 360;
    angle = end;
    return { ...row, index, fraction, start, end };
  });

  const summary = slices
    .map((s) => `${s.name} ${s.count} votes`)
    .join(", ");

  return (
    <div className="rp">
      <svg
        className="rp-pie"
        viewBox="0 0 200 200"
        role="img"
        aria-label={`Pie chart of votes: ${summary}`}
      >
        {sum === 0 ? (
          <>
            <circle cx="100" cy="100" r="90" fill="#9ca3af" />
            <text
              x="100"
              y="100"
              textAnchor="middle"
              dominantBaseline="central"
              fill="#fff"
              fontSize="14"
              fontWeight="700"
            >
              No votes
            </text>
          </>
        ) : (
          slices
            .filter((s) => s.count > 0)
            .map((s) => {
              const color = COLORS[s.index % COLORS.length];
              const [x1, y1] = point(s.start, 90);
              const [x2, y2] = point(s.end, 90);
              const [tx, ty] = point((s.start + s.end) / 2, 58);

              return (
                <g key={s.key}>
                  {s.fraction >= 0.9999 ? (
                    <circle cx="100" cy="100" r="90" fill={color} />
                  ) : (
                    <path
                      d={`M100 100 L${x1.toFixed(2)} ${y1.toFixed(2)} A90 90 0 ${
                        s.end - s.start > 180 ? 1 : 0
                      } 1 ${x2.toFixed(2)} ${y2.toFixed(2)} Z`}
                      fill={color}
                    />
                  )}
                  {s.fraction >= 0.08 && (
                    <text
                      x={tx.toFixed(1)}
                      y={ty.toFixed(1)}
                      textAnchor="middle"
                      dominantBaseline="central"
                      fill="#fff"
                      fontSize="13"
                      fontWeight="700"
                    >
                      {Math.round(s.fraction * 100)}%
                    </text>
                  )}
                </g>
              );
            })
        )}
      </svg>

      <ul className="rp-legend">
        {slices.map((s) => (
          <li key={s.key} className={leaders.has(s.key) ? "rp-leader" : ""}>
            <span
              className="rp-dot"
              style={{ background: COLORS[s.index % COLORS.length] }}
            />
            <span className="rp-name">
              <span>
                <strong>{s.name}</strong>
                {leaders.has(s.key) && (
                  <span className="rp-tag">
                    🏆 {final ? "Winner" : "Leading"}
                  </span>
                )}
              </span>
              <small>{s.position}</small>
            </span>
            <span className="rp-count">
              {s.count} vote{s.count === 1 ? "" : "s"} ·{" "}
              {sum ? Math.round((s.count / sum) * 100) : 0}%
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}