import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, Minus, Plus } from 'lucide-react';
import type { AudioStorageMode, ExamTrack, LanguagePreference } from '@nextband/domain';
import { Badge, BrandMark, Button, Card } from '@nextband/ui';
import { ASSETS_3D } from '../../assets/3d/index.ts';
import { useAppStore } from '../../app/store.tsx';
import { useAuth } from '../../app/auth.tsx';

export const OnboardingPage: React.FC = () => {
  const navigate = useNavigate();
  const {signOut}=useAuth();
  const { profile, updateProfile } = useAppStore();
  const [step, setStep] = useState(1);

  const [track, setTrack] = useState<ExamTrack>(profile.track);
  const [dailyMinutes, setDailyMinutes] = useState<15 | 30 | 45 | 60>(profile.dailyMinutes);
  const [targetBand, setTargetBand] = useState<number>(profile.targetBand ?? 7.0);
  const [hasTarget, setHasTarget] = useState<boolean>(profile.targetBand !== null);
  const [examDate, setExamDate] = useState<string>(profile.examDate ?? '');
  const [language, setLanguage] = useState<LanguagePreference>(profile.language);
  const [audioStorage, setAudioStorage] = useState<AudioStorageMode>(profile.audioStorage);

  const stepBand = (delta: number) => {
    setHasTarget(true);
    setTargetBand((prev) => Math.min(9.0, Math.max(4.5, Number((prev + delta).toFixed(1)))));
  };

  const finish = () => {
    updateProfile({
      track,
      dailyMinutes,
      targetBand: hasTarget ? targetBand : null,
      examDate: examDate || null,
      language,
      audioStorage,
      onboarded: true,
    });
    navigate('/today');
  };

  return (
    <div className="nb-onboard-wrap">
      <div className="nb-onboard-card nb-stack-lg">
        <div className="nb-row-between">
          <BrandMark size={30} showWordmark showTagline />
          <div className="nb-row"><Badge tone="neutral" className="nb-tabular">Step {step} of 3</Badge><Button variant="ghost" size="sm" onClick={signOut}>Sign out</Button></div>
        </div>

        <div className="nb-progress-track" aria-hidden="true">
          <div className="nb-progress-fill" style={{ width: `${(step / 3) * 100}%` }} />
        </div>

        <Card className="nb-stack-lg" style={{ padding: 26 }}>
          {step === 1 && (
            <>
              <div className="nb-stack-sm">
                <h1>Choose your IELTS track</h1>
                <p style={{ color: 'var(--nb-muted)', fontSize: '0.94rem' }}>
                  Listening and Speaking are the same. Reading and Writing differ by track.
                </p>
              </div>

              <div className="nb-choice-grid">
                <button
                  type="button"
                  className="nb-choice-btn"
                  aria-pressed={track === 'academic'}
                  onClick={() => setTrack('academic')}
                  style={{ alignItems: 'center', textAlign: 'center', padding: 18 }}
                >
                  <img
                    src={ASSETS_3D.reading}
                    alt=""
                    width={52}
                    height={52}
                    style={{ width: 52, height: 52, objectFit: 'contain' }}
                  />
                  <strong>Academic</strong>
                  <span style={{ fontSize: '0.82rem', color: 'var(--nb-muted)' }}>
                    Higher education &amp; professional registration.
                  </span>
                </button>

                <button
                  type="button"
                  className="nb-choice-btn"
                  aria-pressed={track === 'general_training'}
                  onClick={() => setTrack('general_training')}
                  style={{ alignItems: 'center', textAlign: 'center', padding: 18 }}
                >
                  <img
                    src={ASSETS_3D.writing}
                    alt=""
                    width={52}
                    height={52}
                    style={{ width: 52, height: 52, objectFit: 'contain' }}
                  />
                  <strong>General Training</strong>
                  <span style={{ fontSize: '0.82rem', color: 'var(--nb-muted)' }}>
                    Work, migration &amp; everyday English.
                  </span>
                </button>
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <div className="nb-stack-sm">
                <h1>Your goal &amp; daily study time</h1>
                <p className="nb-bn" lang="bn" style={{ color: 'var(--nb-muted)', fontSize: '0.9rem' }}>
                  লক্ষ্য ও সময় যেকোনো সময় পরিবর্তন করতে পারবেন—কোনো দিন মিস হলে প্ল্যান নিজেই ঠিক হবে।
                </p>
              </div>

              {/* Target band stepper */}
              <div className="nb-stack-sm">
                <div className="nb-row-between">
                  <span style={{ fontSize: '0.86rem', fontWeight: 600 }}>Target band (optional)</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setHasTarget((v) => !v)}
                  >
                    {hasTarget ? 'Skip target' : 'Set target'}
                  </Button>
                </div>
                {hasTarget && (
                  <div
                    className="nb-row-between"
                    style={{
                      padding: '8px 12px',
                      border: '1px solid var(--nb-border)',
                      borderRadius: 'var(--nb-radius-md)',
                      background: 'var(--nb-surface-muted)',
                    }}
                  >
                    <Button
                      variant="secondary"
                      size="sm"
                      aria-label="Decrease target band"
                      onClick={() => stepBand(-0.5)}
                    >
                      <Minus size={15} />
                    </Button>
                    <span className="nb-tabular" style={{ fontSize: '1.5rem', fontWeight: 800 }}>
                      {targetBand.toFixed(1)}
                    </span>
                    <Button
                      variant="secondary"
                      size="sm"
                      aria-label="Increase target band"
                      onClick={() => stepBand(0.5)}
                    >
                      <Plus size={15} />
                    </Button>
                  </div>
                )}
              </div>

              <div className="nb-stack-sm">
                <span style={{ fontSize: '0.86rem', fontWeight: 600 }}>Daily study time</span>
                <div className="nb-choice-grid">
                  {([15, 30, 45, 60] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      className="nb-choice-btn"
                      aria-pressed={dailyMinutes === m}
                      onClick={() => setDailyMinutes(m)}
                    >
                      <strong className="nb-tabular">{m} min / day</strong>
                      <span style={{ fontSize: '0.78rem', color: 'var(--nb-muted)' }}>
                        {m === 15
                          ? 'Quick habit'
                          : m === 30
                            ? 'Balanced pace'
                            : m === 45
                              ? 'Focused prep'
                              : 'Intensive'}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              <label className="nb-stack-sm">
                <span style={{ fontSize: '0.86rem', fontWeight: 600 }}>Exam date (optional)</span>
                <input
                  type="date"
                  className="nb-text-input"
                  value={examDate}
                  onChange={(e) => setExamDate(e.target.value)}
                />
              </label>
            </>
          )}

          {step === 3 && (
            <>
              <div className="nb-stack-sm">
                <h1>Language &amp; recording privacy</h1>
                <p style={{ color: 'var(--nb-muted)', fontSize: '0.94rem' }}>
                  Exam prompts stay in English. Choose explanation language and Speaking audio
                  privacy.
                </p>
              </div>

              <div className="nb-stack-sm">
                <span style={{ fontSize: '0.86rem', fontWeight: 600 }}>Explanation language</span>
                <div className="nb-choice-grid">
                  <button
                    type="button"
                    className="nb-choice-btn"
                    aria-pressed={language === 'bilingual'}
                    onClick={() => setLanguage('bilingual')}
                  >
                    <strong>EN + বাংলা</strong>
                    <span className="nb-bn" lang="bn" style={{ fontSize: '0.8rem', color: 'var(--nb-muted)' }}>
                      ইংরেজি প্রশ্ন ও সহজ বাংলা ব্যাখ্যা।
                    </span>
                  </button>
                  <button
                    type="button"
                    className="nb-choice-btn"
                    aria-pressed={language === 'en'}
                    onClick={() => setLanguage('en')}
                  >
                    <strong>English Only</strong>
                    <span style={{ fontSize: '0.8rem', color: 'var(--nb-muted)' }}>
                      Full English explanations.
                    </span>
                  </button>
                </div>
              </div>

              <div className="nb-stack-sm">
                <span style={{ fontSize: '0.86rem', fontWeight: 600 }}>Speaking audio privacy</span>
                <div className="nb-choice-grid">
                  <button
                    type="button"
                    className="nb-choice-btn"
                    aria-pressed={audioStorage === 'local_only'}
                    onClick={() => setAudioStorage('local_only')}
                  >
                    <strong>Local device only</strong>
                    <span style={{ fontSize: '0.8rem', color: 'var(--nb-muted)' }}>
                      Recordings stay only on your device.
                    </span>
                  </button>
                  <button
                    type="button"
                    className="nb-choice-btn"
                    aria-pressed={audioStorage === 'cloud_opt_in'}
                    onClick={() => setAudioStorage('cloud_opt_in')}
                  >
                    <strong>Private cloud sync</strong>
                    <span style={{ fontSize: '0.8rem', color: 'var(--nb-muted)' }}>
                      Opt-in private Supabase storage later.
                    </span>
                  </button>
                </div>
              </div>
            </>
          )}

          <div className="nb-row-between" style={{ paddingTop: 6 }}>
            <Button
              variant="ghost"
              disabled={step === 1}
              onClick={() => setStep((s) => Math.max(1, s - 1))}
            >
              <ArrowLeft size={16} /> Back
            </Button>

            {step < 3 ? (
              <Button variant="primary" onClick={() => setStep((s) => s + 1)}>
                Continue <ArrowRight size={16} />
              </Button>
            ) : (
              <Button variant="primary" onClick={finish}>
                <Check size={16} /> Go to Today
              </Button>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
};
