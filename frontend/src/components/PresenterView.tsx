import { useEffect } from 'react';
import type { Scenario } from '../types/scenario';
import type { DroneState, SimMode } from '../types/simulation';
import { scenarioIcon } from '../sim/scenarioMeta';
import { Icon } from './Icon';
import { FlightMap } from './FlightMap';
import './PresenterView.css';

interface PresenterViewProps {
  scenario: Scenario;
  mode: SimMode;
  onModeChange: (mode: SimMode) => void;
  drone: DroneState | null;
  running: boolean;
  paused: boolean;
  onStart: () => void;
  onPause: () => void;
  onResume: () => void;
  onStop: () => void;
  onExit: () => void;
}

function toneOf(drone: DroneState | null): 'info' | 'good' | 'bad' {
  if (!drone) return 'info';
  if (drone.alert || drone.status === 'lost' || drone.status === 'crashed') return 'bad';
  if (drone.defenseActive || drone.status === 'arrived') return 'good';
  return 'info';
}

export function PresenterView({
  scenario,
  mode,
  onModeChange,
  drone,
  running,
  paused,
  onStart,
  onPause,
  onResume,
  onStop,
  onExit,
}: PresenterViewProps) {
  useEffect(() => {
    document.documentElement.requestFullscreen?.().catch(() => {});

    const onFullscreenChange = () => {
      if (!document.fullscreenElement) onExit();
    };
    document.addEventListener('fullscreenchange', onFullscreenChange);

    return () => {
      document.removeEventListener('fullscreenchange', onFullscreenChange);
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    };
  }, [onExit]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat) return;
      const key = e.key.toLowerCase();

      if (key === ' ') {
        e.preventDefault();
        if (document.activeElement instanceof HTMLElement) document.activeElement.blur();
        if (!running) onStart();
        else if (paused) onResume();
        else onPause();
      } else if (key === 'r') {
        onStart();
      } else if (key === 's') {
        onStop();
      } else if (key === 'a' && scenario.hasDefense) {
        onModeChange('attack');
      } else if (key === 'd' && scenario.hasDefense) {
        onModeChange('defense');
      } else if (key === 'escape') {
        onExit();
      }
    };

    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [running, paused, scenario.hasDefense, onStart, onPause, onResume, onStop, onModeChange, onExit]);

  const tone = toneOf(drone);
  const latency = drone && drone.linkStrength > 0 ? `${drone.latencyMs} ms` : '—';

  return (
    <div className="presenter">
      <header className="presenter-bar">
        <div className="presenter-title">
          <span className="presenter-icon">
            <Icon name={scenarioIcon(scenario.id)} size={30} />
          </span>
          {scenario.name}
          {scenario.hasDefense && (
            <span className={mode === 'attack' ? 'mode-badge attack' : 'mode-badge defense'}>
              {mode === 'attack' ? 'Attack' : 'Defense'}
            </span>
          )}
        </div>

        <div className="presenter-controls">
          {scenario.hasDefense && (
            <div className="btn-group">
              <button className={mode === 'attack' ? 'btn on' : 'btn'} onClick={() => onModeChange('attack')}>
                Attack
              </button>
              <button
                className={mode === 'defense' ? 'btn on defense' : 'btn'}
                onClick={() => onModeChange('defense')}
              >
                Defense
              </button>
            </div>
          )}
          <div className="btn-group">
            <button className="btn pill primary" onClick={onStart}>
              {running ? '↻ Restart' : '▶ Run'}
            </button>
            <button className={paused ? 'btn pill on' : 'btn pill'} disabled={!running} onClick={paused ? onResume : onPause}>
              {paused ? '▶ Resume' : '❚❚ Pause'}
            </button>
            <button className="btn pill" disabled={!running} onClick={onStop}>
              ■ Stop
            </button>
          </div>
          <button className="btn pill exit" onClick={onExit}>
            ✕ Exit
          </button>
        </div>
      </header>

      <div className="presenter-stage">
        <div className="presenter-map">
          <FlightMap drone={drone} scenarioId={scenario.id} />
          {paused && <div className="paused-badge">❚❚ PAUSED</div>}
        </div>
      </div>

      <div className={`presenter-caption caption-${tone}`}>
        <p className="caption-message">{drone ? drone.message : 'Press Space to start the flight'}</p>
        {drone && (
          <p className="caption-stats">
            Control link {Math.round(drone.linkStrength)}% · Latency {latency} · Route{' '}
            {Math.round(drone.progress * 100)}%
          </p>
        )}
      </div>

      <footer className="presenter-keys">
        <kbd>Space</kbd> play / pause · <kbd>R</kbd> restart · <kbd>S</kbd> stop
        {scenario.hasDefense && (
          <>
            {' '}
            · <kbd>A</kbd> attack · <kbd>D</kbd> defense
          </>
        )}{' '}
        · <kbd>Esc</kbd> exit
      </footer>
    </div>
  );
}