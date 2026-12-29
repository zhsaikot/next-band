import React, { useEffect, useRef, useState } from 'react';
import { Mic, Square, Trash2 } from 'lucide-react';
import { Badge, Button, Card, SegmentedControl } from '@nextband/ui';
import { ASSETS_3D } from '../../assets/3d/index.ts';
import { SPEAKING_PROMPTS } from '../../fixtures/studiosSlice.ts';
import { useAppStore } from '../../app/store.tsx';

export const SpeakingStudioPage: React.FC = () => {
  const { incrementSpeakingSessions, profile } = useAppStore();
  const [part, setPart] = useState<'part1' | 'part2' | 'part3'>('part2');
  const [isRecording, setIsRecording] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [seconds, setSeconds] = useState(0);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  useEffect(() => {
    if (!isRecording) return;
    const id = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [isRecording]);

  const startRecording = async () => {
    setErrorMsg(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setErrorMsg('Microphone recording is not supported in this browser context.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || 'audio/webm' });
        if (audioUrl) URL.revokeObjectURL(audioUrl);
        setAudioUrl(URL.createObjectURL(blob));
        stream.getTracks().forEach((t) => t.stop());
        incrementSpeakingSessions(Math.max(1, Math.round(seconds / 60)));
      };
      recorderRef.current = recorder;
      setSeconds(0);
      recorder.start();
      setIsRecording(true);
    } catch {
      setErrorMsg('Microphone permission was denied. You can still practice aloud using the timers below.');
    }
  };

  const stopRecording = () => {
    recorderRef.current?.stop();
    setIsRecording(false);
  };

  const clearRecording = () => {
    if (audioUrl) URL.revokeObjectURL(audioUrl);
    setAudioUrl(null);
    setSeconds(0);
  };

  const formatTimer = (s: number) =>
    `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

  return (
    <div className="nb-stack-lg">
      {/* Banner (Board 07) */}
      <section className="nb-hero-banner nb-hero-banner-speaking" style={{ padding: '20px 26px' }}>
        <div className="nb-stack-sm" style={{ gap: 4 }}>
          <Badge tone="skill-speaking" style={{ alignSelf: 'flex-start' }}>
            Speaking Studio · Local-first privacy
          </Badge>
          <h1 style={{ fontSize: '1.5rem' }}>Speaking Studio</h1>
          <p style={{ fontSize: '0.9rem', color: 'var(--nb-muted)' }}>
            Practice IELTS-style prompts with real mic recording and honest self-review.
            Recordings stay {profile.audioStorage === 'local_only' ? 'only on this device' : 'private'}.
          </p>
        </div>
        <img src={ASSETS_3D.speaking} alt="" width={100} height={100} className="nb-hero-art-sm" />
      </section>

      <SegmentedControl
        ariaLabel="Speaking test part"
        value={part}
        onChange={setPart}
        options={[
          { value: 'part1', label: 'Part 1' },
          { value: 'part2', label: 'Part 2 Cue Card' },
          { value: 'part3', label: 'Part 3' },
        ]}
      />

      <div className="nb-grid-2" style={{ alignItems: 'start' }}>
        {/* Left: Prompt Card */}
        <Card className="nb-stack">
          <Badge tone="neutral" style={{ alignSelf: 'flex-start' }}>
            {part === 'part1'
              ? 'Part 1 · Familiar topics'
              : part === 'part2'
                ? 'Part 2 · Cue card'
                : 'Part 3 · Follow-up discussion'}
          </Badge>

          {part === 'part2' ? (
            <div className="nb-stack">
              <div
                style={{
                  padding: 18,
                  borderRadius: 'var(--nb-radius-md)',
                  background: 'var(--nb-surface-mint)',
                }}
              >
                <h2 style={{ fontSize: '1.2rem' }}>{SPEAKING_PROMPTS.part2.topic}</h2>
              </div>
              <div className="nb-stack-sm">
                <strong style={{ fontSize: '0.9rem' }}>You should say:</strong>
                <ul style={{ margin: 0, paddingLeft: 20, color: 'var(--nb-ink-secondary)' }}>
                  {SPEAKING_PROMPTS.part2.bullets.map((b) => (
                    <li key={b} style={{ marginBottom: 6 }}>
                      {b}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ) : (
            <div className="nb-stack-sm" style={{ gap: 10 }}>
              {(part === 'part1' ? SPEAKING_PROMPTS.part1 : SPEAKING_PROMPTS.part3).map((q, idx) => (
                <div
                  key={q}
                  style={{
                    padding: 14,
                    borderRadius: 'var(--nb-radius-md)',
                    background: 'var(--nb-surface-muted)',
                    fontWeight: 600,
                  }}
                >
                  {idx + 1}. {q}
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Right: Recorder */}
        <Card className="nb-stack" style={{ alignItems: 'center', textAlign: 'center' }}>
          <h2>{isRecording ? 'Recording...' : audioUrl ? 'Recording ready' : 'Ready to record'}</h2>
          <div className="nb-row" style={{ gap: 12, width: '100%', justifyContent: 'center' }}>
            <div
              style={{
                flex: 1,
                padding: '10px 14px',
                borderRadius: 12,
                background: 'var(--nb-skill-listening-bg)',
              }}
            >
              <div style={{ fontSize: '0.75rem', color: 'var(--nb-muted)' }}>Prep target</div>
              <strong className="nb-tabular" style={{ fontSize: '1.15rem' }}>
                01:00
              </strong>
            </div>
            <div
              style={{
                flex: 1,
                padding: '10px 14px',
                borderRadius: 12,
                background: 'var(--nb-skill-speaking-bg)',
              }}
            >
              <div style={{ fontSize: '0.75rem', color: 'var(--nb-muted)' }}>Speaking time</div>
              <strong className="nb-tabular" style={{ fontSize: '1.15rem' }}>
                {isRecording || audioUrl ? formatTimer(seconds) : '02:00'}
              </strong>
            </div>
          </div>

          <button
            type="button"
            onClick={isRecording ? stopRecording : startRecording}
            aria-label={isRecording ? 'Stop recording' : 'Start recording'}
            style={{
              width: 80,
              height: 80,
              borderRadius: '50%',
              border: 'none',
              background: isRecording ? 'var(--nb-danger)' : 'var(--nb-primary)',
              color: '#FFFFFF',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              boxShadow: 'var(--nb-shadow-md)',
              marginTop: 6,
            }}
          >
            {isRecording ? <Square size={26} /> : <Mic size={30} />}
          </button>

          <span style={{ fontSize: '0.86rem', color: 'var(--nb-muted)' }}>
            {isRecording ? 'Tap to stop recording' : 'Tap microphone to start recording'}
          </span>

          {errorMsg && (
            <Badge tone="warning" style={{ whiteSpace: 'normal', textAlign: 'left', padding: '8px 12px' }}>
              {errorMsg}
            </Badge>
          )}

          {audioUrl && (
            <div className="nb-stack-sm" style={{ width: '100%' }}>
              <audio controls src={audioUrl} style={{ width: '100%' }} />
              <Button variant="ghost" size="sm" onClick={clearRecording} style={{ alignSelf: 'center' }}>
                <Trash2 size={14} /> Delete recording
              </Button>
            </div>
          )}

          <p className="nb-disclaimer">
            No pronunciation band is estimated from text transcripts. Review your replay for
            fluency, vocabulary, grammar, and intelligibility.
          </p>
        </Card>
      </div>
    </div>
  );
};
