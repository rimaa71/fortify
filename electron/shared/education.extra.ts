import type { EducationModule } from './types';

/**
 * Additional lessons. Kept in their own file so the core library stays easy to
 * scan. All claims are deliberately modest: mechanisms that are well supported,
 * no dramatic promises, no shame.
 */
export const extraAdultModules: EducationModule[] = [
  {
    id: 'shame-cycle',
    title: 'The shame cycle and how to break it',
    summary: 'Why secrecy makes the loop stronger, and what to do instead of hiding.',
    minutes: 4,
    audience: 'adult',
    category: 'mindset',
    xp: 70,
    sections: [
      {
        heading: 'Shame and secrecy feed each other',
        body: [
          'A common pattern looks like this: compulsive use, followed by shame, followed by a promise to never do it again, followed by secrecy. Secrecy reduces immediate discomfort but removes the social contact and honesty that usually help a person recover.',
          'Research on self-compassion (Kristin Neff and colleagues) consistently finds that self-criticism after a failure predicts avoidance and giving up, while self-compassion predicts persistence. This is not about letting yourself off the hook - it is about staying in the room long enough to learn.',
        ],
      },
      {
        heading: 'Name the feeling instead of the verdict',
        body: [
          'Instead of "I am disgusting", try "I feel ashamed, and shame is a signal that something matters to me." That small change turns a global judgement about your character into information about a moment.',
          'A useful test: would you say the sentence to a friend who told you the same thing? If not, it is probably too harsh to be useful.',
        ],
        callout:
          'A reset you can talk about is worth more than a perfect streak you have to hide. Honesty is a recovery tool, not a moral performance.',
      },
      {
        heading: 'Break the cycle with one small disclosure',
        body: [
          'You do not need to tell everyone. Choose one person, or one private journal entry, that states what happened and what you will change. The point is to end the secrecy loop, not to recruit an audience.',
          'Fortify has no public profiles and no leaderboards. Your journal is encrypted locally, which makes it a safe place to be honest first.',
        ],
      },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'According to self-compassion research, what tends to follow harsh self-criticism after a failure?',
        options: ['More persistence', 'Avoidance and giving up', 'Better sleep', 'Stronger impulse control'],
        answerIndex: 1,
        explain: 'Self-criticism is linked to hiding and quitting; self-compassion is linked to staying engaged and trying again.',
      },
      {
        id: 'q2',
        question: 'What is the purpose of one small, honest disclosure?',
        options: [
          'To punish yourself publicly',
          'To end the secrecy loop and get support',
          'To prove you are stronger than everyone',
          'To reset the streak automatically',
        ],
        answerIndex: 1,
        explain: 'Secrecy is what keeps the loop alive. One careful, honest disclosure breaks it without oversharing.',
      },
    ],
  },
  {
    id: 'identity-shift',
    title: 'Becoming the person who does not',
    summary: 'Identity-based change: a quieter, sturdier alternative to constant willpower.',
    minutes: 4,
    audience: 'adult',
    category: 'mindset',
    xp: 70,
    sections: [
      {
        heading: 'Goals versus identity',
        body: [
          'A goal says "I want to stop". An identity says "I am someone who does not do that any more." Behaviour-change research and clinical practice both suggest that identity-based habits are more durable, because the decision is made once and then expressed in many small ways.',
          'This is not positive thinking. It is a different question: not "what do I want to achieve?" but "what kind of person would naturally do this, and what would they do next?"',
        ],
      },
      {
        heading: 'Vote for the identity with small actions',
        body: [
          'Each small action is a vote. Charging the phone outside the bedroom is a vote. Going for a walk instead of scrolling is a vote. Logging an urge without acting on it is a strong vote.',
          'You do not need to believe it fully at first. Identity follows repeated behaviour more often than behaviour follows belief.',
        ],
        callout: 'You are not trying to win a fight forever. You are rehearsing a different life, one ordinary decision at a time.',
      },
      {
        heading: 'Language matters',
        body: [
          'Try replacing "I am quitting porn" with "I am building a life where I do not need it." The first frames every day as deprivation; the second frames it as construction.',
          'Fortify deliberately avoids shaming language. The words you use with yourself shape what feels possible.',
        ],
      },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'What is the main difference between a goal and an identity?',
        options: [
          'Goals are bigger than identities',
          'An identity makes the small decision follow from who you are becoming',
          'Identities never need action',
          'Goals are always private',
        ],
        answerIndex: 1,
        explain: 'Identity-based change reduces the number of decisions you have to make in the heat of the moment.',
      },
      {
        id: 'q2',
        question: 'What counts as a "vote" for a new identity?',
        options: [
          'Only perfect days',
          'Small repeatable actions like changing your environment or logging an urge',
          'Telling everyone about your plan',
          'Never thinking about the old habit',
        ],
        answerIndex: 1,
        explain: 'Repeated small actions are how identity actually changes.',
      },
    ],
  },
  {
    id: 'digital-boundaries',
    title: 'Digital boundaries that actually stick',
    summary: 'Design your devices so the hard decision is made before the hard moment.',
    minutes: 3,
    audience: 'adult',
    category: 'practice',
    xp: 60,
    sections: [
      {
        heading: 'Friction beats willpower',
        body: [
          'Most people make the same decision at the same time, in the same place, on the same device. That predictability is useful: you can change the setup once, and the decision becomes easier every night afterward.',
          'Add friction to the old path and remove friction from the new one. Move the router or laptop, log out of accounts, delete saved passwords, use a blocker with a schedule, and put a book or a charger where the phone used to be.',
        ],
      },
      {
        heading: 'Keep the good internet',
        body: [
          'The goal is not to become afraid of the internet. It is to stop consuming the one thing that reliably derails you. Keep the communities, courses and friends that help; block the specific paths that do not.',
          'A blunt "all or nothing" rule tends to break. A specific block at 21:00 on a phone you cannot easily override usually holds.',
        ],
        callout: 'Protecting a decision from a bad moment is not weakness. It is the most reliable form of self-respect.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'Why does adding friction to the old path work?',
        options: [
          'It removes all desire instantly',
          'It makes the automatic route harder before motivation is needed',
          'It punishes you for using technology',
          'It is a substitute for sleep',
        ],
        answerIndex: 1,
        explain: 'Changing the environment changes the default, which is far more reliable than willpower at peak arousal.',
      },
      {
        id: 'q2',
        question: 'What kind of boundary tends to stick?',
        options: [
          'Never using the internet again',
          'A specific, scheduled block on the exact device and time that is risky',
          'Deleting every app, including useful ones',
          'Promising to be stronger tomorrow',
        ],
        answerIndex: 1,
        explain: 'Specific, narrow boundaries survive real life; total bans usually do not.',
      },
    ],
  },
  {
    id: 'journaling-that-works',
    title: 'Journaling that actually helps',
    summary: 'A few minutes of honest recording beats pages of rumination.',
    minutes: 3,
    audience: 'adult',
    category: 'practice',
    xp: 60,
    sections: [
      {
        heading: 'Record, do not ruminate',
        body: [
          'Helpful journaling is concrete: what happened, what you felt, what you did next, and one thing to change. Rumination repeats the same loop without moving to a decision.',
          'A useful structure is: facts, feeling, trigger, next time. Four lines is enough. Fortify\'s quick check-in is built around exactly this idea.',
        ],
      },
      {
        heading: 'Write for the person you will be at 22:00',
        body: [
          'A note written in a calm moment is a gift to your future self in a hard moment. This is why Fortify shows your "why" note inside Urge Mode, not just on the home screen.',
          'Keep it short and specific: a reason, a consequence you care about, and one action. Long essays are rarely read at peak arousal.',
        ],
        callout: 'A journal is not a court record. It is a tool for changing the next decision.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'What separates helpful journaling from rumination?',
        options: [
          'Writing more pages',
          'Ending with one concrete decision for next time',
          'Re-reading the same paragraph',
          'Writing only when distressed',
        ],
        answerIndex: 1,
        explain: 'Recording plus a decision moves you forward; repeating the story without a decision keeps you stuck.',
      },
      {
        id: 'q2',
        question: 'Why is a short "why" note useful in an urge?',
        options: [
          'Because it is easy to read when arousal is high',
          'Because it replaces sleep',
          'Because it makes the urge stronger',
          'Because it is a legal document',
        ],
        answerIndex: 0,
        explain: 'Short, specific reasons are readable when attention is narrowed by an urge.',
      },
    ],
  },
  {
    id: 'when-to-get-help',
    title: 'When to get extra help',
    summary: 'Recovery is not a solo sport. Know the signs that it is time to bring in a professional.',
    minutes: 4,
    audience: 'adult',
    category: 'safety',
    xp: 70,
    sections: [
      {
        heading: 'Signs that support would help',
        body: [
          'Consider talking to a therapist or doctor if compulsive use is affecting work, study, relationships or sleep; if you have tried to stop many times and cannot; if you feel unable to control use despite serious consequences; or if you feel depressed or hopeless.',
          'You do not need to hit a crisis point to deserve help. Earlier support is usually simpler and shorter.',
        ],
      },
      {
        heading: 'What kind of help exists',
        body: [
          'Cognitive behavioural therapy (CBT) and mindfulness-based approaches have evidence for compulsive behaviours. Some people find group support useful; others prefer individual therapy. A primary-care doctor can also help with sleep, mood and anxiety, which are often part of the picture.',
          'Online communities can be encouraging, but they are not a substitute for professional care when functioning is affected.',
        ],
        callout: 'If you are in immediate danger or feel you might harm yourself, contact your local emergency number or a crisis line right away.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'Which of these is a good reason to seek professional help?',
        options: [
          'You only want to optimise your streak',
          'Use is affecting sleep, work or relationships',
          'You enjoy the app',
          'You have never tried before',
        ],
        answerIndex: 1,
        explain: 'Functional impact is a clear signal that extra support would help.',
      },
      {
        id: 'q2',
        question: 'What should you do if you feel you might harm yourself?',
        options: [
          'Wait and see if it passes',
          'Contact emergency services or a crisis line immediately',
          'Journal about it later',
          'Blame yourself',
        ],
        answerIndex: 1,
        explain: 'Immediate safety comes first. Emergency services and crisis lines exist for exactly this moment.',
      },
    ],
  },
  {
    id: 'sexual-health-without-shame',
    title: 'Sexual health without shame',
    summary: 'A calmer, more accurate way to think about desire, normality and recovery.',
    minutes: 4,
    audience: 'adult',
    category: 'science',
    xp: 70,
    sections: [
      {
        heading: 'Desire is normal; compulsion is the problem',
        body: [
          'Sexual desire is a normal part of being human. The difficulty is not desire itself but a pattern where behaviour continues despite costs, feels automatic, or crowds out other parts of life.',
          'Recovery is not about becoming someone without desire. It is about returning choice, attention and proportion.',
        ],
      },
      {
        heading: 'Comparison is a trap',
        body: [
          'People often compare their libido, their frequency or their recovery speed with numbers they read online. There is no normal number that applies to everyone. Age, stress, medication, sleep and relationships all move it.',
          'The most useful metric is your own: is the behaviour chosen, and does it fit the life you want?',
        ],
        callout: 'If something hurts, causes fear, or feels out of control, that is worth discussing with a qualified clinician - not worth hiding.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'What is the focus of recovery according to this lesson?',
        options: [
          'Eliminating all sexual desire',
          'Restoring choice and proportion',
          'Matching an online average',
          'Never thinking about sex',
        ],
        answerIndex: 1,
        explain: 'Desire is normal; compulsion is about loss of choice and proportion.',
      },
      {
        id: 'q2',
        question: 'Why is comparing yourself with online numbers unhelpful?',
        options: [
          'Because everyone lies online',
          'Because there is no single normal; many factors affect libido',
          'Because numbers are always wrong',
          'Because doctors forbid it',
        ],
        answerIndex: 1,
        explain: 'Your own pattern and values are a better reference than someone else\'s statistics.',
      },
    ],
  },
  {
    id: 'hard-night-plan',
    title: 'The three-minute plan for hard nights',
    summary: 'A pre-written script for the moment when thinking is hardest.',
    minutes: 3,
    audience: 'adult',
    category: 'practice',
    xp: 60,
    sections: [
      {
        heading: 'Decide once, in daylight',
        body: [
          'At peak arousal, complex decisions are unreliable. Write a three-step script now, when you are calm: leave the room, drink water, open Fortify and start a ten-minute timer. That is the whole plan.',
          'Keep it physical. Changing your body position or location interrupts the automatic sequence more reliably than arguing with a thought.',
        ],
      },
      {
        heading: 'Use the first ninety seconds',
        body: [
          'The first minute and a half is where most decisions are made. Stand up, put on shoes, step outside or take a cold shower. You are not trying to win the night; you are trying to reach the point where the wave starts falling.',
          'Fortify\'s Urge Mode puts the delay timer, breathing and your "why" note in one place so you do not have to think.',
        ],
        callout: 'The plan does not need to be clever. It needs to be already written and physically easy to start.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'Why should the plan be written in daylight?',
        options: [
          'Because night-time plans are always wrong',
          'Because complex decisions are unreliable at peak arousal',
          'Because writing at night is illegal',
          'Because the app requires it',
        ],
        answerIndex: 1,
        explain: 'Pre-committing when calm removes decision-making from the hardest moment.',
      },
      {
        id: 'q2',
        question: 'What is the point of a physical action like standing up or stepping outside?',
        options: [
          'It punishes the body',
          'It interrupts the automatic sequence and changes your state',
          'It replaces sleep',
          'It makes the urge permanent',
        ],
        answerIndex: 1,
        explain: 'State change is fast and reliable when thinking is not.',
      },
    ],
  },
  {
    id: 'rebuilding-trust',
    title: 'Rebuilding trust with someone close',
    summary: 'How to talk about a pattern without dumping shame on the person who loves you.',
    minutes: 4,
    audience: 'adult',
    category: 'mindset',
    xp: 70,
    sections: [
      {
        heading: 'Silence is rarely protective',
        body: [
          'Many people hide compulsive use to protect a partner from disappointment. The secrecy often becomes more damaging than the behaviour itself, because it blocks the honesty that relationships need.',
          'A useful approach is to share the pattern and the plan, not every detail. "I have been struggling with something online, I am working on it, and here is what I am changing" is enough to start.',
        ],
      },
      {
        heading: 'What to ask for',
        body: [
          'Be specific about the support you want. Some people want a weekly check-in; others want to be asked how they are on hard nights; others just want to be heard. Ambiguity makes the other person guess.',
          'Trust returns through repeated, boring consistency - not one big confession.',
        ],
        callout: 'If a relationship involves coercion, threats or violence, seek safety and professional help first.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'Why can secrecy be more damaging than the behaviour itself?',
        options: [
          'Because it is illegal',
          'Because it blocks honesty and support',
          'Because it always gets discovered',
          'Because partners never notice',
        ],
        answerIndex: 1,
        explain: 'Secrecy removes the relationship from the recovery process.',
      },
      {
        id: 'q2',
        question: 'What makes a request for support more useful?',
        options: [
          'Being vague so the other person can guess',
          'Being specific about what kind of help you want',
          'Demanding constant surveillance',
          'Saying nothing',
        ],
        answerIndex: 1,
        explain: 'Specific requests are easier to support and less likely to overwhelm the other person.',
      },
    ],
  },
];

