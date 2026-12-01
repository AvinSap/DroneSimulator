import { useEffect, useRef, useState } from 'react';
import { socket } from './socket';
import { SimEvent, type DroneState, type SimMode } from '../types/simulation';
import { TICK_SECONDS } from './mapConfig';

export type LogTone = 'info' | 'good' | 'bad';

export interface LogEntry {
  time: number;
  changedAt: number;
  text: string;
  tone: LogTone;
}

function toneOf(state: DroneState): LogTone {
  if (state.alert || state.status === 'lost' || state.status === 'crashed') return 'bad';
  if (state.defenseActive || state.status === 'arrived') return 'good';
  return 'info';
}

const MERGE_WINDOW_SECONDS = 0.5;

function sameEvent(a: string, b: string): boolean {
  return a.replace(/\d+/g, '#') === b.replace(/\d+/g, '#');
}

export function useSimulation() {
  const [drone, setDrone] = useState<DroneState | null>(null);
  const [simError, setSimError] = useState<string | null>(null);
  const [active, setActive] = useState(false);
  const [paused, setPaused] = useState(false);
  const [log, setLog] = useState<LogEntry[]>([]);
  const framesRef = useRef(0);

  useEffect(() => {
    const onState = (state: DroneState) => {
      const time = framesRef.current * TICK_SECONDS;
      framesRef.current++;
      setDrone(state);
      setLog((prev) => {
        const last = prev[prev.length - 1];
        if (last && last.text === state.message) return prev;
        const isUpdate =
          last && sameEvent(last.text, state.message) && time - last.changedAt <= MERGE_WINDOW_SECONDS;
        if (last && isUpdate) {
          return [...prev.slice(0, -1), { ...last, changedAt: time, text: state.message, tone: toneOf(state) }];
        }
        return [...prev, { time, changedAt: time, text: state.message, tone: toneOf(state) }];
      });
    };
    const onError = (e: { message: string }) => {
      setSimError(e.message);
      setActive(false);
    };

    socket.on(SimEvent.State, onState);
    socket.on(SimEvent.Error, onError);

    return () => {
      socket.off(SimEvent.State, onState);
      socket.off(SimEvent.Error, onError);
    };
  }, []);

  const finished = drone !== null && (drone.status === 'arrived' || drone.status === 'crashed');
  const running = active && !finished;

  const start = (scenarioId: string, mode: SimMode) => {
    framesRef.current = 0;
    setSimError(null);
    setDrone(null);
    setLog([]);
    setActive(true);
    setPaused(false);
    socket.emit(SimEvent.Start, { scenarioId, mode });
  };

  const pause = () => {
    socket.emit(SimEvent.Pause);
    setPaused(true);
  };

  const resume = () => {
    socket.emit(SimEvent.Resume);
    setPaused(false);
  };

  const stop = () => {
    socket.emit(SimEvent.Stop);
    setActive(false);
    setPaused(false);
  };

  return { drone, simError, log, running, paused, start, pause, resume, stop };
}