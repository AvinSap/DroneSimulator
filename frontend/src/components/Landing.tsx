import type { Scenario } from '../types/scenario';
import { scenarioIcon, CATEGORY_LABELS } from '../sim/scenarioMeta';
import { Icon, type IconName } from './Icon';
import { BRAND_LIGHT, BRAND_BOLD, APP_SUBTITLE } from '../brand';
import './Landing.css';

interface LandingProps {
  scenarios: Scenario[];
  onLaunch: (scenarioId?: string) => void;
}

const AUDIENCES: { icon: IconName; title: string; text: string }[] = [
  {
    icon: 'graduation',
    title: 'Universities & cyber courses',
    text: 'Give students a hands-on lab for drone and cyber-physical security, with no hardware, no flight permits, and no risk.',
  },
  {
    icon: 'pilot',
    title: 'Drone pilot training programs',
    text: 'Show new pilots what jamming, spoofing and packet floods look like, so they recognise an attack in the field.',
  },
  {
    icon: 'sprout',
    title: 'Agricultural operators & co-ops',
    text: 'Train spray-drone crews on the threats that can wreck a mission, and the defenses worth asking vendors about.',
  },
];

const STEPS = [
  { title: 'Pick a scenario', text: 'Choose an attack from the library, from radio jamming to poisoned AI training data.' },
  { title: 'Watch attack, then defense', text: 'Run the flight in attack mode, then switch on the defense and see how it holds.' },
  { title: 'Pass the knowledge check', text: 'Answer three questions to complete the scenario and track your progress.' },
];

const HIGHLIGHTS = [
  { value: '5', label: 'interactive scenarios' },
  { value: '2', label: 'modes each: attack & defense' },
  { value: '12', label: 'knowledge-check questions' },
  { value: '0', label: 'installs: runs in the browser' },
];

function Drone({ x, y, color, opacity = 1 }: { x: number; y: number; color: string; opacity?: number }) {
  return (
    <g transform={`translate(${x} ${y})`} stroke={color} fill="none" strokeWidth={2.5} opacity={opacity}>
      <path d="M-9 -9 L9 9 M9 -9 L-9 9" />
      <circle cx={-9} cy={-9} r={5} />
      <circle cx={9} cy={-9} r={5} />
      <circle cx={9} cy={9} r={5} />
      <circle cx={-9} cy={9} r={5} />
      <rect x={-3.5} y={-3.5} width={7} height={7} fill={color} stroke="none" />
    </g>
  );
}

function HeroIllustration() {
  return (
    <svg className="hero-art" viewBox="0 0 420 300" role="img" aria-label="A drone being pulled off course by GPS spoofing">
      <defs>
        <pattern id="rows" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
          <line x1="0" y1="0" x2="0" y2="14" stroke="rgba(120,200,120,0.14)" strokeWidth="1" />
        </pattern>
      </defs>
      <rect width="420" height="300" rx="18" fill="#143220" />
      <rect width="420" height="300" rx="18" fill="url(#rows)" />

      <circle cx="118" cy="238" r="60" fill="rgba(248,81,73,0.10)" />
      <circle cx="118" cy="238" r="38" fill="none" stroke="#f85149" strokeWidth="2" opacity="0.6" />
      <circle cx="118" cy="238" r="20" fill="none" stroke="#f85149" strokeWidth="2" opacity="0.85" />
      <circle cx="118" cy="238" r="6" fill="#f85149" />
      <text x="130" y="262" fill="#f85149" fontSize="11" fontWeight="700">SPOOFER</text>

      <line x1="48" y1="252" x2="372" y2="58" stroke="rgba(230,237,243,0.45)" strokeWidth="2" strokeDasharray="6 6" />
      <circle cx="48" cy="252" r="5" fill="#e6edf3" />
      <circle cx="372" cy="58" r="5" fill="#e6edf3" />
      <text x="36" y="278" fill="#e6edf3" fontSize="12" fontWeight="700">A</text>
      <text x="380" y="52" fill="#e6edf3" fontSize="12" fontWeight="700">B</text>

      <path d="M48 252 Q170 182 236 196" fill="none" stroke="rgba(230,237,243,0.85)" strokeWidth="3" />
      <line x1="248" y1="131" x2="236" y2="196" stroke="#f85149" strokeWidth="2" strokeDasharray="4 4" />
      <text x="250" y="170" fill="#ffa198" fontSize="12" fontWeight="700">42 m off</text>

      <Drone x={248} y={131} color="#58a6ff" opacity={0.75} />
      <text x="264" y="118" fill="#79c0ff" fontSize="11">what the drone thinks</text>
      <Drone x={236} y={196} color="#ffffff" />
      <text x="252" y="222" fill="#e6edf3" fontSize="11">where it really is</text>
    </svg>
  );
}

export function Landing({ scenarios, onLaunch }: LandingProps) {
  return (
    <div className="landing">
      <header className="landing-nav">
        <span className="landing-brand">
          <span className="brand-light">{BRAND_LIGHT}</span>
          <span className="brand-bold">{BRAND_BOLD}</span>
        </span>
        <button className="btn pill primary" onClick={() => onLaunch()}>
          Launch simulator
        </button>
      </header>

      <section className="landing-hero">
        <div className="hero-copy">
          <p className="eyebrow">{APP_SUBTITLE}</p>
          <h1>
            See how drones get hacked - <span className="accent">and how to stop it.</span>
          </h1>
          <p className="hero-sub">
            An interactive simulator where you watch real attack techniques take over an agricultural spray
            drone, then switch on the defense and see it hold.
          </p>
          <div className="hero-actions">
            <button className="btn pill primary big" onClick={() => onLaunch()}>
              ▶ Launch simulator
            </button>
            <a className="btn pill big" href="#scenarios">
              See the scenarios
            </a>
          </div>
        </div>
        <HeroIllustration />
      </section>

      <section className="highlights">
        {HIGHLIGHTS.map((h) => (
          <div key={h.label} className="highlight">
            <span className="highlight-value">{h.value}</span>
            <span className="highlight-label">{h.label}</span>
          </div>
        ))}
      </section>

      <section className="landing-section">
        <h2>Who it's for</h2>
        <div className="grid-3">
          {AUDIENCES.map((a) => (
            <article key={a.title} className="card feature">
              <span className="feature-icon">
                <Icon name={a.icon} size={30} />
              </span>
              <h3>{a.title}</h3>
              <p>{a.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="landing-section">
        <h2>How it works</h2>
        <ol className="steps">
          {STEPS.map((step, i) => (
            <li key={step.title} className="card step">
              <span className="step-number">{i + 1}</span>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      {scenarios.length > 0 && (
        <section className="landing-section" id="scenarios">
          <h2>Scenario library</h2>
          <div className="scenario-grid">
            {scenarios.map((s) => (
              <button key={s.id} className="card scenario-card" onClick={() => onLaunch(s.id)}>
                <span className="scenario-card-icon">
                  <Icon name={scenarioIcon(s.id)} size={28} />
                </span>
                <span className="scenario-card-tag">{CATEGORY_LABELS[s.category]}</span>
                <h3>{s.name}</h3>
                <p>{s.summary}</p>
                <span className="scenario-card-cta">Try it →</span>
              </button>
            ))}
          </div>
        </section>
      )}

      <section className="landing-cta">
        <h2>Ready to see an attack up close?</h2>
        <button className="btn pill primary big" onClick={() => onLaunch()}>
          ▶ Launch simulator
        </button>
      </section>

      <footer className="landing-footer">
        Built at Southeast Missouri State University by Avin Sapkota · Educational simulator - no real drones were harmed.
      </footer>
    </div>
  );
}