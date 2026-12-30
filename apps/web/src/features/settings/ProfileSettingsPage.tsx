import { PwaInstallPanel } from '../../pwa/PwaProvider.tsx';
import React, { useRef, useState } from 'react';
import { Link,useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Camera,
  Download,
  Moon,
  RotateCcw,
  ShieldCheck,
  Sun,
  Trash2,
} from 'lucide-react';
import type { AudioStorageMode, ExamTrack, LanguagePreference } from '@nextband/domain';
import { Badge, Button, Card } from '@nextband/ui';
import { useAppStore } from '../../app/store.tsx';
import { useAuth } from '../../app/auth.tsx';

const AVATAR_SWATCHES = ['#065D55', '#18578E', '#59429C', '#985020', '#344054'];

export const ProfileSettingsPage: React.FC = () => {
  const {
    profile,
    updateProfile,
    attempts,
    completedLessonIds,
    reviewItems,
    exportDataJson,
    resetDemoData,
  } = useAppStore();

  const [avatarError, setAvatarError] = useState<string | null>(null);
  const [resetStatus,setResetStatus]=useState('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const initials =
    profile.displayName
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? '')
      .join('') || 'NB';

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    setAvatarError(null);
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setAvatarError('Please select a valid image file (PNG, JPG, or WebP).');
      return;
    }
    if (file.size > 400_000) {
      setAvatarError('Image must be under 400 KB for local browser storage.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        updateProfile({ avatarDataUrl: reader.result });
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleExport = () => {
    const blob = new Blob([exportDataJson()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'nextband-study-export.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const {account,signOut}=useAuth();
  const navigate=useNavigate();

  return (
    <div className="nb-stack-lg" style={{ maxWidth: 780 }}>
      <div className="nb-row-between">
        <div className="nb-stack-sm" style={{ gap: 4 }}>
          <Link to="/profile" className="nb-btn nb-btn-ghost nb-btn-sm" style={{ alignSelf: 'flex-start', paddingLeft: 0 }}>
            <ArrowLeft size={15} /> Back to Student Hub
          </Link>
          <h1>Settings</h1>
          <p style={{ color: 'var(--nb-muted)', fontSize: '0.92rem' }}>
            Organize your account details, study preferences, language, appearance, accessibility,
            and privacy controls.
          </p>
        </div>
      </div>

      <PwaInstallPanel />

      {/* 1. Personal Account */}
      <Card className="nb-stack">
        <div className="nb-row-between">
          <h2>Personal Account</h2>
          <Badge tone="neutral">Local demo workspace</Badge>
        </div>

        <div className="nb-row" style={{ gap: 16 }}>
          {profile.avatarDataUrl ? (
            <img
              src={profile.avatarDataUrl}
              alt={`${profile.displayName} avatar`}
              className="nb-avatar-img"
              style={{ width: 64, height: 64 }}
            />
          ) : (
            <div
              className="nb-avatar-fallback"
              style={{
                width: 64,
                height: 64,
                fontSize: '1.35rem',
                background: profile.avatarColor ?? '#065D55',
              }}
              aria-hidden="true"
            >
              {initials}
            </div>
          )}

          <div className="nb-stack-sm" style={{ gap: 6 }}>
            <div className="nb-row" style={{ gap: 8 }}>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleAvatarUpload}
                style={{ display: 'none' }}
              />
              <Button
                variant="secondary"
                size="sm"
                onClick={() => fileInputRef.current?.click()}
              >
                <Camera size={14} /> Upload photo
              </Button>
              {profile.avatarDataUrl && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => updateProfile({ avatarDataUrl: null })}
                >
                  <Trash2 size={14} /> Remove photo
                </Button>
              )}
            </div>
            <div className="nb-row" style={{ gap: 6 }}>
              {AVATAR_SWATCHES.map((swatch) => (
                <button
                  key={swatch}
                  type="button"
                  className="nb-swatch-btn"
                  style={{
                    background: swatch,
                    outline: (profile.avatarColor ?? '#065D55') === swatch ? '2.5px solid var(--nb-accent)' : 'none',
                    outlineOffset: 2,
                  }}
                  aria-label={`Set avatar color ${swatch}`}
                  aria-pressed={(profile.avatarColor ?? '#065D55') === swatch}
                  onClick={() => updateProfile({ avatarColor: swatch })}
                />
              ))}
            </div>
          </div>
        </div>

        {avatarError && (
          <Badge tone="warning" style={{ alignSelf: 'flex-start' }}>
            {avatarError}
          </Badge>
        )}

        <div className="nb-grid-2">
          <label className="nb-stack-sm" style={{ gap: 5 }}>
            <span style={{ fontSize: '0.84rem', fontWeight: 600 }}>Display Name</span>
            <input
              type="text"
              className="nb-text-input"
              value={profile.displayName}
              maxLength={50}
              onChange={(e) => updateProfile({ displayName: e.target.value })}
            />
          </label>

          <label className="nb-stack-sm" style={{ gap: 5 }}>
            <span style={{ fontSize: '0.84rem', fontWeight: 600 }}>Location (optional)</span>
            <input
              type="text"
              className="nb-text-input"
              value={profile.location ?? ''}
              maxLength={50}
              placeholder="e.g., Dhaka, Bangladesh"
              onChange={(e) => updateProfile({ location: e.target.value })}
            />
          </label>
        </div>

        <label className="nb-stack-sm" style={{ gap: 5 }}>
          <span style={{ fontSize: '0.84rem', fontWeight: 600 }}>Study Focus Bio (optional)</span>
          <input
            type="text"
            className="nb-text-input"
            value={profile.bio ?? ''}
            maxLength={100}
            placeholder="e.g., Targeting Academic Band 7.0 for university admission"
            onChange={(e) => updateProfile({ bio: e.target.value })}
          />
        </label>

        <div className="nb-auth-account-summary">
          <div><strong>Signed in as</strong><p style={{overflowWrap:'anywhere'}}>{account?.email}</p><small>Local demo account · no cloud sync</small></div>
          <Button variant="secondary" onClick={()=>{signOut();navigate('/login',{replace:true});}}>Sign out</Button>
        </div>
        <p className="nb-disclaimer">Your current learner's drafts, results and review records are stored separately on this device. This is a local demo, not server-side access control. Export a copy for your records. This demo cannot restore that file yet; keep this browser’s site data.</p>
      </Card>

      {/* 2. Study Preferences */}
      <Card className="nb-stack">
        <h2>Study Preferences</h2>
        <div className="nb-grid-2">
          <label className="nb-stack-sm" style={{ gap: 5 }}>
            <span style={{ fontSize: '0.84rem', fontWeight: 600 }}>Exam Track</span>
            <select
              className="nb-text-input"
              value={profile.track}
              onChange={(e) =>
                updateProfile({ track: e.target.value as ExamTrack })
              }
            >
              <option value="academic">Academic</option>
              <option value="general_training">General Training</option>
            </select>
          </label>

          <label className="nb-stack-sm" style={{ gap: 5 }}>
            <span style={{ fontSize: '0.84rem', fontWeight: 600 }}>Daily Goal</span>
            <select
              className="nb-text-input"
              value={profile.dailyMinutes}
              onChange={(e) =>
                updateProfile({
                  dailyMinutes: Number(e.target.value) as 15 | 30 | 45 | 60,
                })
              }
            >
              <option value={15}>15 min / day</option>
              <option value={30}>30 min / day</option>
              <option value={45}>45 min / day</option>
              <option value={60}>60 min / day</option>
            </select>
          </label>

          <label className="nb-stack-sm" style={{ gap: 5 }}>
            <span style={{ fontSize: '0.84rem', fontWeight: 600 }}>Target Band (optional)</span>
            <select
              className="nb-text-input"
              value={profile.targetBand ?? ''}
              onChange={(e) =>
                updateProfile({
                  targetBand: e.target.value ? Number(e.target.value) : null,
                })
              }
            >
              <option value="">Not set</option>
              {[5.0, 5.5, 6.0, 6.5, 7.0, 7.5, 8.0, 8.5, 9.0].map((b) => (
                <option key={b} value={b}>
                  Band {b.toFixed(1)}
                </option>
              ))}
            </select>
          </label>

          <label className="nb-stack-sm" style={{ gap: 5 }}>
            <span style={{ fontSize: '0.84rem', fontWeight: 600 }}>Exam Date (optional)</span>
            <input
              type="date"
              className="nb-text-input"
              value={profile.examDate ?? ''}
              onChange={(e) =>
                updateProfile({ examDate: e.target.value || null })
              }
            />
          </label>
        </div>
      </Card>

      {/* 3. Language */}
      <Card className="nb-stack">
        <h2>Language</h2>
        <div className="nb-choice-grid">
          <button
            type="button"
            className="nb-choice-btn"
            aria-pressed={profile.language !== 'en'}
            onClick={() => updateProfile({ language: 'bilingual' as LanguagePreference })}
          >
            <strong>EN + বাংলা (Bilingual)</strong>
            <span className="nb-bn" lang="bn" style={{ fontSize: '0.82rem', color: 'var(--nb-muted)' }}>
              ইংরেজি প্রশ্ন ও সহজ বাংলা ব্যাখ্যা একসাথে দেখুন।
            </span>
          </button>
          <button
            type="button"
            className="nb-choice-btn"
            aria-pressed={profile.language === 'en'}
            onClick={() => updateProfile({ language: 'en' as LanguagePreference })}
          >
            <strong>English Only</strong>
            <span style={{ fontSize: '0.82rem', color: 'var(--nb-muted)' }}>
              Full English explanations for exam immersion.
            </span>
          </button>
        </div>
      </Card>

      {/* 4. Appearance */}
      <Card className="nb-stack">
        <h2>Appearance</h2>
        <div className="nb-choice-grid">
          <button
            type="button"
            className="nb-choice-btn"
            aria-pressed={profile.theme === 'light'}
            onClick={() => updateProfile({ theme: 'light' })}
          >
            <span className="nb-row" style={{ gap: 6 }}>
              <Sun size={16} color="var(--nb-primary)" />
              <strong>Warm Light (Default)</strong>
            </span>
            <span style={{ fontSize: '0.82rem', color: 'var(--nb-muted)' }}>
              Clean alabaster &amp; teal palette optimized for daytime reading.
            </span>
          </button>
          <button
            type="button"
            className="nb-choice-btn"
            aria-pressed={profile.theme === 'dark'}
            onClick={() => updateProfile({ theme: 'dark' })}
          >
            <span className="nb-row" style={{ gap: 6 }}>
              <Moon size={16} color="var(--nb-primary)" />
              <strong>Calm Dark</strong>
            </span>
            <span style={{ fontSize: '0.82rem', color: 'var(--nb-muted)' }}>
              Low-glare slate surface for late-night practice sessions.
            </span>
          </button>
        </div>
      </Card>

      {/* 5. Accessibility */}
      <Card className="nb-stack">
        <h2>Accessibility</h2>
        <label className="nb-stack-sm" style={{ gap: 6 }}>
          <span className="nb-tabular" style={{ fontSize: '0.86rem', fontWeight: 600 }}>
            Passage Text Zoom ({Math.round(profile.textScale * 100)}%)
          </span>
          <input
            type="range"
            min="0.9"
            max="1.3"
            step="0.05"
            value={profile.textScale}
            onChange={(e) => updateProfile({ textScale: Number(e.target.value) })}
          />
        </label>

        <div className="nb-evidence-quote nb-passage-text" style={{ margin: 0 }}>
          Sample passage line: &ldquo;Consistent reading practice builds speed, comprehension,
          and confidence with paraphrases.&rdquo;
        </div>

        <label className="nb-option-row" style={{ alignItems: 'center' }}>
          <input
            type="checkbox"
            checked={profile.lowDataMode}
            onChange={(e) => updateProfile({ lowDataMode: e.target.checked })}
          />
          <div>
            <strong style={{ display: 'block', fontSize: '0.9rem' }}>Low-data mode</strong>
            <span style={{ fontSize: '0.8rem', color: 'var(--nb-muted)' }}>
              Prefer lightweight WebP assets and 48–64 kbps speech audio when audio modules are added.
            </span>
          </div>
        </label>
      </Card>

      {/* 6. Data & Privacy */}
      <Card className="nb-stack">
        <div className="nb-row-between">
          <div className="nb-row" style={{ gap: 8 }}>
            <ShieldCheck size={18} color="var(--nb-primary)" />
            <h2>Data &amp; Privacy</h2>
          </div>
          <Badge tone="neutral" className="nb-tabular">
            {attempts.length} attempt{attempts.length === 1 ? '' : 's'} · {completedLessonIds.length} lesson{completedLessonIds.length === 1 ? '' : 's'} · {reviewItems.length} review item{reviewItems.length === 1 ? '' : 's'}
          </Badge>
        </div>

        <label className="nb-stack-sm" style={{ gap: 5 }}>
          <span style={{ fontSize: '0.84rem', fontWeight: 600 }}>Speaking Audio Privacy</span>
          <select
            className="nb-text-input"
            value={profile.audioStorage}
            onChange={(e) =>
              updateProfile({ audioStorage: e.target.value as AudioStorageMode })
            }
          >
            <option value="local_only">Local device only (never uploaded)</option>
            <option value="cloud_opt_in">Private cloud sync (opt-in once Supabase connects)</option>
          </select>
        </label>

        <p style={{ fontSize: '0.88rem', color: 'var(--nb-muted)' }}>
          Study progress and written responses stay in this browser&apos;s local storage. Saved full-mock voice recordings are stored separately on this device. JSON export includes the learner’s text records, not audio or a restorable backup. Resetting removes only this learner’s study data and recordings; shared downloaded study materials remain.
        </p>

        <div className="nb-row">
          <Button variant="secondary" onClick={handleExport}>
            <Download size={15} /> Export JSON
          </Button>
          <Button
            variant="ghost"
            onClick={() => {
              if (window.confirm('Reset only this learner’s local NextBand study progress and saved speaking recordings?')) {
                void resetDemoData().then(result=>setResetStatus(result.studyCleared?(result.audioCleared?'This learner’s local study data and recordings were reset.':'Study data was reset, but some local recordings could not be removed. Try the reset again.'):'Local data could not be reset. Try again.'));
              }
            }}
          >
            <RotateCcw size={15} /> Reset This Learner’s Data
          </Button>
        </div>
        {resetStatus&&<p role="status" style={{color:'var(--nb-muted)',fontSize:'.85rem'}}>{resetStatus}</p>}
      </Card>

      <p className="nb-disclaimer">
        NextBand — Your Next IELTS Band Starts Here. Independent English-learning and
        IELTS-style practice tool. Not affiliated with or endorsed by the IELTS Partners.
      </p>
    </div>
  );
};
