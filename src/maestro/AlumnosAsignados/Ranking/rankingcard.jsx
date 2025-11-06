// src/maestro/AlumnosAsignados/Ranking/rankingcard.jsx
/* eslint react/prop-types: 0 */
export default function RankingCard({
  rank,
  nombre,
  correctas,
  incorrectas,
  porcentaje,   // 0..1
  tiempoSeg,    // número o null
  puntos,
  completed,
  formatTime,
  variant,      // "podio" | undefined
}) {
  const porcentaje100 = Math.round((porcentaje || 0) * 100);

  const badgeRankClass =
    rank === 1 ? "badge gold" :
    rank === 2 ? "badge silver" :
    rank === 3 ? "badge bronze" :
    "badge";

  return (
    <div className={`ranking-card ${variant === "podio" ? "podio" : ""} ${!completed ? "not-completed" : ""}`}>
      <div className="left">
        {completed ? (
          <div className={badgeRankClass}>{rank}</div>
        ) : (
          <div className="badge muted">—</div>
        )}
        <div className="info">
          <div className="name">{nombre}</div>
          <div className="meta">
            <span className="chip correct">✔ Correctas: {correctas}</span>
            <span className="chip incorrect">✘ Incorrectas: {incorrectas}</span>
            <span className="chip neutral">📊 Porcentaje: {porcentaje100}%</span>
            <span className="chip neutral">⏱ Tiempo: {formatTime(tiempoSeg)}</span>
          </div>
        </div>
      </div>

      <div className="right">
        {completed ? (
          <div className="points">
            <span className="points-value">{puntos}</span>
            <span className="points-label">puntos</span>
          </div>
        ) : (
          <div className="no-completo">
            <span className="no-completo-badge">No completó</span>
          </div>
        )}
      </div>
    </div>
  );
}