/** Suitable for both modes: written without explicit detail. */
export const extraSharedModules: EducationModule[] = [
  {
    id: 'urge-wave-basics',
    title: 'Ride the wave: urge surfing basics',
    summary: 'A simple skill for getting through an urge without fighting it.',
    minutes: 3,
    audience: 'both',
    category: 'practice',
    xp: 60,
    sections: [
      {
        heading: 'An urge is a wave',
        body: [
          'An urge is a rush of sensation and thoughts. Like a wave, it rises, peaks and then falls. It feels permanent while you are in it, but it almost always changes within minutes.',
          'The trick is not to argue with the urge. Notice it: "tight chest, restless hands, a thought looping." Naming it makes it a little smaller.',
        ],
      },
      {
        heading: 'Delay, then move',
        body: [
          'Set a ten-minute timer. Do something mildly engaging and unrelated: get water, walk around the block, tidy a drawer, message a friend. By the time the timer ends, the peak has usually passed.',
          'Fortify\'s Urge Mode has the timer, breathing circle and your "why" note together so you do not have to decide what to do.',
        ],
        callout: 'You do not have to beat the urge forever. You only have to get through the next few minutes.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'What does "urge surfing" mean?',
        options: [
          'Fighting the urge until it disappears forever',
          'Observing the urge until it naturally passes',
          'Ignoring your feelings completely',
          'Taking a cold shower every time',
        ],
        answerIndex: 1,
        explain: 'Surfing means noticing the wave and riding it out rather than wrestling with it.',
      },
      {
        id: 'q2',
        question: 'Why does a ten-minute delay help?',
        options: [
          'Because urges usually peak and fade within minutes',
          'Because ten minutes removes all desire',
          'Because timers are magic',
          'Because it makes the urge stronger',
        ],
        answerIndex: 0,
        explain: 'Most urges do not last forever. Delaying gets you past the peak.',
      },
    ],
  },
  {
    id: 'sleep-mood-basics',
    title: 'Sleep and mood: the daily reset',
    summary: 'Why a short night makes every decision harder, and what actually helps.',
    minutes: 3,
    audience: 'both',
    category: 'science',
    xp: 60,
    sections: [
      {
        heading: 'Tired brains have weaker brakes',
        body: [
          'After a short night, the part of the brain that helps you pause and plan is less effective, while reward cues become more inviting. This is why the same evening feels manageable after good sleep and impossible after a bad night.',
          'It is not a character problem. It is biology, and it means protecting sleep is one of the highest-value things you can do.',
        ],
      },
      {
        heading: 'Three levers',
        body: [
          'Keep a roughly fixed wake-up time, get daylight early in the day, and move your body for twenty minutes. These are small, boring and reliable.',
          'Put the phone or charger out of the bedroom: it protects sleep and removes a late-night trigger at the same time.',
        ],
        callout: 'A boring evening before a hard day is maintenance, not punishment.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'What happens after a short night of sleep?',
        options: [
          'Impulse control improves',
          'Impulse control weakens and rewards feel more pulling',
          'Nothing changes',
          'You need less sleep afterward',
        ],
        answerIndex: 1,
        explain: 'Sleep loss reduces inhibitory control and increases reward reactivity.',
      },
      {
        id: 'q2',
        question: 'Which habit is most useful?',
        options: [
          'A fixed wake-up time and some movement during the day',
          'Sleeping whenever you feel like it',
          'Using your phone in bed',
          'Waiting for motivation',
        ],
        answerIndex: 0,
        explain: 'Regular rhythms and movement support both mood and self-control.',
      },
    ],
  },
  {
    id: 'secrecy-and-safety',
    title: 'Why secrecy keeps it going',
    summary: 'How one honest conversation can do more than weeks of silent struggle.',
    minutes: 3,
    audience: 'both',
    category: 'safety',
    xp: 60,
    sections: [
      {
        heading: 'Secrecy is exhausting',
        body: [
          'Keeping a behaviour secret takes energy and makes it feel bigger. It also removes the ordinary help you would get from a friend, a parent or a counsellor.',
          'You do not have to share everything. You can share just enough: "I am having a hard time with something online and I want help not being alone with it."',
        ],
      },
      {
        heading: 'Choose someone safe',
        body: [
          'Pick a person who is calm and trustworthy. Say what kind of help you want: listening, a check-in, or help changing your setup.',
          'If the person you first think of is not safe, that is not the end. A school counsellor, doctor, helpline or trusted relative can be a better choice.',
        ],
        callout: 'If anyone asks you to do something that feels wrong, or threatens you, tell another adult immediately.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'What is one benefit of telling someone you trust?',
        options: [
          'It makes the behaviour grow',
          'It ends the secrecy and makes support possible',
          'It solves everything instantly',
          'It is required by law',
        ],
        answerIndex: 1,
        explain: 'Honesty gives other people a chance to help, and it reduces the weight of secrecy.',
      },
      {
        id: 'q2',
        question: 'What should you do if a chosen person is not safe?',
        options: [
          'Keep trying with them',
          'Choose another trusted adult or a professional',
          'Tell nobody ever',
          'Blame yourself',
        ],
        answerIndex: 1,
        explain: 'You are allowed to choose the person who can actually support you.',
      },
    ],
  },
];

