import type { PracticeSet } from '@nextband/domain';

export const LISTENING_PRACTICE_SET: PracticeSet = {
  id: 'listening-sports-01',
  version: '1.0',
  title: 'Sports Centre Enquiry Form',
  skill: 'listening',
  track: 'academic',
  mode: 'practice',
  difficulty: 'foundation',
  estimatedMinutes: 8,
  timeLimitSeconds: 480,
  passage: {
    id: 'transcript-sports-01',
    title: 'Original Practice Audio Script — Reception Enquiry',
    subtitle: 'Part 1 Form Completion · Practice Mode (transcript revealed only after submit)',
    sourceNote: 'Authored for NextBand. Audio recording will be attached in the media phase; use this practice script after submission for review.',
    paragraphs: [
      {
        label: '00:12',
        text: 'Receptionist: Good morning, Riverview Sports Centre. How can I help you today? Caller: Hi, I moved to the area last week and wanted to check a few details before joining.',
      },
      {
        label: '00:35',
        text: 'Receptionist: Of course. Our full facility name is Riverview Centre, and the direct enquiry desk line is 01755-402918 — let me repeat that, 01755-402918.',
      },
      {
        label: '01:02',
        text: 'Caller: Great, are you open every day? Receptionist: We open Tuesday to Sunday; we close on Mondays for deep maintenance.',
      },
      {
        label: '01:28',
        text: 'Caller: What is your main facility for beginners? Receptionist: Most new members start with the swimming pool, which has heated lanes year-round. And if you take the bus, get off at Park Gate stop.',
      },
    ],
  },
  questions: [
    {
      id: 'lq1',
      position: 1,
      type: 'short_answer',
      instruction: 'NO MORE THAN TWO WORDS',
      prompt: 'Centre name:',
      maxWords: 2,
      difficulty: 'foundation',
      tags: ['form_completion'],
    },
    {
      id: 'lq2',
      position: 2,
      type: 'short_answer',
      instruction: 'Write the phone number',
      prompt: 'Contact number:',
      maxWords: 2,
      difficulty: 'foundation',
      tags: ['numbers'],
    },
    {
      id: 'lq3',
      position: 3,
      type: 'short_answer',
      instruction: 'NO MORE THAN THREE WORDS',
      prompt: 'Opening days:',
      maxWords: 3,
      difficulty: 'foundation',
      tags: ['form_completion'],
    },
    {
      id: 'lq4',
      position: 4,
      type: 'short_answer',
      instruction: 'NO MORE THAN TWO WORDS',
      prompt: 'Main facility for beginners:',
      maxWords: 2,
      difficulty: 'foundation',
      tags: ['form_completion'],
    },
    {
      id: 'lq5',
      position: 5,
      type: 'short_answer',
      instruction: 'NO MORE THAN TWO WORDS',
      prompt: 'Nearest bus stop:',
      maxWords: 2,
      difficulty: 'foundation',
      tags: ['form_completion'],
    },
  ],
  answerKeys: [
    {
      questionId: 'lq1',
      acceptedAnswers: ['riverview centre', 'riverview center'],
      evidenceParagraph: '00:35',
      evidenceQuote: 'Our full facility name is Riverview Centre',
      rationaleEn: 'Direct match to the receptionist’s stated facility name.',
      rationaleBn: 'রিসেপশনিস্ট সরাসরি কেন্দ্রটির নাম "Riverview Centre" বলেছেন।',
      suggestedErrorTag: 'spelling_or_number',
    },
    {
      questionId: 'lq2',
      acceptedAnswers: ['01755-402918', '01755402918', '01755 402918'],
      evidenceParagraph: '00:35',
      evidenceQuote: 'the direct enquiry desk line is 01755-402918',
      rationaleEn: 'Listen carefully to the repeated digit grouping.',
      rationaleBn: 'ফোন নম্বরটি দুবার বলা হয়েছে—01755-402918।',
      suggestedErrorTag: 'spelling_or_number',
    },
    {
      questionId: 'lq3',
      acceptedAnswers: ['tuesday to sunday', 'tuesday-sunday', 'tue to sun'],
      evidenceParagraph: '01:02',
      evidenceQuote: 'We open Tuesday to Sunday; we close on Mondays for deep maintenance.',
      rationaleEn: 'Monday is closed, so opening days are Tuesday to Sunday.',
      rationaleBn: 'সোমবার বন্ধ থাকে, তাই খোলার দিন হলো Tuesday to Sunday।',
      suggestedErrorTag: 'distractor_trap',
    },
    {
      questionId: 'lq4',
      acceptedAnswers: ['swimming pool'],
      evidenceParagraph: '01:28',
      evidenceQuote: 'Most new members start with the swimming pool',
      rationaleEn: 'Two-word exact noun phrase from the speaker.',
      rationaleBn: 'নতুন সদস্যদের জন্য মূল সুবিধা হলো "swimming pool"।',
      suggestedErrorTag: 'spelling_or_number',
    },
    {
      questionId: 'lq5',
      acceptedAnswers: ['park gate'],
      evidenceParagraph: '01:28',
      evidenceQuote: 'if you take the bus, get off at Park Gate stop.',
      rationaleEn: 'Concise two-word stop name: Park Gate.',
      rationaleBn: 'নিকটতম বাস স্টপের নাম "Park Gate"।',
      suggestedErrorTag: 'word_limit',
    },
  ],
};

