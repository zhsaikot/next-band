import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, Info, ShieldCheck } from 'lucide-react';
import { isDueToday } from '@nextband/domain';
import { Badge, Button, Card } from '@nextband/ui';
import { ASSETS_3D } from '../../assets/3d/index.ts';
import { VOCAB_CATALOG } from '../../app/vocabulary.ts';
import { useAppStore } from '../../app/store.tsx';

interface CoachMessage {
  id: string;
  role: 'user' | 'coach';
  text: string;
  bn?: string;
}

export const AICoachPage: React.FC = () => {
  const { reviewItems, vocabCards, dailyVocabulary, showBn, profile } = useAppStore();
  const dueMistakes = reviewItems.filter((r) => isDueToday(r));
  const dueVocab = vocabCards.filter((v) => isDueToday(v));

  const [messages, setMessages] = useState<CoachMessage[]>([
    {
      id: 'welcome',
      role: 'coach',
      text: 'Welcome to the Free Core Practice Guide. External AI provider is not connected, so I use your real local mistake notebook, vocabulary deck, and reviewed rubrics—never invented AI scores.',
      bn: 'এক্সটার্নাল AI প্রোভাইডার এখন কানেক্ট করা নেই। তাই আমি আপনার আসল ভুলের খাতা, ভোকাবুলারি এবং যাচাইকৃত রুব্রিক ব্যবহার করে সাহায্য করব—কোনো ভুয়া স্কোর তৈরি করব না।',
    },
  ]);

  const pushPair = (userText: string, coachText: string, coachBn?: string) => {
    const now = Date.now();
    setMessages((prev) => [
      ...prev,
      { id: `u-${now}`, role: 'user', text: userText },
      { id: `c-${now}`, role: 'coach', text: coachText, bn: coachBn },
    ]);
  };

  const handleExplainMistake = () => {
    const target = dueMistakes[0] ?? reviewItems[0];
    if (!target) {
      pushPair(
        'Explain my latest mistake',
        'You have no recorded mistakes yet. Complete a fresh Reading or Listening drill, and missed items will appear here with the relevant evidence.',
        'এখনো কোনো ভুল রেকর্ড হয়নি। আগে ৫টি প্রশ্নের রিডিং ড্রিল শেষ করুন।',
      );
      return;
    }
    pushPair(
      'Explain my latest mistake',
      `Q: "${target.prompt}"\nCorrect answer: ${target.correctAnswer} (Paragraph ${target.evidenceParagraph}).\nEvidence: "${target.evidenceQuote}"`,
      target.rationaleBn,
    );
  };

  const handleWritingChecklist = () => {
    pushPair(
      'Give me a Writing checklist',
      'Before submitting Task 1 or Task 2, verify: (1) Clear overview or position, (2) One main idea per paragraph, (3) Accurate paraphrasing, (4) Checked punctuation and word count (150+ / 250+).',
      'সাবমিট করার আগে যাচাই করুন: পরিষ্কার overview/position, প্রতিটি প্যারাগ্রাফে একটি মূল যুক্তি, স্বাভাবিক paraphrasing, এবং শব্দসীমা (১৫০+ / ২৫০+)।',
    );
  };

  const handleSpeakingPrompt = () => {
    pushPair(
      'Give me a Speaking Part 2 prompt',
      'Describe a skill you learned outside school or university. Say: what the skill is, how you learned it, how long it took, and explain why it is useful today. (Prep: 1 min · Speak: up to 2 min.)',
      'টিপস: প্রতিটি বুলেট পয়েন্টের পাশে ২-৩টি কীওয়ার্ড লিখে ১ মিনিটে নোট তৈরি করুন।',
    );
  };

  const handleVocabTip = () => {
    const card = dueVocab[0] ?? VOCAB_CATALOG.find(c=>dailyVocabulary.ids.includes(c.id)&&!dailyVocabulary.completedIds.includes(c.id)) ?? vocabCards[0];
    if (!card) return;
    pushPair(
      'Teach me one due vocabulary word',
      `Word: ${card.word} (${card.partOfSpeech}) — ${card.definitionEn}\nCollocation: ${card.collocation}\nExample: "${card.exampleEn}"`,
      `বাংলা অর্থ: ${card.meaningBn}`,
    );
  };

  const quickTools = [
    {
      title: 'Explain my mistake',
      img: ASSETS_3D.reading,
      cls: 'nb-skill-reading-card',
      onClick: handleExplainMistake,
    },
    {
      title: 'Writing checklist',
      img: ASSETS_3D.writing,
      cls: 'nb-skill-writing-card',
      onClick: handleWritingChecklist,
    },
    {
      title: 'Speaking prompt',
      img: ASSETS_3D.speaking,
      cls: 'nb-skill-speaking-card',
      onClick: handleSpeakingPrompt,
    },
    {
      title: 'Vocabulary coach',
      img: ASSETS_3D.listening,
      cls: 'nb-skill-listening-card',
      onClick: handleVocabTip,
    },
  ];

  return (
    <div className="nb-stack-lg">
      <div className="nb-stack-sm" style={{ gap: 4 }}>
        <h1>Your practice coach</h1>
        <p style={{ color: 'var(--nb-muted)' }}>
          Built-in Free Core toolkit powered by your real mistakes, rubrics, and SRS deck.
        </p>
      </div>

      {/* Hero Banner (Board 08) */}
      <section className="nb-hero-banner" style={{ padding: '22px 28px' }}>
        <div className="nb-stack-sm" style={{ gap: 8 }}>
          <Badge tone="neutral" style={{ alignSelf: 'flex-start' }}>
            <Info size={13} /> Optional AI provider: Not connected
          </Badge>
          <h2 style={{ fontSize: '1.45rem' }}>Core practice ready</h2>
          <p style={{ fontSize: '0.92rem', color: 'var(--nb-muted)', maxWidth: 480 }}>
            Get reviewed explanations for your real errors, speaking cue cards, and vocabulary
            usage without paying for any external API.
          </p>
        </div>
        <img src={ASSETS_3D.aiCoach} alt="" width={118} height={118} className="nb-hero-art-sm" />
      </section>

      {/* 4 Quick Action Cards */}
      <div className="nb-skill-grid">
        {quickTools.map((tool) => (
          <button
            key={tool.title}
            type="button"
            className={`nb-skill-card ${tool.cls}`}
            style={{ textAlign: 'left', cursor: 'pointer', minHeight: 112 }}
            onClick={tool.onClick}
          >
            <div className="nb-row" style={{ gap: 10 }}>
              <img
                src={tool.img}
                alt=""
                width={42}
                height={42}
                style={{ width: 42, height: 42, objectFit: 'contain' }}
              />
              <strong style={{ fontSize: '0.92rem', flex: 1 }}>{tool.title}</strong>
            </div>
            <span style={{ alignSelf: 'flex-end', color: 'var(--nb-ink-secondary)' }}>
              <ArrowRight size={15} />
            </span>
          </button>
        ))}
      </div>

      <div className="nb-today-grid">
        {/* Conversation Feed */}
        <Card className="nb-stack">
          <div className="nb-row-between">
            <h3>Practice Guide Feed</h3>
            <Badge tone="neutral">Local rule-based · Not an AI score</Badge>
          </div>

          <div className="nb-stack" style={{ gap: 12 }}>
            {messages.map((m) => (
              <div
                key={m.id}
                className={m.role === 'user' ? 'nb-chat-bubble-user' : 'nb-chat-bubble-coach'}
                style={{ whiteSpace: 'pre-line' }}
              >
                <p>{m.text}</p>
                {showBn && m.bn && (
                  <p className="nb-bn" lang="bn" style={{ marginTop: 8, color: 'var(--nb-primary)', fontSize: '0.88rem' }}>
                    {m.bn}
                  </p>
                )}
              </div>
            ))}
          </div>

          <div className="nb-row" style={{ gap: 8, paddingTop: 6 }}>
            <Button variant="secondary" size="sm" onClick={handleExplainMistake}>
              Explain mistake
            </Button>
            <Button variant="secondary" size="sm" onClick={handleVocabTip}>
              Next vocab word
            </Button>
          </div>
        </Card>

        {/* Right Info Panel */}
        <aside className="nb-stack">
          <Card className="nb-stack-sm">
            <div className="nb-row" style={{ gap: 6 }}>
              <CheckCircle2 size={16} color="var(--nb-success)" />
              <strong>Core practice ready</strong>
            </div>
            <div style={{ fontSize: '0.84rem', color: 'var(--nb-muted)' }}>
              <div>Provider: <strong>None (Free Core)</strong></div>
              <div>Language: <strong>{profile.language === 'en' ? 'EN Only' : 'EN + BN'}</strong></div>
              <div>Due mistakes: <strong className="nb-tabular">{dueMistakes.length}</strong></div>
            </div>
          </Card>

          <Card style={{ background: 'var(--nb-surface-mint)' }} className="nb-stack-sm">
            <div className="nb-row" style={{ gap: 6 }}>
              <ShieldCheck size={16} color="var(--nb-primary)" />
              <strong>Privacy</strong>
            </div>
            <p style={{ fontSize: '0.84rem', color: 'var(--nb-ink-secondary)' }}>
              Zero essays or voice recordings are sent to any third-party AI service without your
              explicit opt-in consent.
            </p>
          </Card>
        </aside>
      </div>
    </div>
  );
};