export const extraTeenModules: EducationModule[] = [
  {
    id: 'teen-screens-and-friends',
    title: 'Screens, friends and fitting in',
    summary: 'What to do when everyone else seems to be online and you feel left out.',
    minutes: 3,
    audience: 'teen',
    category: 'teen',
    xp: 60,
    sections: [
      {
        heading: 'Everyone looks happy online',
        body: [
          'Feeds show the best moments of other people\'s lives, not the boring or difficult ones. Comparing your ordinary Tuesday with everyone\'s highlight reel is a losing game.',
          'Feeling left out is real and painful, but it is not evidence that you are unlikeable. It is usually a sign that you need more real contact, not more scrolling.',
        ],
      },
      {
        heading: 'Small real contact beats lots of online contact',
        body: [
          'A short message to one friend, a walk with someone, or sitting with people at lunch does more for mood than an hour of feeds. Contact does not have to be dramatic to count.',
          'If a group chat is making you feel worse, it is okay to mute it for a while. That is a boundary, not a punishment.',
        ],
        callout: 'If being left out is constant and you feel very low, tell a trusted adult. You deserve support.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'Why do feeds make other people\'s lives look better?',
        options: [
          'Because everyone is actually happier',
          'Because they show highlights, not ordinary days',
          'Because you are imagining it',
          'Because the app is lying about everything',
        ],
        answerIndex: 1,
        explain: 'Comparison with highlight reels is misleading and reliably makes mood worse.',
      },
      {
        id: 'q2',
        question: 'What helps more when you feel left out?',
        options: [
          'Scrolling longer',
          'One small piece of real contact with someone',
          'Waiting for an invitation',
          'Hiding your feelings',
        ],
        answerIndex: 1,
        explain: 'Small, real contact is the fastest reliable mood repair.',
      },
    ],
  },
  {
    id: 'teen-asking-for-help',
    title: 'How to ask for help without feeling weird',
    summary: 'A few sentences you can actually say, and who to say them to.',
    minutes: 3,
    audience: 'teen',
    category: 'safety',
    xp: 60,
    sections: [
      {
        heading: 'You do not need the perfect words',
        body: [
          'Most adults would rather you said something imperfectly than said nothing. You can start with: "Can I talk to you about something? It is a bit embarrassing." That is enough to open the door.',
          'You can choose how much to share. You are allowed to say "I do not want to go into details yet."',
        ],
      },
      {
        heading: 'Who to pick',
        body: [
          'A parent, a teacher you like, a school counsellor, a coach, a doctor or an older friend can all be good choices. If the first person does not respond well, try someone else - that is not your failure.',
          'If you feel unsafe or might hurt yourself, tell an adult immediately or contact a helpline or emergency number in your country.',
        ],
        callout: 'Asking for help is a skill, not a weakness. Nobody is born good at it.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'What is a good way to start a hard conversation?',
        options: [
          'Pretending nothing is wrong',
          '"Can I talk to you about something? It is a bit embarrassing."',
          'Sending an angry message',
          'Waiting for someone to guess',
        ],
        answerIndex: 1,
        explain: 'A simple opening is enough; you can decide how much to share later.',
      },
      {
        id: 'q2',
        question: 'What if the first person you tell is not helpful?',
        options: [
          'Give up on telling anyone',
          'Try a different trusted adult or a counsellor',
          'Blame yourself',
          'Keep it secret forever',
        ],
        answerIndex: 1,
        explain: 'Different people have different capacity to help. You can choose again.',
      },
    ],
  },
  {
    id: 'teen-first-ten-minutes',
    title: 'The first ten minutes when you are alone',
    summary: 'A tiny plan for the moment a quiet room turns risky.',
    minutes: 3,
    audience: 'teen',
    category: 'practice',
    xp: 60,
    sections: [
      {
        heading: 'The first minutes decide the rest',
        body: [
          'Being alone is not wrong. The risk is the automatic sequence that can start when you are bored, tired or upset: phone, app, repeat. The first ten minutes are where you can still change the direction.',
          'Have a "first move" ready before you get there: shoes on and out the door, water, a message to a friend, or Fortify\'s urge timer. One action is enough.',
        ],
      },
      {
        heading: 'Make the room boring on purpose',
        body: [
          'Charge your phone in another room, leave the laptop in a shared space, and keep one easy alternative where the phone used to be: a book, a sketchpad, a puzzle, headphones for music.',
          'You are not trying to never be alone. You are making the old automatic route harder to start.',
        ],
        callout: 'A plan you can actually follow beats a promise you will definitely break.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'Why focus on the first ten minutes?',
        options: [
          'Because they are the only minutes that matter',
          'Because the automatic sequence can be interrupted before it builds',
          'Because time stops afterward',
          'Because it is a rule in the app',
        ],
        answerIndex: 1,
        explain: 'Early interruption is much easier than fighting a fully built habit.',
      },
      {
        id: 'q2',
        question: 'What is a useful "first move"?',
        options: [
          'Waiting to feel motivated',
          'A pre-decided physical action like stepping outside or starting a timer',
          'Thinking about it for an hour',
          'Opening the risky app to check',
        ],
        answerIndex: 1,
        explain: 'A physical, pre-decided action works even when motivation is absent.',
      },
    ],
  },
];
