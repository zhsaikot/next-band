import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import type { AudioStorageMode, ExamTrack, LanguagePreference } from '@nextband/domain';
import { Badge, BrandMark, Button, Card } from '@nextband/ui';
import { useAppStore } from '../../app/store.tsx';

export const OnboardingPage: React.FC = () => {
  const navigate = useNavigate();
  const { profile, updateProfile } = useAppStore();
  const [step, setStep] = useState(1);

  const [track, setTrack] = useState<ExamTrack>(profile.track);
  const [dailyMinutes, setDailyMinutes] = useState<15 | 30 | 45 | 60>(profile.dailyMinutes);
  const [targetBand, setTargetBand] = useState<string>(
    profile.targetBand ? String(profile.targetBand) : '',
  );
  const [examDate, setExamDate] = useState<string>(profile.examDate ?? '');
  const [language, setLanguage] = useState<LanguagePreference>(profile.language);
  const [audioStorage, setAudioStorage] = useState<AudioStorageMode>(profile.audioStorage);

  const finish = () => {
    updateProfile({
      track,
      dailyMinutes,
      targetBand: targetBand ? Number(targetBand) : null,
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
          <BrandMark size={30} showWordmark />
          <Badge tone="neutral" className="nb-tabular">
            Step {step} of 3
          </Badge>
        </div>

        <div className="nb-progress-track" aria-hidden="true">
          <div className="nb-progress-fill" style={{ width: `${(step / 3) * 100}%` }} />
        </div>

        <Card className="nb-stack-lg">
          {step === 1 && (
            <>
              <div className="nb-stack" style={{ gap: 6 }}>
                <h1>Which IELTS track are you preparing for?</h1>
                <p className="nb-bn" lang="bn" style={{ color: 'var(--nb-muted)' }}>
                  Listening ও Speaking একই; শুধু Reading ও Writing আলাদা হয়।
                </p>
              </div>

              <div className="nb-choice-grid">
                <button
                  type="button"
                  className="nb-choice-btn"
                  aria-pressed={track === 'academic'}
                  onClick={() => setTrack('academic')}
                >
                  <strong>Academic</strong>
                  <span style={{ fontSize: '0.84rem', color: 'var(--nb-muted)' }}>
                    University admission, scholarships &amp; professional registration.
                  </span>
                </button>
                <button
                  type="button"
                  className="nb-choice-btn"
                  aria-pressed={track === 'general_training'}
                  onClick={() => setTrack('general_training')}
                >
                  <strong>General Training</strong>
                  <span style={{ fontSize: '0.84rem', color: 'var(--nb-muted)' }}>
                    Migration, work experience &amp; secondary training.
                  </span>
                </button>
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <div className="nb-stack" style={{ gap: 6 }}>
                <h1>Set your daily study pace</h1>
                <p className="nb-bn" lang="bn" style={{ color: 'var(--nb-muted)' }}>
                  প্রতিদিন বাস্তবসম্মত সময় বেছে নিন—কোনো দিন মিস হলে প্ল্যান নিজেই সমন্বয় হবে।
                </p>
              </div>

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
                    <span style={{ fontSize: '0.8rem', color: 'var(--nb-muted)' }}>
                      {m === 15
                        ? 'Busy workday'
                        : m === 30
                          ? 'Balanced habit'
                          : m === 45
                            ? 'Focused prep'
                            : 'Intensive'}
                    </span>
                  </button>
                ))}
              </div>

              <div className="nb-grid-2">
                <label className="nb-stack" style={{ gap: 6 }}>
                  <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>
                    Target Band (optional)
                  </span>
                  <select
                    className="nb-text-input"
                    value={targetBand}
                    onChange={(e) => setTargetBand(e.target.value)}
                  >
                    <option value="">Not decided yet</option>
                    {['6.0', '6.5', '7.0', '7.5', '8.0', '8.5'].map((b) => (
                      <option key={b} value={b}>
                        Band {b}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="nb-stack" style={{ gap: 6 }}>
                  <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>
                    Exam Date (optional)
                  </span>
                  <input
                    type="date"
                    className="nb-text-input"
                    value={examDate}
                    onChange={(e) => setExamDate(e.target.value)}
                  />
                </label>
              </div>
            </>
          )}

          {step === 3 && (
            <>
              <div className="nb-stack" style={{ gap: 6 }}>
                <h1>Language &amp; recording privacy</h1>
                <p style={{ color: 'var(--nb-muted)' }}>
                  Exam prompts are always in English. Choose how you want explanations and
                  future Speaking recordings handled.
                </p>
              </div>

              <div className="nb-stack" style={{ gap: 10 }}>
                <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>Explanation Language</span>
                <div className="nb-choice-grid">
                  <button
                    type="button"
                    className="nb-choice-btn"
                    aria-pressed={language === 'bilingual'}
                    onClick={() => setLanguage('bilingual')}
                  >
                    <strong>EN + বাংলা (Recommended)</strong>
                    <span className="nb-bn" lang="bn" style={{ fontSize: '0.82rem', color: 'var(--nb-muted)' }}>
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
                    <span style={{ fontSize: '0.82rem', color: 'var(--nb-muted)' }}>
                      Full immersion explanations.
                    </span>
                  </button>
                </div>
              </div>

              <div className="nb-stack" style={{ gap: 10 }}>
                <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>Speaking Audio Privacy</span>
                <div className="nb-choice-grid">
                  <button
                    type="button"
                    className="nb-choice-btn"
                    aria-pressed={audioStorage === 'local_only'}
                    onClick={() => setAudioStorage('local_only')}
                  >
                    <strong>Local device only</strong>
                    <span style={{ fontSize: '0.82rem', color: 'var(--nb-muted)' }}>
                      Stays inside your browser, zero cloud upload.
                    </span>
                  </button>
                  <button
                    type="button"
                    className="nb-choice-btn"
                    aria-pressed={audioStorage === 'cloud_opt_in'}
                    onClick={() => setAudioStorage('cloud_opt_in')}
                  >
                    <strong>Private cloud sync</strong>
                    <span style={{ fontSize: '0.82rem', color: 'var(--nb-muted)' }}>
                      Opt-in private storage when Supabase is connected.
                    </span>
                  </button>
                </div>
              </div>
            </>
          )}

          <div className="nb-row-between" style={{ paddingTop: 8 }}>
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
                <Check size={16} /> Go to Today&apos;s Plan
              </Button>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
};
