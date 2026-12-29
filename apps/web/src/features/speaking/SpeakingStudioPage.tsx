import React, { useEffect, useRef, useState } from 'react';
import { Mic, Square, Trash2 } from 'lucide-react';
import { Badge, Button, Card, SegmentedControl } from '@nextband/ui';
import { ASSETS_3D } from '../../assets/3d/index.ts';
import { SPEAKING_SETS } from '../../fixtures/trainingContent.ts';
import { useSearchParams } from 'react-router-dom';
import { useAppStore } from '../../app/store.tsx';

export const SpeakingStudioPage: React.FC = () => {
  const { incrementSpeakingSessions,speakingCompletedIds } = useAppStore();
  const [params,setParams]=useSearchParams();
  const chosen=SPEAKING_SETS.find(s=>s.id===params.get('set'))??SPEAKING_SETS.find(s=>!speakingCompletedIds.includes(s.id))??SPEAKING_SETS[0];
  const SPEAKING_PROMPTS=chosen;
  const [part, setPart] = useState<'part1' | 'part2' | 'part3'>('part2');
  const [isRecording, setIsRecording] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [seconds, setSeconds] = useState(0);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const streamRef=useRef<MediaStream|null>(null);
  const mounted=useRef(true);
  const startMs=useRef(0);
  const urlRef=useRef<string|null>(null);
  const pending=useRef(false);
  useEffect(()=>{mounted.current=true;return()=>{mounted.current=false;const recorder=recorderRef.current;if(recorder&&recorder.state!=='inactive'){recorder.onstop=null;recorder.stop();}streamRef.current?.getTracks().forEach(t=>t.stop());if(urlRef.current)URL.revokeObjectURL(urlRef.current);};},[]);

  useEffect(() => {
    if (!isRecording) return;
    const id = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [isRecording]);

  const startRecording = async () => {
    if(pending.current||isRecording)return;
    setErrorMsg(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setErrorMsg('Microphone recording is not supported in this browser context.');
      return;
    }
    pending.current=true;
    try {
      const promptId=chosen.id;
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if(!mounted.current){stream.getTracks().forEach(t=>t.stop());return;}
      streamRef.current=stream;
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || 'audio/webm' });
        if(!mounted.current){stream.getTracks().forEach(t=>t.stop());return;}
        if(urlRef.current)URL.revokeObjectURL(urlRef.current);
        urlRef.current=URL.createObjectURL(blob);setAudioUrl(urlRef.current);
        stream.getTracks().forEach((t) => t.stop());
        if(blob.size>0){setParams({set:promptId},{replace:true});incrementSpeakingSessions(Math.max(1,Math.round((Date.now()-startMs.current)/60000)),promptId);}
        setIsRecording(false);
      };
      recorder.onerror=()=>{stream.getTracks().forEach(t=>t.stop());if(mounted.current){setIsRecording(false);setErrorMsg("Recording was interrupted. Please try again.");}};
      recorderRef.current = recorder;
      setSeconds(0);
      startMs.current=Date.now();
      recorder.start();
      setIsRecording(true);
    } catch {
      streamRef.current?.getTracks().forEach(t=>t.stop());
      if(mounted.current)setErrorMsg('Microphone permission was denied or recording unavailable. You can still practise aloud.');
    } finally {pending.current=false;}
  };

  const stopRecording = () => {
    if(recorderRef.current?.state==="recording")recorderRef.current.stop();
  };

  const clearRecording = () => {
    if(urlRef.current)URL.revokeObjectURL(urlRef.current);urlRef.current=null;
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
            Recording is temporary on this device and is not uploaded.
          </p>
        </div>
        <img src={ASSETS_3D.speaking} alt="" width={100} height={100} className="nb-hero-art-sm" />
      </section>

      <label className="nb-stack-sm"><span>Choose a topic ({SPEAKING_SETS.length} sets)</span><select className="nb-text-input" aria-label="Speaking topic" value={chosen.id} disabled={isRecording} onChange={e=>{if(pending.current)return;clearRecording();setParams({set:e.target.value});}}>{SPEAKING_SETS.map(s=><option key={s.id} value={s.id}>{speakingCompletedIds.includes(s.id)?'Seen · ':'New · '}{s.title}</option>)}</select></label>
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

          {!isRecording&&<Button variant="secondary" size="sm" disabled={speakingCompletedIds.includes(chosen.id)} onClick={()=>{setParams({set:chosen.id},{replace:true});incrementSpeakingSessions(1,chosen.id);}}>Mark spoken practice complete</Button>}
          <p className="nb-disclaimer">
            No pronunciation band is estimated from text transcripts. Review your replay for
            fluency, vocabulary, grammar, and intelligibility.
          </p>
        </Card>
      </div>
    </div>
  );
};