export interface WritingTaskItem {
  id: string;
  label: string;
  track: 'academic' | 'general_training' | 'both';
  minWords: number;
  timeMinutes: number;
  title: string;
  prompt: string;
  instructionBn: string;
  chartData?: { category: string; a: number; b: number; labelA: string; labelB: string }[];
  modelAnswerNote: string;
  modelAnswer: string;
}

export const WRITING_TASKS: WritingTaskItem[] = [
  {
    id: 'w-ac-task1-01',
    label: 'Academic Task 1',
    track: 'academic',
    minWords: 150,
    timeMinutes: 20,
    title: 'Commuter Transport Choices (Original Chart)',
    prompt:
      'The bar chart compares the percentage of commuters using public bus and bicycle/walking across three urban districts in 2024. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.',
    instructionBn:
      'সব সংখ্যা আলাদাভাবে না লিখে প্রথমে একটি পরিষ্কার Overview দিন, তারপর প্রধান তুলনাগুলো দুটি প্যারাগ্রাফে সাজান।',
    chartData: [
      { category: 'North', a: 48, b: 32, labelA: 'Public Bus (%)', labelB: 'Walk / Cycle (%)' },
      { category: 'Central', a: 72, b: 18, labelA: 'Public Bus (%)', labelB: 'Walk / Cycle (%)' },
      { category: 'Riverfront', a: 41, b: 54, labelA: 'Public Bus (%)', labelB: 'Walk / Cycle (%)' },
    ],
    modelAnswerNote: 'Original NextBand practice exemplar — not an official examiner-marked sample.',
    modelAnswer:
      'The bar chart illustrates the share of commuters relying on public buses versus walking or cycling across three urban districts—North, Central, and Riverfront—in 2024.\n\nOverall, public bus travel dominated in both the North and Central districts, whereas walking and cycling was the more common choice in Riverfront.\n\nIn the Central district, bus usage reached its highest level at 72%, four times the proportion of people who walked or cycled (18%). A similar but narrower gap appeared in the North district, where 48% travelled by bus compared with 32% choosing active transport.\n\nBy contrast, Riverfront showed the opposite pattern: 54% of commuters walked or cycled, exceeding bus users (41%) by 13 percentage points.',
  },
  {
    id: 'w-task2-01',
    label: 'Task 2 Essay',
    track: 'both',
    minWords: 250,
    timeMinutes: 40,
    title: 'Remote Work & City Life',
    prompt:
      'In many cities, more professionals now work from home at least part of the week. To what extent do the advantages of this trend outweigh the disadvantages?',
    instructionBn:
      'পরিষ্কার অবস্থান (position) নিন, প্রতিটি বডি প্যারাগ্রাফে একটি মূল যুক্তি ও বাস্তব উদাহরণ দিন।',
    modelAnswerNote: 'Original NextBand practice outline & exemplar note.',
    modelAnswer:
      'Remote and hybrid work arrangements have become increasingly widespread in major cities. Although working from home can reduce informal collaboration and blur boundaries between work and rest, I believe its advantages—particularly time saved on commuting and improved flexibility—generally outweigh these drawbacks.\n\nThe most immediate benefit is the reduction in daily travel. In congested metropolitan areas, employees often spend two to three hours in traffic every day. Working remotely allows that time to be redirected toward family, study, or exercise, while also reducing urban emissions and transport costs.\n\nNevertheless, critics rightly note that prolonged isolation may weaken team culture and make mentoring junior colleagues more difficult. To address this, many organisations adopt a hybrid schedule, bringing staff together on selected days for workshops and collaborative planning.\n\nIn conclusion, when balanced thoughtfully with occasional in-person interaction, working from home offers meaningful gains for both individual wellbeing and urban sustainability.',
  },
  {
    id: 'w-gt-task1-01',
    label: 'GT Task 1 Letter',
    track: 'general_training',
    minWords: 150,
    timeMinutes: 20,
    title: 'Community Library Feedback Letter',
    prompt:
      'Write a letter to your local community library manager suggesting an improvement to evening study hours. Include: why you use the library, what problem you noticed, and your specific suggestion.',
    instructionBn:
      'তিনটি বুলেট পয়েন্টই আলাদা প্যারাগ্রাফে পরিষ্কারভাবে কভার করুন এবং সঠিক ফর্মাল/সেমি-ফর্মাল টোন বজায় রাখুন।',
    modelAnswerNote: 'Original NextBand GT exemplar — not an official examiner-marked sample.',
    modelAnswer:
      'Dear Library Manager,\n\nI am writing to share a suggestion regarding the evening opening hours at our neighbourhood library. I visit the reading room three evenings each week after work to prepare for upcoming academic exams.\n\nCurrently, the library closes at 7:00 pm on weekdays. Because many local students and working professionals finish their daytime commitments around 5:30 pm, the final hour often becomes crowded and leaves too little time for focused study.\n\nWould it be possible to trial an extended closing time until 9:00 pm on Tuesdays and Thursdays? Even keeping only the main quiet zone open would greatly benefit local learners without requiring full staffing.\n\nThank you for maintaining such a welcoming community space. I look forward to hearing your thoughts.\n\nYours sincerely,\nA Local Member',
  },
];

export const WRITING_RUBRIC_ITEMS = [
  { id: 'task', label: 'Task Response / Achievement', note: 'Did I cover every part of the prompt and include a clear overview or position?' },
  { id: 'coherence', label: 'Coherence & Cohesion', note: 'Does each paragraph have one central idea with smooth linking?' },
  { id: 'lexical', label: 'Lexical Resource', note: 'Did I paraphrase key words naturally without forcing obscure vocabulary?' },
  { id: 'grammar', label: 'Grammatical Range & Accuracy', note: 'Did I mix simple and complex sentences accurately and proofread punctuation?' },
];

export const SPEAKING_PROMPTS = {
  part1: [
    'Do you prefer studying in the morning or at night? Why?',
    'What is the most convenient way to travel in your city?',
    'Do you enjoy reading news online or in print?',
  ],
  part2: {
    topic: 'Describe a quiet place you enjoy visiting to study or relax.',
    bullets: [
      'where it is located',
      'how often you go there',
      'what you usually do there',
      'and explain why you enjoy spending time in that place.',
    ],
  },
  part3: [
    'Why do you think modern cities have fewer quiet public spaces than in the past?',
    'How does a calm environment affect a student’s concentration?',
    'Should local governments invest more in public parks or community libraries?',
  ],
};
