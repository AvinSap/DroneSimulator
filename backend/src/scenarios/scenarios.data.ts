import { Scenario } from './scenario.types';

export const SCENARIOS: Scenario[] = [
  {
    id: 'normal',
    name: 'Normal flight',
    category: 'baseline',
    summary: 'An agricultural spray drone flies its planned route from base (A) to the field end (B).',
    attack: 'No attacker. This is the baseline every attack is compared against.',
    defense: 'None needed.',
    hasDefense: false,
    quiz: [],
    realWorld: null,
  },
  {
    id: 'jamming',
    name: 'Jamming',
    category: 'radio',
    summary: 'An attacker transmits noise on the control frequency and drowns out the real signal.',
    attack: 'The link fades near the jammer, then drops. The drone disappears from the ground station.',
    defense: 'Frequency hopping (FHSS) moves to clean channels; a link-loss failsafe returns the drone home.',
    hasDefense: true,
    quiz: [
      {
        question: 'What does a jammer actually do to the drone?',
        options: [
          "Hacks into the drone's software",
          'Drowns out the control signal with radio noise',
          'Sends the drone a fake GPS location',
          "Corrupts the drone's AI model",
        ],
        answer: 1,
        explanation:
          'A jammer never touches the drone. It just blasts noise on the same frequency so the real control signal gets lost.',
      },
      {
        question: 'Why could the operator only see a "?" after the signal was lost?',
        options: [
          "The drone's camera stopped working",
          'The map on the ground station froze',
          'With the link gone, no new position updates reached the ground station',
          'The drone landed immediately',
        ],
        answer: 2,
        explanation:
          'Position updates travel over the same radio link. Once it is jammed, the operator only knows where the drone was last seen.',
      },
      {
        question: 'How does frequency hopping beat a jammer?',
        options: [
          'It makes the signal louder than the jammer',
          'It encrypts every command',
          'It switches rapidly between many channels, so most hops avoid the jammed ones',
          'It turns off the radio until the jammer leaves',
        ],
        answer: 2,
        explanation:
          'A jammer can only cover some frequencies. Hopping across many channels keeps the link alive. Encryption alone would not help, because noise is not a message.',
      },
    ],
    realWorld: {
      text: 'A 2023 study by the UK defence think tank RUSI estimated that Ukraine was losing roughly 10,000 drones a month, with Russian electronic warfare, including jamming, among the main causes.',
      source: 'RUSI report, reported by Forces News (2023)',
      url: 'https://www.forcesnews.com/ukraine/ukraine-losing-10000-uav-drones-month-it-battles-russia',
    },
  },
  {
    id: 'gps-spoofing',
    name: 'GPS Spoofing',
    category: 'navigation',
    summary: 'Fake GPS signals, stronger than real satellites, slowly drag the drone off course.',
    attack: 'The drone thinks it is on route to B but actually ends up somewhere else.',
    defense: 'Cross-check GPS against the IMU and camera; reject GPS when they disagree.',
    hasDefense: true,
    quiz: [
      {
        question: 'Why did the operator not notice anything wrong during the spoofing attack?',
        options: [
          'The control link stayed at 100% and GPS still reported a normal fix',
          "The operator's screen was turned off",
          'The drone was also being jammed',
          'The alarm was muted',
        ],
        answer: 0,
        explanation:
          'Spoofing does not break anything visible. The link is fine and GPS looks healthy, which is exactly what makes it dangerous.',
      },
      {
        question: 'Why does a spoofer drag the position slowly instead of jumping it?',
        options: [
          'Spoofing hardware can only move slowly',
          'Satellites move slowly across the sky',
          'A sudden jump would set off alarms; a slow drift looks like normal GPS wobble',
          'To save battery on the spoofer',
        ],
        answer: 2,
        explanation:
          'Big sudden jumps are easy to flag. A gradual drift stays under the radar until the drone is far off course.',
      },
      {
        question: 'How did the defense catch the spoofing?',
        options: [
          'It asked the operator to confirm the position',
          'It compared GPS against the IMU and camera, which the spoofer cannot fake',
          'It flew higher to get a better signal',
          'It switched to a different radio channel',
        ],
        answer: 1,
        explanation:
          'Motion sensors and camera-based navigation work without GPS. When they disagree with GPS by more than a few metres, GPS is rejected.',
      },
    ],
    realWorld: {
      text: 'In June 2012, University of Texas at Austin researchers used a spoofer built for under $1,000 to take over a drone\'s GPS and send it off course, in front of U.S. Department of Homeland Security officials at White Sands, New Mexico.',
      source: 'UT Austin Radionavigation Lab (2012)',
      url: 'https://ae.utexas.edu/?p=8578',
    },
  },
  {
    id: 'dos',
    name: 'Denial of Service',
    category: 'network',
    summary: 'The attacker floods the radio link with thousands of fake packets per second.',
    attack: 'Latency spikes, the operator screen lags, the drone stalls and ignores Return-Home.',
    defense: 'Rate limiting plus MAVLink 2 message signing drops unauthenticated packets.',
    hasDefense: true,
    quiz: [
      {
        question: 'What does the attacker send in a denial-of-service attack?',
        options: [
          'Fake GPS signals',
          'A flood of junk messages that overwhelms the link and the flight controller',
          'Plain radio noise',
          'Poisoned training data',
        ],
        answer: 1,
        explanation:
          'Unlike jamming, DoS sends real-looking messages, so many that the drone spends all its time processing junk.',
      },
      {
        question: 'Why was the "Return Home" command ignored?',
        options: [
          'The drone was out of battery',
          'The operator sent the wrong command',
          'It was stuck behind thousands of fake packets and never got processed',
          'GPS was lost',
        ],
        answer: 2,
        explanation:
          'The real command arrived, but it was buried under the flood. The drone could not get to it in time.',
      },
      {
        question: 'What does message signing do?',
        options: [
          'Lets the drone check each packet came from the real controller and drop the rest',
          'Compresses packets so they travel faster',
          "Hides the drone's location",
          'Makes the radio signal stronger',
        ],
        answer: 0,
        explanation:
          'Signed packets carry proof of who sent them. Anything unsigned is thrown away before it can overload the flight controller.',
      },
    ],
    realWorld: {
      text: 'In 2013, security researcher Samy Kamkar released SkyJack, which cuts Parrot AR.Drones off from their controller\'s Wi-Fi link and then takes them over. The drones used no authentication or encryption on that link.',
      source: 'SkyJack project, Samy Kamkar (2013)',
      url: 'https://github.com/samyk/skyjack',
    },
  },
  {
    id: 'data-poisoning',
    name: 'Data Poisoning',
    category: 'AI',
    summary: 'The crop-health AI was trained on tampered data where some "blight" labels were flipped to "healthy".',
    attack: 'The flight looks normal, but infected tiles are classified healthy and never sprayed.',
    defense: 'Validate training data (provenance + outlier checks) and cross-check with a second model.',
    hasDefense: true,
    quiz: [
      {
        question: 'Where did the attacker strike in the data poisoning scenario?',
        options: [
          "The drone's radio link",
          'The GPS signal',
          'The data used to train the AI, before the flight ever happened',
          'The spray nozzle',
        ],
        answer: 2,
        explanation:
          'The attacker never touched the drone. They tampered with the training images so the AI learned the wrong thing.',
      },
      {
        question: 'Why is data poisoning so hard to notice?',
        options: [
          'The drone flies completely normally; only the results are wrong',
          'It only happens at night',
          'The drone turns off its cameras',
          'The control link goes down',
        ],
        answer: 0,
        explanation:
          'GPS, link and route all look perfect. You only find out later, when the blight has already spread.',
      },
      {
        question: 'Which defense helps against data poisoning?',
        options: [
          'Flying faster over the field',
          'Using a stronger radio',
          "Checking the training data's source and flagging mislabeled outliers before training",
          'Turning the AI off completely',
        ],
        answer: 2,
        explanation:
          'Clean data in means a trustworthy model out. Provenance and outlier checks catch flipped labels before they do damage.',
      },
    ],
    realWorld: {
      text: 'Researchers from Google, ETH Zurich and others showed they could have poisoned 0.01% of two huge public AI image datasets for about $60, by buying expired web domains the datasets still pointed to.',
      source: 'Carlini et al., IEEE Symposium on Security and Privacy (2024)',
      url: 'https://arxiv.org/abs/2302.10149',
    }, 
  },
];