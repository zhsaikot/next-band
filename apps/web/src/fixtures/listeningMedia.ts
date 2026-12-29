import type { PracticeSet } from "@nextband/domain";
export const LISTENING_MEDIA = [
  {
    "id": "listening-sports-01",
    "part": 1,
    "kind": "Everyday conversation",
    "filename": "listening-sports-01.mp3",
    "duration": 44,
    "paragraphs": [
      {
        "label": "00:00",
        "text": "Speaker A: Good morning, Riverview Sports Centre. How can I help you today? Speaker B: Hi, I moved to the area last week and wanted to check a few details before joining."
      },
      {
        "label": "00:10",
        "text": "Speaker A: Of course. Our full facility name is Riverview Centre, and the direct enquiry desk line is zero one seven five five, four zero two nine one eight. Let me repeat that: zero one seven five five, four zero two nine one eight."
      },
      {
        "label": "00:25",
        "text": "Speaker B: Great, are you open every day? Speaker A: We open Tuesday to Sunday; we close on Mondays for deep maintenance."
      },
      {
        "label": "00:33",
        "text": "Speaker B: What is your main facility for beginners? Speaker A: Most new members start with the swimming pool, which has heated lanes year-round. And if you take the bus, get off at Park Gate stop."
      }
    ]
  },
  {
    "id": "listening-library-02",
    "part": 2,
    "kind": "Everyday monologue",
    "filename": "listening-library-02.mp3",
    "duration": 42,
    "paragraphs": [
      {
        "label": "00:00",
        "text": "Welcome to the new Cedar Library. Please note that the main entrance is on Willow Street. The old entrance on Station Road is now used only by staff."
      },
      {
        "label": "00:09",
        "text": "Our quiet study room opens at eight thirty in the morning. The café opens an hour later, so please bring a drink if you arrive early."
      },
      {
        "label": "00:18",
        "text": "To borrow a laptop, show your library card at the information desk. A student identity card alone is not sufficient."
      },
      {
        "label": "00:25",
        "text": "The weekly English conversation group meets on Thursday, not Wednesday as advertised in last month’s leaflet. Sessions are free, but please book online. Finally, you can return books at the blue box outside the entrance, even when the library is closed."
      }
    ]
  },
  {
    "id": "listening-project-03",
    "part": 3,
    "kind": "Academic conversation",
    "filename": "listening-project-03.mp3",
    "duration": 45,
    "paragraphs": [
      {
        "label": "00:00",
        "text": "Speaker B: We need to decide what our group project will measure. I originally suggested air quality, but the equipment is too expensive. Speaker A: Let’s focus on noise levels instead. We can borrow sound meters from the department."
      },
      {
        "label": "00:14",
        "text": "Speaker B: Good idea. Shall we take readings at the station? Speaker A: The station is being repaired. The park gives us a quieter comparison site."
      },
      {
        "label": "00:23",
        "text": "Speaker B: How many measurements should we make at each site? Speaker A: The tutor recommended six. Three is not enough to account for changing traffic."
      },
      {
        "label": "00:31",
        "text": "Speaker B: I can create the spreadsheet and collect the results. Speaker A: Great. I will write the introduction, and we can work on the conclusion together. Remember, our draft is due on Friday. The final report is due next month."
      }
    ]
  },
  {
    "id": "listening-roofs-04",
    "part": 4,
    "kind": "Academic monologue",
    "filename": "listening-roofs-04.mp3",
    "duration": 48,
    "paragraphs": [
      {
        "label": "00:00",
        "text": "Today we will look at green roofs. Unlike ordinary roofs, these are covered with plants and a layer of soil rather than bare concrete. The first major benefit is reduced stormwater runoff."
      },
      {
        "label": "00:13",
        "text": "During rain, the soil absorbs water. In summer, plants also cool the building through evaporation. This means that less electricity may be needed for air conditioning."
      },
      {
        "label": "00:24",
        "text": "However, not every building is suitable. An engineer must check whether the structure can support the extra weight. This is especially important when the soil is wet."
      },
      {
        "label": "00:35",
        "text": "For a low-maintenance roof, small drought-resistant plants are often best. They require less watering. In our next session, we will compare installation costs across three types of building."
      }
    ]
  }
];
export const EXTRA_LISTENING_SETS: PracticeSet[] = [
  {
    "id": "listening-library-02",
    "version": "1.0",
    "title": "Community Library: Visitor Briefing",
    "skill": "listening",
    "track": "academic",
    "mode": "practice",
    "difficulty": "standard",
    "estimatedMinutes": 5,
    "timeLimitSeconds": 300,
    "passage": {
      "id": "listening-library-02-transcript",
      "title": "Audio transcript",
      "subtitle": "Part 2 · Original practice",
      "sourceNote": "Original NextBand script; synthetic training audio. Not an official IELTS recording.",
      "paragraphs": [
        {
          "label": "00:00",
          "text": "Welcome to the new Cedar Library. Please note that the main entrance is on Willow Street. The old entrance on Station Road is now used only by staff."
        },
        {
          "label": "00:09",
          "text": "Our quiet study room opens at eight thirty in the morning. The café opens an hour later, so please bring a drink if you arrive early."
        },
        {
          "label": "00:18",
          "text": "To borrow a laptop, show your library card at the information desk. A student identity card alone is not sufficient."
        },
        {
          "label": "00:25",
          "text": "The weekly English conversation group meets on Thursday, not Wednesday as advertised in last month’s leaflet. Sessions are free, but please book online. Finally, you can return books at the blue box outside the entrance, even when the library is closed."
        }
      ]
    },
    "questions": [
      {
        "id": "listening-library-02-q1",
        "position": 1,
        "type": "short_answer",
        "instruction": "NO MORE THAN 2 WORDS AND/OR A NUMBER",
        "prompt": "Main entrance street:",
        "maxWords": 2,
        "difficulty": "standard",
        "tags": [
          "form_completion"
        ]
      },
      {
        "id": "listening-library-02-q2",
        "position": 2,
        "type": "short_answer",
        "instruction": "NO MORE THAN 3 WORDS AND/OR A NUMBER",
        "prompt": "Quiet study room opening time:",
        "maxWords": 3,
        "difficulty": "standard",
        "tags": [
          "form_completion"
        ]
      },
      {
        "id": "listening-library-02-q3",
        "position": 3,
        "type": "short_answer",
        "instruction": "NO MORE THAN 2 WORDS AND/OR A NUMBER",
        "prompt": "Document needed to borrow a laptop:",
        "maxWords": 2,
        "difficulty": "standard",
        "tags": [
          "form_completion"
        ]
      },
      {
        "id": "listening-library-02-q4",
        "position": 4,
        "type": "short_answer",
        "instruction": "NO MORE THAN 1 WORD AND/OR A NUMBER",
        "prompt": "Conversation group meeting day:",
        "maxWords": 1,
        "difficulty": "standard",
        "tags": [
          "form_completion"
        ]
      },
      {
        "id": "listening-library-02-q5",
        "position": 5,
        "type": "short_answer",
        "instruction": "NO MORE THAN 1 WORD AND/OR A NUMBER",
        "prompt": "Colour of the book return box:",
        "maxWords": 1,
        "difficulty": "standard",
        "tags": [
          "form_completion"
        ]
      }
    ],
    "answerKeys": [
      {
        "questionId": "listening-library-02-q1",
        "acceptedAnswers": [
          "willow street"
        ],
        "evidenceParagraph": "00:00",
        "evidenceQuote": "the main entrance is on Willow Street",
        "rationaleEn": "The recording states: the main entrance is on Willow Street.",
        "rationaleBn": "মূল প্রবেশপথ Willow Street-এ।",
        "suggestedErrorTag": "spelling_or_number"
      },
      {
        "questionId": "listening-library-02-q2",
        "acceptedAnswers": [
          "8:30",
          "8.30",
          "8:30 am",
          "8.30 am",
          "eight thirty"
        ],
        "evidenceParagraph": "00:09",
        "evidenceQuote": "Our quiet study room opens at eight thirty in the morning",
        "rationaleEn": "The recording states: Our quiet study room opens at eight thirty in the morning.",
        "rationaleBn": "পড়ার ঘর সকাল সাড়ে আটটায় খোলে।",
        "suggestedErrorTag": "spelling_or_number"
      },
      {
        "questionId": "listening-library-02-q3",
        "acceptedAnswers": [
          "library card"
        ],
        "evidenceParagraph": "00:18",
        "evidenceQuote": "show your library card at the information desk",
        "rationaleEn": "The recording states: show your library card at the information desk.",
        "rationaleBn": "ল্যাপটপ নিতে লাইব্রেরি কার্ড দেখাতে হবে।",
        "suggestedErrorTag": "spelling_or_number"
      },
      {
        "questionId": "listening-library-02-q4",
        "acceptedAnswers": [
          "thursday"
        ],
        "evidenceParagraph": "00:25",
        "evidenceQuote": "meets on Thursday, not Wednesday",
        "rationaleEn": "The recording states: meets on Thursday, not Wednesday.",
        "rationaleBn": "বুধবার নয়, বৃহস্পতিবার।",
        "suggestedErrorTag": "spelling_or_number"
      },
      {
        "questionId": "listening-library-02-q5",
        "acceptedAnswers": [
          "blue"
        ],
        "evidenceParagraph": "00:25",
        "evidenceQuote": "the blue box outside the entrance",
        "rationaleEn": "The recording states: the blue box outside the entrance.",
        "rationaleBn": "বই ফেরত দেওয়ার বাক্সটি নীল।",
        "suggestedErrorTag": "spelling_or_number"
      }
    ]
  },
  {
    "id": "listening-project-03",
    "version": "1.0",
    "title": "Planning a University Group Project",
    "skill": "listening",
    "track": "academic",
    "mode": "practice",
    "difficulty": "standard",
    "estimatedMinutes": 5,
    "timeLimitSeconds": 300,
    "passage": {
      "id": "listening-project-03-transcript",
      "title": "Audio transcript",
      "subtitle": "Part 3 · Original practice",
      "sourceNote": "Original NextBand script; synthetic training audio. Not an official IELTS recording.",
      "paragraphs": [
        {
          "label": "00:00",
          "text": "Speaker B: We need to decide what our group project will measure. I originally suggested air quality, but the equipment is too expensive. Speaker A: Let’s focus on noise levels instead. We can borrow sound meters from the department."
        },
        {
          "label": "00:14",
          "text": "Speaker B: Good idea. Shall we take readings at the station? Speaker A: The station is being repaired. The park gives us a quieter comparison site."
        },
        {
          "label": "00:23",
          "text": "Speaker B: How many measurements should we make at each site? Speaker A: The tutor recommended six. Three is not enough to account for changing traffic."
        },
        {
          "label": "00:31",
          "text": "Speaker B: I can create the spreadsheet and collect the results. Speaker A: Great. I will write the introduction, and we can work on the conclusion together. Remember, our draft is due on Friday. The final report is due next month."
        }
      ]
    },
    "questions": [
      {
        "id": "listening-project-03-q1",
        "position": 1,
        "type": "short_answer",
        "instruction": "NO MORE THAN 2 WORDS AND/OR A NUMBER",
        "prompt": "The group will measure:",
        "maxWords": 2,
        "difficulty": "standard",
        "tags": [
          "form_completion"
        ]
      },
      {
        "id": "listening-project-03-q2",
        "position": 2,
        "type": "short_answer",
        "instruction": "NO MORE THAN 2 WORDS AND/OR A NUMBER",
        "prompt": "Quieter comparison site:",
        "maxWords": 2,
        "difficulty": "standard",
        "tags": [
          "form_completion"
        ]
      },
      {
        "id": "listening-project-03-q3",
        "position": 3,
        "type": "short_answer",
        "instruction": "NO MORE THAN 1 WORD AND/OR A NUMBER",
        "prompt": "Measurements per site:",
        "maxWords": 1,
        "difficulty": "standard",
        "tags": [
          "form_completion"
        ]
      },
      {
        "id": "listening-project-03-q4",
        "position": 4,
        "type": "short_answer",
        "instruction": "NO MORE THAN 1 WORD AND/OR A NUMBER",
        "prompt": "The female student will write the:",
        "maxWords": 1,
        "difficulty": "standard",
        "tags": [
          "form_completion"
        ]
      },
      {
        "id": "listening-project-03-q5",
        "position": 5,
        "type": "short_answer",
        "instruction": "NO MORE THAN 1 WORD AND/OR A NUMBER",
        "prompt": "Draft due day:",
        "maxWords": 1,
        "difficulty": "standard",
        "tags": [
          "form_completion"
        ]
      }
    ],
    "answerKeys": [
      {
        "questionId": "listening-project-03-q1",
        "acceptedAnswers": [
          "noise levels"
        ],
        "evidenceParagraph": "00:00",
        "evidenceQuote": "Let’s focus on noise levels instead",
        "rationaleEn": "The recording states: Let’s focus on noise levels instead.",
        "rationaleBn": "বাতাসের মান নয়, শব্দের মাত্রা মাপবে।",
        "suggestedErrorTag": "spelling_or_number"
      },
      {
        "questionId": "listening-project-03-q2",
        "acceptedAnswers": [
          "park",
          "the park"
        ],
        "evidenceParagraph": "00:14",
        "evidenceQuote": "The park gives us a quieter comparison site",
        "rationaleEn": "The recording states: The park gives us a quieter comparison site.",
        "rationaleBn": "পার্ককে তুলনার স্থান হিসেবে নেবে।",
        "suggestedErrorTag": "spelling_or_number"
      },
      {
        "questionId": "listening-project-03-q3",
        "acceptedAnswers": [
          "six",
          "6"
        ],
        "evidenceParagraph": "00:23",
        "evidenceQuote": "The tutor recommended six",
        "rationaleEn": "The recording states: The tutor recommended six.",
        "rationaleBn": "শিক্ষক ছয়টি পরিমাপের পরামর্শ দিয়েছেন।",
        "suggestedErrorTag": "spelling_or_number"
      },
      {
        "questionId": "listening-project-03-q4",
        "acceptedAnswers": [
          "introduction"
        ],
        "evidenceParagraph": "00:31",
        "evidenceQuote": "I will write the introduction",
        "rationaleEn": "The recording states: I will write the introduction.",
        "rationaleBn": "ছাত্রী ভূমিকা লিখবেন।",
        "suggestedErrorTag": "spelling_or_number"
      },
      {
        "questionId": "listening-project-03-q5",
        "acceptedAnswers": [
          "friday"
        ],
        "evidenceParagraph": "00:31",
        "evidenceQuote": "our draft is due on Friday",
        "rationaleEn": "The recording states: our draft is due on Friday.",
        "rationaleBn": "খসড়া জমার দিন শুক্রবার।",
        "suggestedErrorTag": "spelling_or_number"
      }
    ]
  },
  {
    "id": "listening-roofs-04",
    "version": "1.0",
    "title": "How Green Roofs Help Cities",
    "skill": "listening",
    "track": "academic",
    "mode": "practice",
    "difficulty": "standard",
    "estimatedMinutes": 5,
    "timeLimitSeconds": 300,
    "passage": {
      "id": "listening-roofs-04-transcript",
      "title": "Audio transcript",
      "subtitle": "Part 4 · Original practice",
      "sourceNote": "Original NextBand script; synthetic training audio. Not an official IELTS recording.",
      "paragraphs": [
        {
          "label": "00:00",
          "text": "Today we will look at green roofs. Unlike ordinary roofs, these are covered with plants and a layer of soil rather than bare concrete. The first major benefit is reduced stormwater runoff."
        },
        {
          "label": "00:13",
          "text": "During rain, the soil absorbs water. In summer, plants also cool the building through evaporation. This means that less electricity may be needed for air conditioning."
        },
        {
          "label": "00:24",
          "text": "However, not every building is suitable. An engineer must check whether the structure can support the extra weight. This is especially important when the soil is wet."
        },
        {
          "label": "00:35",
          "text": "For a low-maintenance roof, small drought-resistant plants are often best. They require less watering. In our next session, we will compare installation costs across three types of building."
        }
      ]
    },
    "questions": [
      {
        "id": "listening-roofs-04-q1",
        "position": 1,
        "type": "short_answer",
        "instruction": "NO MORE THAN 1 WORD AND/OR A NUMBER",
        "prompt": "Plants grow in a layer of:",
        "maxWords": 1,
        "difficulty": "standard",
        "tags": [
          "form_completion"
        ]
      },
      {
        "id": "listening-roofs-04-q2",
        "position": 2,
        "type": "short_answer",
        "instruction": "NO MORE THAN 3 WORDS AND/OR A NUMBER",
        "prompt": "First major benefit is reduced:",
        "maxWords": 3,
        "difficulty": "standard",
        "tags": [
          "form_completion"
        ]
      },
      {
        "id": "listening-roofs-04-q3",
        "position": 3,
        "type": "short_answer",
        "instruction": "NO MORE THAN 1 WORD AND/OR A NUMBER",
        "prompt": "Plants cool the building through:",
        "maxWords": 1,
        "difficulty": "standard",
        "tags": [
          "form_completion"
        ]
      },
      {
        "id": "listening-roofs-04-q4",
        "position": 4,
        "type": "short_answer",
        "instruction": "NO MORE THAN 1 WORD AND/OR A NUMBER",
        "prompt": "Engineer checks if structure supports extra:",
        "maxWords": 1,
        "difficulty": "standard",
        "tags": [
          "form_completion"
        ]
      },
      {
        "id": "listening-roofs-04-q5",
        "position": 5,
        "type": "short_answer",
        "instruction": "NO MORE THAN 1 WORD AND/OR A NUMBER",
        "prompt": "Drought-resistant plants need less:",
        "maxWords": 1,
        "difficulty": "standard",
        "tags": [
          "form_completion"
        ]
      }
    ],
    "answerKeys": [
      {
        "questionId": "listening-roofs-04-q1",
        "acceptedAnswers": [
          "soil"
        ],
        "evidenceParagraph": "00:00",
        "evidenceQuote": "a layer of soil",
        "rationaleEn": "The recording states: a layer of soil.",
        "rationaleBn": "গাছ মাটির স্তরে জন্মায়।",
        "suggestedErrorTag": "spelling_or_number"
      },
      {
        "questionId": "listening-roofs-04-q2",
        "acceptedAnswers": [
          "stormwater runoff",
          "storm water runoff"
        ],
        "evidenceParagraph": "00:00",
        "evidenceQuote": "reduced stormwater runoff",
        "rationaleEn": "The recording states: reduced stormwater runoff.",
        "rationaleBn": "প্রথম সুবিধা বৃষ্টির পানি প্রবাহ কমানো।",
        "suggestedErrorTag": "spelling_or_number"
      },
      {
        "questionId": "listening-roofs-04-q3",
        "acceptedAnswers": [
          "evaporation"
        ],
        "evidenceParagraph": "00:13",
        "evidenceQuote": "cool the building through evaporation",
        "rationaleEn": "The recording states: cool the building through evaporation.",
        "rationaleBn": "বাষ্পীভবনের মাধ্যমে শীতল করে।",
        "suggestedErrorTag": "spelling_or_number"
      },
      {
        "questionId": "listening-roofs-04-q4",
        "acceptedAnswers": [
          "weight"
        ],
        "evidenceParagraph": "00:24",
        "evidenceQuote": "support the extra weight",
        "rationaleEn": "The recording states: support the extra weight.",
        "rationaleBn": "অতিরিক্ত ওজন বহন করার ক্ষমতা যাচাই করেন।",
        "suggestedErrorTag": "spelling_or_number"
      },
      {
        "questionId": "listening-roofs-04-q5",
        "acceptedAnswers": [
          "watering"
        ],
        "evidenceParagraph": "00:35",
        "evidenceQuote": "They require less watering",
        "rationaleEn": "The recording states: They require less watering.",
        "rationaleBn": "কম পানি দিতে হয়।",
        "suggestedErrorTag": "spelling_or_number"
      }
    ]
  }
];
