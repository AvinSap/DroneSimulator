import { useCallback, useEffect, useState } from 'react';
import type { Scenario } from './types/scenario';
import type { SimMode } from './types/simulation';
import { getScenarios } from './api/scenarios';
import { useSimulation } from './sim/useSimulation';
import { scenarioIcon, CATEGORY_LABELS } from './sim/scenarioMeta';
import { Icon } from './components/Icon';
import { FlightMap } from './components/FlightMap';
import { MissionLog } from './components/MissionLog';
import { ExpandableCard } from './components/ExpandableCard';
import { Quiz } from './components/Quiz';
import { Landing } from './components/Landing';
import { Certificate } from './components/Certificate';
import { PresenterView } from './components/PresenterView';
import { useProgress } from './sim/useProgress';
import { BRAND_LIGHT, BRAND_BOLD, APP_SUBTITLE, TAGLINE, ORG_LABEL } from './brand';
import './App.css';

function App() {
  const [scenarios, setScenarios] = useState<Scenario[]>([]);
  const [selected, setSelected] = useState<Scenario | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [mode, setMode] = useState<SimMode>('attack');
  const [view, setView] = useState<'landing' | 'simulator' | 'certificate'>('landing');
  const [presenting, setPresenting] = useState(false);
  const { drone, simError, log, running, paused, start, pause, resume, stop } = useSimulation();
  const { completed, markComplete, resetProgress } = useProgress();
  const [resetCount, setResetCount] = useState(0);

  useEffect(() => {
    getScenarios()
      .then((data) => {
        setScenarios(data);
        setSelected(data[0] ?? null);
      })
      .catch((err: Error) => setError(err.message));
  }, []);

  const showDrone = drone && selected && drone.scenarioId === selected.id ? drone : null;
  const trainable = scenarios.filter((s) => s.quiz.length > 0);
  const doneCount = trainable.filter((s) => completed.includes(s.id)).length;
  const progressPct = trainable.length > 0 ? (doneCount / trainable.length) * 100 : 0;

  const launch = (scenarioId?: string) => {
    const target = scenarios.find((s) => s.id === scenarioId);
    if (target) setSelected(target);
    setView('simulator');
    window.scrollTo(0, 0);
  };

  const goHome = () => {
    if (running) stop();
    setView('landing');
    window.scrollTo(0, 0);
  };

  const allDone = trainable.length > 0 && doneCount === trainable.length;

  const exitPresenter = useCallback(() => setPresenting(false), []);

  const handleResetProgress = () => {
    const ok = window.confirm('Clear all progress? Your checkmarks and certificate unlock will be removed.');
    if (!ok) return;
    resetProgress();
    setResetCount((count) => count + 1);
  };

  if (view === 'landing') return <Landing scenarios={scenarios} onLaunch={launch} />;

  if (view === 'certificate') {
    return (
      <Certificate
        scenarioNames={trainable.map((s) => s.name)}
        onBack={() => setView('simulator')}
      />
    );
  }

  if (presenting && selected) {
    return (
      <PresenterView
        scenario={selected}
        mode={mode}
        onModeChange={setMode}
        drone={showDrone}
        running={running}
        paused={paused}
        onStart={() => start(selected.id, selected.hasDefense ? mode : 'attack')}
        onPause={pause}
        onResume={resume}
        onStop={stop}
        onExit={exitPresenter}
      />
    );
  }

  return (
    <div className="shell">
      <aside className="sidebar">
        <button className="brand" onClick={goHome} title="Back to home">
          <svg className="logo" viewBox="0 0 32 32" aria-hidden="true">
            <path d="M9 9 L23 23 M23 9 L9 23" />
            <circle cx="9" cy="9" r="4.5" />
            <circle cx="23" cy="9" r="4.5" />
            <circle cx="23" cy="23" r="4.5" />
            <circle cx="9" cy="23" r="4.5" />
            <rect x="13" y="13" width="6" height="6" rx="1.5" />
          </svg>
          <span className="brand-name">
            <span className="brand-light">{BRAND_LIGHT}</span>
            <span className="brand-bold">{BRAND_BOLD}</span>
          </span>
        </button>

        <div className="nav-section">Scenario library</div>
        <nav className="nav">
          {scenarios.map((s) => (
            <button
              key={s.id}
              className={s.id === selected?.id ? 'nav-item active' : 'nav-item'}
              onClick={() => {
                if (running) stop();
                setSelected(s);
              }}
            >
              <span className="nav-icon">
                <Icon name={scenarioIcon(s.id)} />
              </span>
              <span className="nav-text">
                <span className="nav-name">{s.name}</span>
                <span className="nav-sub">{CATEGORY_LABELS[s.category]}</span>
              </span>
              {completed.includes(s.id) && <span className="nav-check">✓</span>}
            </button>
          ))}
        </nav>

        <div className="sidebar-foot">
          <div className="progress-label">
            <span>Training progress</span>
            <strong>
              {doneCount} / {trainable.length}
            </strong>
          </div>
          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${progressPct}%` }} />
          </div>
          {allDone ? (
            <button className="btn pill primary cert-unlock" onClick={() => setView('certificate')}>
              <Icon name="award" size={18} className="btn-icon" />
              Get your certificate
            </button>
          ) : (
            <p className="cert-hint">Complete all {trainable.length} to unlock your certificate.</p>
          )}
          {completed.length > 0 && (
            <button className="reset-link" onClick={handleResetProgress}>
              Reset progress
            </button>
          )}
          <div className="org-label">{ORG_LABEL}</div>
        </div>
      </aside>

      <div className="content">
        <header className="topbar">
          <span className="topbar-title">{APP_SUBTITLE}</span>
          <span className="topbar-tagline">{TAGLINE}</span>
        </header>

        {error ? (
          <p className="error">Could not load scenarios: {error}</p>
        ) : (
          selected && (
            <main className="main">
              <section className="hero">
                <h1>
                  <span className="head-icon">
                    <Icon name={scenarioIcon(selected.id)} size={32} />
                  </span>
                  {selected.name}
                </h1>
                <p className="summary">{selected.summary}</p>

                <div className="sim-controls">
                  {selected.hasDefense && (
                    <div className="btn-group">
                      <button
                        className={mode === 'attack' ? 'btn on' : 'btn'}
                        onClick={() => setMode('attack')}
                      >
                        Attack
                      </button>
                      <button
                        className={mode === 'defense' ? 'btn on defense' : 'btn'}
                        onClick={() => setMode('defense')}
                      >
                        Defense
                      </button>
                    </div>
                  )}

                  <div className="btn-group">
                    <button
                      className="btn pill primary"
                      onClick={() => start(selected.id, selected.hasDefense ? mode : 'attack')}
                    >
                      {running ? '↻ Restart' : '▶ Run flight'}
                    </button>
                    <button
                      className={paused ? 'btn pill on' : 'btn pill'}
                      disabled={!running}
                      onClick={paused ? resume : pause}
                    >
                      {paused ? '▶ Resume' : '❚❚ Pause'}
                    </button>
                    <button className="btn pill" disabled={!running} onClick={stop}>
                      ■ Stop
                    </button>
                  </div>

                  <button className="btn pill present" onClick={() => setPresenting(true)}>
                    <Icon name="expand" size={16} className="btn-icon" />
                    Present
                  </button>
                </div>

                {simError && <p className="error">{simError}</p>}
              </section>

              <div className="stage">
                <div className="stage-main">
                  <section className="card map-card">
                    <FlightMap drone={showDrone} scenarioId={selected.id} />
                  </section>

                  {selected.quiz.length > 0 && (
                    <Quiz
                      key={`${selected.id}-${resetCount}`}
                      scenarioName={selected.name}
                      questions={selected.quiz}
                      completed={completed.includes(selected.id)}
                      onPass={() => markComplete(selected.id)}
                    />
                  )}
                </div>

                <div className="side-panels">
                  <ExpandableCard title="What the attack does" icon="target" tone="attack">
                    <p>{selected.attack}</p>
                  </ExpandableCard>
                  <ExpandableCard title="How the defense works" icon="shield" tone="defense">
                    <p>{selected.defense}</p>
                  </ExpandableCard>
                  {selected.realWorld && (
                    <ExpandableCard title="In the real world" icon="globe" tone="real" className="panel-real">
                      <p>{selected.realWorld.text}</p>
                      <a className="source-link" href={selected.realWorld.url} target="_blank" rel="noreferrer">
                        Source: {selected.realWorld.source} ↗
                      </a>
                    </ExpandableCard>
                  )}
                  <ExpandableCard title="Mission log" icon="list" tone="log" className="log-panel">
                    <MissionLog entries={showDrone ? log : []} />
                  </ExpandableCard>
                </div>
              </div>
            </main>
          )
        )}
      </div>
    </div>
  );
}

export default App;