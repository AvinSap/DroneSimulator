import { useState, type ChangeEvent } from 'react';
import { BRAND_LIGHT, BRAND_BOLD } from '../brand';
import './Certificate.css';

interface CertificateProps {
  scenarioNames: string[];
  onBack: () => void;
}

function certificateId(name: string, date: string): string {
  let hash = 0;
  for (const char of `${name.trim().toLowerCase()}|${date}`) {
    hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  }
  const code = hash.toString(36).toUpperCase().padStart(7, '0');
  return `SB-${code.slice(0, 4)}-${code.slice(4)}`;
}

export function Certificate({ scenarioNames, onBack }: CertificateProps) {
  const [name, setName] = useState('');
  const date = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  const hasName = name.trim().length > 0;

  return (
    <div className="cert-page">
      <div className="cert-toolbar">
        <button className="btn pill" onClick={onBack}>
          ← Back to simulator
        </button>
        <label className="cert-input">
          <span>Name on certificate</span>
          <input
            value={name}
            onChange={(e: ChangeEvent<HTMLInputElement>) => setName(e.target.value)}
            placeholder="Type your full name"
            maxLength={60}
          />
        </label>
        <button className="btn pill primary" disabled={!hasName} onClick={() => window.print()}>
          🖨 Print / Save as PDF
        </button>
      </div>

      <div className="certificate">
        <div className="cert-inner">
          <div className="cert-brand">
            <svg className="cert-logo" viewBox="0 0 32 32" aria-hidden="true">
              <path d="M9 9 L23 23 M23 9 L9 23" />
              <circle cx="9" cy="9" r="4.5" />
              <circle cx="23" cy="9" r="4.5" />
              <circle cx="23" cy="23" r="4.5" />
              <circle cx="9" cy="23" r="4.5" />
              <rect x="13" y="13" width="6" height="6" rx="1.5" />
            </svg>
            <span>
              <span className="cert-brand-light">{BRAND_LIGHT}</span>
              <span className="cert-brand-bold">{BRAND_BOLD}</span>
            </span>
          </div>

          <p className="cert-kicker">Certificate of Completion</p>
          <h1 className="cert-title">Drone Security Fundamentals</h1>

          <p className="cert-text">This certifies that</p>
          <p className={hasName ? 'cert-name' : 'cert-name placeholder'}>{hasName ? name : 'Your Name'}</p>
          <p className="cert-text">
            has completed every attack-and-defense scenario and knowledge check in the SkyBreach Drone Cyber
            Range, covering:
          </p>

          <ul className="cert-topics">
            {scenarioNames.map((topic) => (
              <li key={topic}>{topic}</li>
            ))}
          </ul>

          <div className="cert-footer">
            <div className="cert-field">
              <span className="cert-value">{date}</span>
              <span className="cert-label">Date completed</span>
            </div>
            <div className="cert-seal" aria-hidden="true">
              ✓
            </div>
            <div className="cert-field">
              <span className="cert-value">{certificateId(name, date)}</span>
              <span className="cert-label">Certificate ID</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}