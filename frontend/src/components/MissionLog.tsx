import type { LogEntry } from '../sim/useSimulation';

interface MissionLogProps {
  entries: LogEntry[];
}

export function MissionLog({ entries }: MissionLogProps) {
  if (entries.length === 0) {
    return <p className="muted">Press ▶ Run flight to start the mission.</p>;
  }

  return (
    <ol className="log">
      {[...entries].reverse().map((entry, i) => (
        <li key={entries.length - i} className={`log-${entry.tone}`}>
          <span className="log-time">{entry.time.toFixed(1)}s</span>
          <span>{entry.text}</span>
        </li>
      ))}
    </ol>
  );
}