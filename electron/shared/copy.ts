/** Non-judgemental, science-grounded lines shown during an urge. */
export interface UrgeQuote {
  text: string;
  source?: string;
}

export const URGE_QUOTES: UrgeQuote[] = [
  {
    text: 'An urge is a wave. It rises, it peaks, it passes. You do not have to stop it - you have to outlast it.',
    source: 'Urge surfing practice',
  },
  {
    text: 'Dopamine is a signal of wanting, not an order to act. A craving is a prediction, not a fact.',
    source: 'Wanting vs. liking research (Berridge)',
  },
  {
    text: 'Most urges peak and fade inside a few minutes. Ten minutes is usually enough.',
    source: 'Delay tactics',
  },
  {
    text: 'You are not your thoughts. You are the one noticing them, and you get to choose what happens next.',
    source: 'Mindfulness practice',
  },
  {
    text: 'The goal is not a perfect record. The goal is a fast restart.',
  },
  {
    text: 'Boredom is not an emergency. It is an invitation to do something else.',
  },
  {
    text: 'Every time you delay, you make the next delay easier. That is how habits get rewritten.',
  },
  {
    text: 'Your cue is predictable, and so are you. Environment beats willpower when both are available.',
  },
  {
    text: 'Sleepy, stressed and alone is a hard combination. Change one of the three tonight.',
  },
  {
    text: 'A slip is data. It is not a verdict, and it is not the end of the story.',
  },
  {
    text: 'Rest is part of the plan, not a reward for the plan.',
  },
  {
    text: 'You have handled hard nights before. This is another one of those.',
  },
  {
    text: 'Attention is yours to place. Place it somewhere that is not a trap.',
  },
];

export const RELAPSE_TRIGGER_LABELS: Record<string, string> = {
  stress: 'Stress',
  boredom: 'Boredom',
  loneliness: 'Loneliness',
  late_night: 'Late at night',
  social_media: 'Social media',
  lonely_workspace: 'Being alone online',
  sleep_deprivation: 'Not enough sleep',
  low_mood: 'Low mood',
  other: 'Something else',
};

export const TACTIC_LABELS: Record<string, string> = {
  breathing: 'Breathing session',
  delay: 'Delay timer',
  game: 'Focus game',
  soundscape: 'Calming sound',
  journal: 'Journal entry',
  why_note: 'Why note',
  none: 'No tactic',
};

export const MOOD_LABELS: Record<number, string> = {
  1: 'Low',
  2: 'Heavy',
  3: 'Neutral',
  4: 'Good',
  5: 'Great',
};

export const DISCLAIMER =
  'Fortify is not a medical device. If you feel distressed, please talk to a trusted adult or a mental-health professional.';
