import type { EducationModule } from './types';
import { extraAdultModules, extraSharedModules, extraTeenModules } from './education.extra';

const adultModules: EducationModule[] = [
  {
    id: 'brain-learning-to-crave',
    title: 'How your brain learns to crave',
    summary: 'Dopamine, habit loops, and why the signal gets stronger before it gets weaker.',
    minutes: 3,
    audience: 'adult',
    xp: 60,
    sections: [
      {
        heading: 'Dopamine is a wanting signal, not a pleasure meter',
        body: [
          'Dopamine is often described as the "pleasure chemical", but the research picture is more precise. Kent Berridge\'s work separates "wanting" from "liking": dopamine rises when something is predicted to be rewarding, and it falls when the reward does not arrive as expected. That gap between prediction and outcome is called a reward prediction error, and it is the part that drives repetition.',
          'The practical consequence is that a strong craving tells you your brain predicts a reward. It does not tell you how good that reward will actually feel. Long-term compulsive use often shrinks the gap between the craving and the payoff, which is why the pull keeps arriving while the satisfaction keeps fading.',
        ],
      },
      {
        heading: 'Every loop has a cue, a routine, and a reward',
        body: [
          'Charles Duhigg\'s popular summary of the habit loop (and earlier work by BJ Fogg and others) describes behaviour as: a cue triggers a routine, and the routine ends in a reward that teaches your brain to repeat the link.',
          'In practice, the cue is often something mundane: boredom, a particular time of night, loneliness, a phone app, a certain room. The routine is the behaviour you have practised. The reward might be short-lived relief, distraction, novelty, or the feeling of being wanted.',
          'Once the loop is established, the cue alone can start pulling. That is why changing only the behaviour is hard, and why changing the cue and the environment often matters more than willpower in the moment.',
        ],
      },
      {
        heading: 'Why novelty is the strongest teacher',
        body: [
          'Novel content produces a stronger dopamine response than familiar content, and novel or unpredictable rewards are the ones your brain works hardest to learn. That is the same principle behind slot machines and endless feeds.',
          'This is why the pull often escalates: each new category is more stimulating than the last, and the anticipation of the next new thing keeps the loop alive. It also explains why boredom can be such a strong trigger - when nothing in the environment is novel, one very stimulating option stands out.',
        ],
        callout:
          'You are not broken. You are a learning system that got trained on an unusually strong reward schedule. The good news: habits can be retrained.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'According to Berridge\'s research, what does a strong dopamine spike indicate?',
        options: [
          'How much you will enjoy the behaviour',
          'That your brain is predicting the behaviour will be rewarding',
          'That you have a dopamine deficiency',
          'That you are addicted',
        ],
        answerIndex: 1,
        explain:
          'Dopamine codes "wanting" and prediction, not the pleasure itself. A strong pull is a prediction, not a guarantee of enjoyment.',
      },
      {
        id: 'q2',
        question: 'In the habit loop, what usually has the greatest effect when a loop feels impossible to break?',
        options: [
          'Increasing willpower at the moment of the urge',
          'Changing the cue and the environment the routine runs in',
          'Promising yourself a reward later',
          'Memorising why the behaviour is bad',
        ],
        answerIndex: 1,
        explain:
          'Cues and environments are what trigger routines. Redesigning them removes the trigger before motivation is even needed.',
      },
    ],
  },
  {
    id: 'what-porn-changes',
    title: 'What compulsive use does to a brain',
    summary: 'Desensitisation, escalation, and the difference between "it does not work the way it used to" and addiction.',
    minutes: 3,
    audience: 'adult',
    xp: 60,
    sections: [
      {
        heading: 'Escalation and desensitisation',
        body: [
          'Two effects show up repeatedly in self-reports and in what clinicians see: you need more novelty or more stimulation for the same effect (escalation), and ordinary sexual content can start to feel less exciting (desensitisation).',
          'Neither is a moral failing and neither is instant. They tend to develop gradually, over months or years of intense, repeated use, which is why they can go unnoticed until relationships, sleep, or focus start to shift.',
        ],
      },
      {
        heading: 'What the brain-imaging literature actually says',
        body: [
          'Brain-imaging studies (for example, work by Simões and colleagues in Portugal, and earlier studies by Zillmer and colleagues) found some male heavy users of explicit internet material showed blunted reward-system responses and differences in grey-matter volume compared with controls. These findings are correlational and the samples were small; they do not prove a single pathway causes harm.',
          'What they do support is the idea that heavy, novelty-seeking use can change how the reward system responds. Nora Volkow\'s work on dopamine and reward circuits, and wider addiction research, describe compulsive behaviours as the brain adapting to repeated, high-intensity reward signals.',
        ],
        callout:
          'Be careful with brain-scan claims. Most studies show correlation, not causation. Fortify teaches mechanisms that are well established - dopamine, habit loops, learning - rather than dramatic promises.',
      },
      {
        heading: 'Two models that are worth knowing',
        body: [
          'Matthew Stein and colleagues proposed an "incentive-sensitisation" model for problem pornography viewing, where the wanting of the reward can increase even as the liking decreases. Later work by Stein and others added the "PIRS" model (Pathological Internet Pornography Use / Recreational Pornography Use Sensitivity), which treats internet pornography as a specific delivery mechanism capable of reinforcing problematic use in people with certain vulnerabilities.',
          'Neither model is a diagnosis tool. They are useful because they explain the pattern many people describe: the craving grows while satisfaction shrinks, and easy access to infinite novelty changes what "normal" feels like.',
        ],
      },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'What is "desensitisation" in this context?',
        options: [
          'Feeling emotionally numb all day',
          'Needing more novelty for the same effect, and ordinary content feeling less exciting',
          'Losing the ability to feel any emotion',
          'A medical diagnosis',
        ],
        answerIndex: 1,
        explain:
          'Desensitisation refers to the shift where usual material stops landing the way it used to, and more stimulation is needed.',
      },
      {
        id: 'q2',
        question: 'What is a key limitation of most brain-imaging studies of problematic pornography use?',
        options: [
          'They were all done on teenagers',
          'They are correlational and often use small samples',
          'They measured dopamine levels only',
          'They were funded by adult industries',
        ],
        answerIndex: 1,
        explain:
          'Small, correlational studies cannot show causation, which is why the app avoids dramatic "your brain is ruined" claims.',
      },
    ],
  },
  {
    id: 'reboot-timeline',
    title: 'The 90-day timeline, honestly explained',
    summary: 'What the community "reboot" actually claims, what the evidence supports, and what to expect if you try it.',
    minutes: 3,
    audience: 'adult',
    xp: 60,
    sections: [
      {
        heading: 'Where the 90-day idea comes from',
        body: [
          'The "90-day reboot" is a widely repeated idea in online communities. It comes from the observation that many people report a noticeable shift in libido, motivation, and confidence somewhere between one and three months after stopping compulsive use.',
          'It is important to be clear: this is a community-reported pattern, not a clinically established timeline. There is no medical test at day 30 that says "rebooted".',
        ],
      },
      {
        heading: 'The phases people commonly report',
        body: [
          'Early days (roughly 1-14): the first few days are often the hardest, with the strongest urges and the most attention on the behaviour. Many people also report poor sleep and low mood during this window.',
          'Middle (roughly 15-45): attention and energy usually start returning, and the urge becomes less frequent. Some people describe feeling "flat" - less drive, less emotion - which often resolves as sleep and activity improve.',
          'Later (roughly 45-90): many people report the pull fading noticeably, better sleep, and a calmer baseline. Some describe a "supercompensation" period of unusually high energy or confidence.',
          'None of this is guaranteed, and timelines vary a lot. Stress, sleep, exercise, isolation and mental health all move the curve.',
        ],
        callout:
          'Use the timeline as a map, not a deadline. A slow day 20 is not a failed reboot - it is just day 20.',
      },
      {
        heading: 'What actually moves the needle',
        body: [
          'Across behaviour-change research, the strongest predictors are boring and reliable: reducing access, protecting sleep, regular movement, structured activity, and social contact. Motivation is a poor predictor on its own; environment is a strong one.',
        ],
      },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'What is the evidence status of the 90-day reboot timeline?',
        options: [
          'It is proven by clinical trials',
          'It is a community-reported pattern, not a clinically established timeline',
          'It only applies to teenagers',
          'It was invented by supplement companies',
        ],
        answerIndex: 1,
        explain:
          'Many people report a shift around 6-12 weeks, but it is anecdotal. Treat it as a rough map and judge progress by your own data.',
      },
      {
        id: 'q2',
        question: 'Which factor is generally a stronger predictor of change than motivation?',
        options: [
          'Environment design',
          'The number of goals you write',
          'How motivated you feel on day one',
          'Reading motivational quotes',
        ],
        answerIndex: 0,
        explain:
          'Cues, access and routine do most of the work. Changing the environment beats relying on motivation, which fluctuates.',
      },
    ],
  },
  {
    id: 'urge-surfing',
    title: 'Urge surfing and the art of delaying',
    summary: 'Ride the wave instead of fighting it - a practical, evidence-informed skill.',
    minutes: 3,
    audience: 'adult',
    xp: 60,
    sections: [
      {
        heading: 'What urge surfing actually is',
        body: [
          'Urge surfing comes from mindfulness-based relapse prevention work, notably James Brown\'s work adapting mindfulness to addiction. The core idea: an urge is a temporary wave of sensation and thought. Instead of arguing with it or obeying it, you observe it, and ride it until it passes.',
          'The wave has a shape. It typically rises, peaks, and fades - often within minutes rather than hours. Most people describe the hardest point arriving just before the peak, and the relief arriving immediately after.',
        ],
      },
      {
        heading: 'The ten-minute delay',
        body: [
          'The delay tactic works because it exploits the wave shape: if you can hold on for ten minutes, most urges have already begun to fade.',
          'In practice: set a timer, do something mildly engaging and unrelated, and let the urge crest without acting. Track the outcome in Fortify - the app records "urges survived", which is the number that actually predicts change.',
        ],
      },
      {
        heading: 'Three things that make it easier',
        body: [
          'Notice without judging: labelling the sensation ("tight chest, restless hands, thought looping") reduces the emotional charge.',
          'Change your state: get up, move, get water, step outside. A changed body is a changed mind.',
          'Have a plan for the first three minutes: decide in advance what you do at 21:00 on a hard night, so the decision is not made at peak arousal.',
        ],
        callout:
          'You do not need to win every fight. You need to keep making the small decisions, most days.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'Where does the idea of "urge surfing" come from?',
        options: [
          'Sports psychology',
          'Mindfulness-based relapse prevention work (James Brown)',
          'A specific training programme for athletes',
          'Freudian psychoanalysis',
        ],
        answerIndex: 1,
        explain:
          'Brown adapted mindfulness practice to treat addiction urges by observing them rather than fighting them.',
      },
      {
        id: 'q2',
        question: 'Why does the ten-minute delay tactic often work?',
        options: [
          'Because ten minutes of distraction removes all dopamine',
          'Because urges tend to peak and fade within a relatively short window',
          'Because it builds willpower muscle permanently',
          'Because it replaces the urge with a stronger one',
        ],
        answerIndex: 1,
        explain:
          'Riding out the crest of the wave is enough for most urges to lose their force.',
      },
    ],
  },
  {
    id: 'mapping-triggers',
    title: 'Mapping your triggers',
    summary: 'Find the pattern behind your high-risk moments, then redesign those moments.',
    minutes: 3,
    audience: 'adult',
    xp: 60,
    sections: [
      {
        heading: 'Triggers are usually a combination',
        body: [
          'A trigger is rarely one thing. It is usually an internal state (stress, boredom, loneliness, low mood, sleep deprivation) plus an external cue (time of day, a device, a place, being alone) plus a routine that has been rehearsed.',
          'This is why "just use willpower" fails so often: willpower is weakest exactly when the internal state is worst.',
        ],
      },
      {
        heading: 'The four questions',
        body: [
          'When you notice a high-risk moment, ask: What was the internal state? What was the external cue? What did I do automatically? What would a different version of me have done first?',
          'Fortify asks you to tag the first two at the moment you log a reset. Over a few weeks the pattern becomes visible - which usually shows up as "late night" or "loneliness" more than anything else.',
        ],
      },
      {
        heading: 'Redesign, do not just resist',
        body: [
          'For each recurring trigger, pick one concrete environmental change: move the laptop out of the bedroom, install a blocker for the hours you are weakest, keep your phone charging in another room, schedule exercise after dinner, put a book where the phone used to be.',
          'Environment changes are not surrender. They are how competent people protect decisions from bad timing.',
        ],
        callout:
          'Aim for one change per trigger. Small, specific, and already done before you need it.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'A trigger is usually:',
        options: [
          'One external event',
          'An internal state plus an external cue plus a rehearsed routine',
          'A lack of willpower',
          'Random chance',
        ],
        answerIndex: 1,
        explain:
          'Because the combination is what predicts the behaviour, the combination is what you need to redesign.',
      },
      {
        id: 'q2',
        question: 'What is the most effective first step with a recurring trigger?',
        options: [
          'Resolve to try harder next time',
          'Make one specific environmental change before the risky moment',
          'Wait until motivation returns',
          'Avoid thinking about it',
        ],
        answerIndex: 1,
        explain:
          'Pre-committed, concrete changes work with your brain instead of against it.',
      },
    ],
  },
  {
    id: 'dopamine-hygiene',
    title: 'Sleep, movement and dopamine hygiene',
    summary: 'The boring fundamentals that make every other technique easier.',
    minutes: 3,
    audience: 'adult',
    xp: 60,
    sections: [
      {
        heading: 'Sleep is a control system',
        body: [
          'Sleep deprivation reliably reduces prefrontal cortex function - the region involved in inhibition, planning and weighing consequences - while increasing reactivity to reward cues. Laboratory sleep-deprivation studies (for example, work by Dinges and colleagues, and sleep researchers such as Drummond) show measurable changes in response inhibition and cue reactivity after a night or two of short sleep.',
          'In plain terms: when you are tired, your brakes are weaker and your accelerator is more sensitive. "I was up late" is often the whole causal chain.',
        ],
      },
      {
        heading: 'Movement and daylight',
        body: [
          'Regular aerobic exercise reliably improves mood and is associated with better long-term self-regulation, and it raises baseline dopamine signalling rather than draining it.',
          'Morning daylight exposure helps anchor your circadian rhythm, which supports sleep quality the following night. Ten minutes outside in the morning is a surprisingly high-return habit.',
        ],
      },
      {
        heading: 'Reduce the competition for dopamine',
        body: [
          'Every high-dopamine activity is not harmful in itself - but if your attention is saturated with constant novelty, ordinary tasks feel unbearably boring, and boredom becomes dangerous.',
          'The practical version of "dopamine hygiene" is a diet of inputs: fewer endless feeds, fewer novelty loops, more activities with a natural ending point - a walk, a workout, a book, a conversation, a game with a final whistle.',
        ],
        callout:
          'Aim for a boring evening before a hard day. That is not indulgence - that is maintenance.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'What does sleep deprivation do to impulse control, according to research?',
        options: [
          'It improves it, because the body compensates',
          'It weakens prefrontal control and increases reward-cue reactivity',
          'It has no measurable effect',
          'It only affects physical performance',
        ],
        answerIndex: 1,
        explain:
          'Sleep loss measurably reduces inhibitory control and increases sensitivity to reward cues - which is why night-time decisions are riskier.',
      },
      {
        id: 'q2',
        question: 'Why does reducing endless-scroll content count as "dopamine hygiene"?',
        options: [
          'It raises baseline dopamine',
          'It frees attention and reduces the contrast that makes other activities feel boring',
          'It is a replacement for exercise',
          'It blocks all dopamine release',
        ],
        answerIndex: 1,
        explain:
          'Constant novelty resets what feels normal. Lowering that contrast makes ordinary, finite activities feel satisfying again.',
      },
    ],
  },
  {
    id: 'relapse-as-data',
    title: 'Relapse is data, not failure',
    summary: 'How to review a reset without shame and build a plan from what you learn.',
    minutes: 3,
    audience: 'adult',
    xp: 60,
    sections: [
      {
        heading: 'Why shame backfires',
        body: [
          'Shame triggers a defensive response: hiding, avoidance, "I will never be able to do this", and often a bigger relapse soon after. Self-compassion research (notably Kristin Neff\'s work) links self-compassion to more persistence after failure, while self-criticism predicts giving up.',
          'Practically: a reset you can analyse is worth more than a reset you hide.',
        ],
      },
      {
        heading: 'A five-step review',
        body: [
          'One: What happened, in plain facts? Two: What was the internal state? Three: What cues were in the environment? Four: What did I do first, and what could I have done instead? Five: What is one change I will make before the next time?',
          'Fortify asks for the trigger tags and an optional note, then shows you a reflection screen. Two minutes of honest review is worth more than a day of self-criticism.',
        ],
      },
      {
        heading: 'Then restart immediately',
        body: [
          'Most people who recover long-term do not do it with a perfect record. They do it by restarting quickly and consistently. A restart is not a fresh start with more pressure - it is the next small decision, made deliberately.',
        ],
        callout:
          'You are still in the fight. That sentence is meant literally: you are still here, still choosing.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'According to self-compassion research, what tends to predict persistence after a failure?',
        options: [
          'Harsh self-criticism',
          'Self-compassion',
          'Longer streaks before the failure',
          'Hiding the failure from others',
        ],
        answerIndex: 1,
        explain:
          'Self-compassion supports persistence, while self-criticism is linked to giving up and avoidance.',
      },
      {
        id: 'q2',
        question: 'What is the most useful outcome of logging a relapse?',
        options: [
          'A penalty',
          'Identifying the pattern so you can change the setup next time',
          'Resetting your streak to zero permanently',
          'Proving you failed',
        ],
        answerIndex: 1,
        explain:
          'The value of logging is the pattern it reveals - the input you can act on next time.',
      },
    ],
  },
  {
    id: 'rebuilding-attention',
    title: 'Rebuilding attention and connection',
    summary: 'Getting your focus, your relationships and your sense of self back.',
    minutes: 3,
    audience: 'adult',
    xp: 60,
    sections: [
      {
        heading: 'Attention comes back in waves',
        body: [
          'People often report a flat or foggy period in the first weeks: no strong desire, but also little interest. This is often described as "flatline", and it can be uncomfortable precisely because it feels like nothing is happening.',
          'The attention is not gone. It is being reallocated. As the behaviour loop weakens, time and focus return to things that take a little effort: training, reading, conversation, projects.',
        ],
      },
      {
        heading: 'Rebuild tolerance for ordinary things',
        body: [
          'When something is engineered to be maximally stimulating, ordinary activities feel flat by comparison - an effect researchers call "hedonic adaptation" in the general reward literature.',
          'The counter-move is repetition: do the mildly boring thing daily for two weeks. Boredom tolerance is a trainable capacity, and it starts returning quickly once you stop seeking maximum stimulation every evening.',
        ],
      },
      {
        heading: 'Connection as a practice',
        body: [
          'Loneliness is one of the strongest and most reliably reported triggers, and it is also one of the most actionable. Small, repeated contact beats big occasional contact: a daily message, a regular walk with someone, a fixed weekly call.',
          'If you are in a relationship, partners usually report that honesty plus a concrete plan helps far more than silence and promises.',
        ],
      },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'Why can the early weeks feel "flat"?',
        options: [
          'Because your brain has been damaged',
          'Because attention and motivation are being reallocated after the habit loop weakens',
          'Because you need a supplement',
          'Because it always means you will relapse',
        ],
        answerIndex: 1,
        explain:
          'The flat feeling is usually a redistribution of attention, not damage. It passes, and it is common.',
      },
      {
        id: 'q2',
        question: 'What is a practical way to rebuild tolerance for ordinary activities?',
        options: [
          'Waiting until you feel motivated',
          'Repeating a mildly boring activity daily for a couple of weeks',
          'Adding more stimulating entertainment',
          'Avoiding all hobbies',
        ],
        answerIndex: 1,
        explain:
          'Boredom tolerance is capacity-based. Small daily repetition rebuilds it faster than waiting for motivation.',
      },
    ],
  },
  {
    id: 'accountability-without-shaming',
    title: 'Accountability without shame',
    summary: 'Using another person, a journal and a plan - without handing over your dignity.',
    minutes: 3,
    audience: 'adult',
    xp: 60,
    sections: [
      {
        heading: 'What a good accountability partner is for',
        body: [
          'The useful part of accountability is not surveillance. It is that someone else holds a version of the truth, so you cannot quietly rewrite it. Evidence on self-monitoring shows that recording behaviour changes it.',
          'Good partners are calm, non-judgemental, and interested in your plan - not interested in catching you out.',
        ],
      },
      {
        heading: 'What to share and what to keep',
        body: [
          'Share the streak count and the reset count. Keep journal text private unless you deliberately choose otherwise. Fortify\'s progress code is designed exactly this way: it contains only numbers and dates, encrypted or at least signed, and nothing about your writing.',
          'You can revoke a code at any time by generating a new one - codes carry an expiry.',
        ],
      },
      {
        heading: 'If you are supporting someone else',
        body: [
          'Ask what kind of support they want before offering any. "Do you want me to ask how it went, or just listen?" is a better opening than "did you relapse?".',
          'If someone tells you they slipped, the useful response is steady: acknowledge, ask what they learned, and ask what they want to do next.',
        ],
        callout:
          'Support that includes shame stops support. Support that includes honesty keeps it going.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'What does a Fortify progress code contain?',
        options: [
          'Your journal entries',
          'Only streak and reset counts, with an expiry date',
          'Your full browsing history',
          'Your photos',
        ],
        answerIndex: 1,
        explain:
          'The code carries only progress numbers and a timestamp, so you stay in control of what leaves the app.',
      },
      {
        id: 'q2',
        question: 'What makes accountability work best?',
        options: [
          'Surveillance and checking',
          'Someone calm and non-judgemental who holds you to your plan',
          'Avoiding talking about it',
          'Public sharing of numbers',
        ],
        answerIndex: 1,
        explain:
          'Accountability works when it is steady and respectful. Surveillance creates hiding, not honesty.',
      },
    ],
  },
  ...extraAdultModules,
];

