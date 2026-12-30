import React, { useState } from 'react';
import { Link, Navigate, useSearchParams } from 'react-router-dom';
import { ArrowRight, BookOpen, CheckCircle2, RotateCcw } from 'lucide-react';
import { ERROR_TAG_LABELS, isDueToday } from '@nextband/domain';
import { Badge, Button, Card, EmptyState } from '@nextband/ui';
import { useAppStore } from '../../app/store.tsx';

export const ReviewHubPage: React.FC = () => {
  const { reviewItems, completeReviewItem, vocabCards, dailyVocabulary, showBn } = useAppStore();
  const [params] = useSearchParams();
  const [revealedIds, setRevealedIds] = useState<string[]>([]);

  const dueMistakes = reviewItems.filter((item) => isDueToday(item));
  const dueVocab = vocabCards.filter((card) => isDueToday(card));
  const newCount=dailyVocabulary.ids.length-dailyVocabulary.completedIds.length;

  // Preserve bookmarks and previously generated study-plan links.
  if (params.get('tab') === 'vocab') {
    const next = new URLSearchParams(params);
    next.delete('tab');
    return <Navigate to={'/vocabulary'+(next.size ? '?'+next.toString() : '')} replace/>;
  }

  const reveal = (id: string) => {
    setRevealedIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  return (
    <div className="nb-stack-lg">
      <div className="nb-stack" style={{ gap: 6 }}>
        <div className="nb-row-between"><h1>Mistake Notebook</h1><Badge tone={dueMistakes.length?'warning':'success'}>{dueMistakes.length} due</Badge></div>
        <p style={{ color: 'var(--nb-muted)' }}>
          Spaced repetition keeps weak patterns sharp: wrong answers reset to tomorrow; successful retries move along <strong>1 → 3 → 7 → 14 days</strong>.
        </p>
      </div>

      <Link to="/vocabulary" className="nb-btn nb-btn-secondary nb-review-vocab-link">
        <BookOpen size={18}/> Vocabulary Studio <span>{newCount} new · {dueVocab.length} due</span><ArrowRight size={16}/>
      </Link>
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
    </div>
  );
};
