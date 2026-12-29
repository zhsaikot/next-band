import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { BookOpen, CheckCircle2, RotateCcw } from 'lucide-react';
import { ERROR_TAG_LABELS, isDueToday } from '@nextband/domain';
import { Badge, Button, Card, EmptyState, SegmentedControl } from '@nextband/ui';
import { useAppStore } from '../../app/store.tsx';

export const ReviewHubPage: React.FC = () => {
  const { reviewItems, completeReviewItem, vocabCards, reviewVocabCard, showBn } = useAppStore();
  const [params, setParams] = useSearchParams();
  const tab = params.get('tab') === 'vocab' ? 'vocab' : 'mistakes';
  const setTab = (value: 'mistakes' | 'vocab') => {
    setParams(value === 'vocab' ? { tab: 'vocab' } : {}, { replace: true });
  };
  const [revealedIds, setRevealedIds] = useState<string[]>([]);
  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const dueMistakes = reviewItems.filter((item) => isDueToday(item));
  const dueVocab = vocabCards.filter((card) => isDueToday(card));
  const currentCard = dueVocab[cardIndex % Math.max(1, dueVocab.length)];

  const reveal = (id: string) => {
    setRevealedIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  return (
    <div className="nb-stack-lg">
      <div className="nb-stack" style={{ gap: 6 }}>
        <h1>Review Hub</h1>
        <p style={{ color: 'var(--nb-muted)' }}>
          Spaced repetition keeps weak patterns sharp: wrong answers reset to tomorrow; successful
          retries move along <strong>1 → 3 → 7 → 14 days</strong>.
        </p>
      </div>

      <SegmentedControl
        ariaLabel="Switch review mode"
        value={tab}
        onChange={setTab}
        options={[
          { value: 'mistakes', label: `Mistake Notebook (${dueMistakes.length} due)` },
          { value: 'vocab', label: `Vocabulary SRS (${dueVocab.length} due)` },
        ]}
      />

      {tab === 'mistakes' && (
        <div className="nb-stack">
          {reviewItems.length === 0 ? (
            <EmptyState
              icon={<CheckCircle2 size={24} />}
              title="Your mistake notebook is clean"
              description="Any wrong or skipped answers from your Reading drills automatically appear here with passage evidence and Bangla explanations."
              action={
                <Link to="/practice?skill=reading" className="nb-btn nb-btn-primary nb-btn-sm">
                  Take 5-Question Drill
                </Link>
              }
            />
          ) : (
            reviewItems.map((item) => {
              const due = isDueToday(item);
              const isRevealed = revealedIds.includes(item.id);
              const tagLabel = ERROR_TAG_LABELS[item.errorTag];

              return (
                <Card key={item.id} className="nb-stack">
                  <div className="nb-row-between">
                    <div className="nb-row" style={{ gap: 8 }}>
                      <Badge tone={due ? 'warning' : 'success'}>
                        {due ? 'Due Now' : `Scheduled (${item.intervalDays}d)`}
                      </Badge>
                      <Badge tone="neutral">{tagLabel.en}</Badge>
                    </div>
                    <span className="nb-tabular" style={{ fontSize: '0.8rem', color: 'var(--nb-muted)' }}>
                      Attempts: {item.attempts}
                    </span>
                  </div>

                  <p style={{ fontWeight: 600 }}>{item.prompt}</p>

                  {!isRevealed ? (
                    <div>
                      <Button variant="secondary" size="sm" onClick={() => reveal(item.id)}>
                        <RotateCcw size={14} /> Show Answer &amp; Evidence
                      </Button>
                    </div>
                  ) : (
                    <div className="nb-stack">
                      <div className="nb-evidence-quote">
                        <strong>Answer: {item.correctAnswer}</strong> ({item.skill==='listening'?'Timestamp':'Paragraph'}{' '}
                        {item.evidenceParagraph}) — &ldquo;{item.evidenceQuote}&rdquo;
                      </div>
                      {showBn && (
                        <p className="nb-bilingual-bn nb-bn" lang="bn">
                          {item.rationaleBn}
                        </p>
                      )}
                      <div className="nb-row">
                        <Button
                          variant="secondary"
                          size="sm"
                          onClick={() => completeReviewItem(item.id, 'again')}
                        >
                          Again (1d)
                        </Button>
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => completeReviewItem(item.id, 'good')}
                        >
                          Got It (Next Step)
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => completeReviewItem(item.id, 'easy')}
                        >
                          Easy (Skip ahead)
                        </Button>
                      </div>
                    </div>
                  )}
                </Card>
              );
            })
          )}
        </div>
      )}

      {tab === 'vocab' && (
        <div className="nb-stack" style={{ maxWidth: 560 }}>
          {!currentCard ? (
            <EmptyState
              icon={<BookOpen size={24} />}
              title="All vocabulary cards reviewed!"
              description="Great consistency. Your next spaced-repetition cards will appear automatically as intervals expire."
            />
          ) : (
            <>
              <button
                type="button"
                className="nb-flashcard"
                onClick={() => setFlipped((prev) => !prev)}
                aria-label="Flip vocabulary flashcard"
              >
                <Badge tone="neutral">{currentCard.topic}</Badge>
                {!flipped ? (
                  <>
                    <div style={{ fontSize: '2rem', fontWeight: 800, letterSpacing: '-0.02em' }}>
                      {currentCard.word}
                    </div>
                    <span style={{ color: 'var(--nb-muted)', fontSize: '0.9rem' }}>
                      {currentCard.partOfSpeech} · Tap to reveal Bangla meaning &amp; example
                    </span>
                  </>
                ) : (
                  <div className="nb-stack" style={{ alignItems: 'center', gap: 10 }}>
                    <div className="nb-bn" lang="bn" style={{ fontSize: '1.3rem', fontWeight: 700, color: 'var(--nb-primary)' }}>
                      {currentCard.meaningBn}
                    </div>
                    <p style={{ fontSize: '0.94rem', color: 'var(--nb-ink-secondary)' }}>
                      {currentCard.definitionEn}
                    </p>
                    <p style={{ fontStyle: 'italic', fontSize: '0.9rem', color: 'var(--nb-muted)' }}>
                      &ldquo;{currentCard.exampleEn}&rdquo;
                    </p>
                    <Badge tone="primary">{currentCard.collocation}</Badge>
                  </div>
                )}
              </button>

              <div className="nb-row" style={{ justifyContent: 'center' }}>
                <Button
                  variant="secondary"
                  onClick={() => {
                    reviewVocabCard(currentCard.id, 'again');
                    setFlipped(false);
                    setCardIndex((i) => i + 1);
                  }}
                >
                  Again (1d)
                </Button>
                <Button
                  variant="primary"
                  onClick={() => {
                    reviewVocabCard(currentCard.id, 'good');
                    setFlipped(false);
                    setCardIndex((i) => i + 1);
                  }}
                >
                  Good (3d)
                </Button>
                <Button
                  variant="ghost"
                  onClick={() => {
                    reviewVocabCard(currentCard.id, 'easy');
                    setFlipped(false);
                    setCardIndex((i) => i + 1);
                  }}
                >
                  Easy (7d)
                </Button>
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
};