const teenModules: EducationModule[] = [
  {
    id: 'teen-feelings-and-brain',
    title: 'Your brain, your feelings, and strong stuff online',
    summary: 'What is going on in your body and brain, in plain language.',
    minutes: 3,
    audience: 'teen',
    xp: 60,
    sections: [
      {
        heading: 'Your brain is still being built',
        body: [
          'Teen brains are still under construction, especially the part that handles planning, prioritising and stopping when you have had a lot of fun. That part - the prefrontal cortex - keeps developing into your mid-twenties.',
          'So intense, fast, stimulating content can feel especially gripping right now. That is biology, not a character flaw.',
        ],
      },
      {
        heading: 'Why it feels so good, and so easy to get stuck on',
        body: [
          'Your brain releases dopamine when something exciting or unpredictable happens, and that chemical makes you want to look again. Novelty is the strongest signal there is, and endless feeds are built to deliver it.',
          'This is the same reason a slot machine is hard to put down. It is not that you are weak. It is that the content is engineered to win your attention.',
        ],
      },
      {
        heading: 'What helps',
        body: [
          'Sleep, movement, daylight and staying connected to people all make the decisions you want to make easier. So does changing the setup: keeping your phone out of the bedroom, charging it in the kitchen, and having something ready to do in the first ten minutes of being alone and bored.',
        ],
        callout:
          'If anything about this feels heavy or hard to manage on your own, talking to a parent, teacher, school counsellor or doctor is a genuinely good idea - not a punishment.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'Why can intense content feel especially gripping in your teens?',
        options: [
          'Because your brain is still developing, especially the part that manages impulses',
          'Because you are not smart enough to resist',
          'Because teenagers are naturally lazy',
          'Because of bad parenting',
        ],
        answerIndex: 0,
        explain:
          'Your prefrontal cortex is still under construction, so stopping and prioritising are still being wired up.',
      },
      {
        id: 'q2',
        question: 'What is one of the most effective changes you can make?',
        options: [
          'Change your setup, like keeping your phone out of the bedroom',
          'Rely on willpower every night',
          'Never be alone',
          'Delete every app forever',
        ],
        answerIndex: 0,
        explain:
          'Environment changes are much easier to keep than decisions made in the moment.',
      },
    ],
  },
  {
    id: 'teen-plan',
    title: 'Making a plan you can actually keep',
    summary: 'A simple, realistic plan - and why telling someone you trust helps.',
    minutes: 3,
    audience: 'teen',
    xp: 60,
    sections: [
      {
        heading: 'Small beats ambitious',
        body: [
          'Plans that say "never again" fail on the first hard night. Plans that say "I will do X tonight, and then I will decide about tomorrow" tend to hold up, because they only require one decision at a time.',
          'Write down two or three specific things: when your risky time is, what you will do instead, and where your phone will be.',
        ],
      },
      {
        heading: 'Tell one person you trust',
        body: [
          'Doing this alone makes it heavier. One trusted adult, a school counsellor, a coach, a friend or a doctor can be told just what you want them to know.',
          'You can say: "I want to talk about something online is affecting me, and I need help not being alone with it." You do not have to explain everything at once, and you do not owe anyone your phone.',
        ],
      },
      {
        heading: 'If you slip',
        body: [
          'Slipping is a bump, not the end. Write down what happened, look for the pattern - was it late, was it alone, was the phone in the bedroom - and change one thing before the next time.',
          'Fortify records resets without any punishment, because a plan you can keep is more useful than a rule you break.',
        ],
        callout:
          'If you feel distressed, talk to a trusted adult or a mental-health professional. You deserve support, not a scolding.',
      },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'What kind of plan tends to hold up better?',
        options: [
          'A strict never-again rule',
          'One small decision for tonight, with the rest left open',
          'A plan that depends on motivation',
          'No plan at all',
        ],
        answerIndex: 1,
        explain:
          'Small, specific plans need one decision instead of a permanent promise.',
      },
      {
        id: 'q2',
        question: 'What should you do if you slip?',
        options: [
          'Give up completely',
          'Note the pattern and change one thing for next time',
          'Hide it forever',
          'Blame someone else',
        ],
        answerIndex: 1,
        explain:
          'Treating a slip as information keeps the plan alive and is exactly how long-term change works.',
      },
    ],
  },
  {
    id: 'teen-energy',
    title: 'Sleep, movement and mood',
    summary: 'The three levers that make everything else easier.',
    minutes: 3,
    audience: 'teen',
    xp: 60,
    sections: [
      {
        heading: 'Sleep changes your brakes',
        body: [
          'After a short night, the part of your brain that says "maybe not right now" is less effective, and the part that reacts to rewards and stimulation is more reactive.',
          'So a rough night can turn a normal evening into a hard one. That is not a moral judgement - it is how tired brains work.',
        ],
      },
      {
        heading: 'Moving your body changes your baseline',
        body: [
          'Regular activity improves mood and helps your brain regulate itself. You do not need a gym or a sport: a walk, cycling, skating, dancing or climbing stairs all count.',
          'Even twenty minutes most days is more than nothing, and it happens to make the rest of the day easier.',
        ],
      },
      {
        heading: 'Small things you can try this week',
        body: [
          'Keep a fixed wake-up time, even at weekends. Get ten minutes of daylight in the morning. Move for twenty minutes. Put your phone charger in another room at night. Tell one person how you are actually doing.',
          'None of these is a silver bullet. Together they make up most of what actually changes the pattern.',
        ],
      },
    ],
    quiz: [
      {
        id: 'q1',
        question: 'Why do late nights make decisions harder?',
        options: [
          'Because sleep deprivation weakens impulse control and increases sensitivity to rewards',
          'Because you become a different person at night',
          'Because willpower only works in the morning',
          'Because night-time content is better',
        ],
        answerIndex: 0,
        explain:
          'Sleep research shows reduced prefrontal control and stronger reward-cue reactivity after short sleep.',
      },
      {
        id: 'q2',
        question: 'Which of these is realistic and effective?',
        options: [
          'A fixed wake-up time plus regular movement plus telling one person how you are doing',
          'Never using a phone again',
          'Exercising for three hours a day',
          'Waiting until you feel motivated to change anything',
        ],
        answerIndex: 0,
        explain:
          'Small, repeatable habits are what changes patterns. All-or-nothing plans rarely survive contact with a normal week.',
      },
    ],
  },
  ...extraTeenModules,
  ...extraSharedModules,
];

export const EDUCATION_MODULES: EducationModule[] = [...adultModules, ...teenModules];

export function modulesForMode(mode: 'teen' | 'adult'): EducationModule[] {
  if (mode === 'teen') {
    return [...teenModules, ...adultModules.filter((m) => m.audience === 'both')];
  }
  return EDUCATION_MODULES;
}

export function moduleById(id: string): EducationModule | undefined {
  return EDUCATION_MODULES.find((module) => module.id === id);
}
