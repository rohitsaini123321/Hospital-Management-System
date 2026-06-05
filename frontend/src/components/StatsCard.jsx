export default function StatsCard({ icon, value, label, color }) {
  return (
    <div className="stats-card" style={{ '--card-color': color }}>
      <span className="stats-card-icon">{icon}</span>
      <div className="stats-card-value">{value}</div>
      <div className="stats-card-label">{label}</div>
    </div>
  );
}
