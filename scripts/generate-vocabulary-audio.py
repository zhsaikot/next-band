"""Generate offline UK word and example audio sprites, with sample-aligned offsets.
Requirements: piper-tts, numpy, ffmpeg; set VOICE_DIR to the licensed cori medium
model folder. Input vocabularyDetails.json is checked against the vocabulary bank
by the unit tests. No learner data, network API, or credentials are used.
"""
import json, os, pathlib, tempfile, subprocess, wave
import numpy as np
from piper_tts import PiperVoice, SynthesisConfig
ROOT = pathlib.Path(__file__).resolve().parents[1] / 'apps/web'
import argparse
parser=argparse.ArgumentParser();parser.add_argument('--append-daily',action='store_true');args=parser.parse_args()
details = json.loads((ROOT/'src/fixtures'/('dailyVocabulary.json' if args.append_daily else 'vocabularyDetails.json')).read_text())
model = pathlib.Path(os.environ.get('VOICE_DIR','/tmp/nb-vocab-model'))/'en_GB-cori-medium.onnx'
voice = PiperVoice.load(model)
rate = voice.config.sample_rate
assert rate == 22050
out = ROOT/'public/vocabulary'
out.mkdir(parents=True,exist_ok=True)
manifest = json.loads((ROOT/'src/fixtures/vocabularyAudio.json').read_text()) if args.append_daily else {}
def synth(text):
    chunks = [c.audio_int16_array for c in voice.synthesize(text, syn_config=SynthesisConfig(length_scale=1.08,noise_scale=.4,noise_w_scale=.3))]
    y = np.concatenate(chunks)
    return np.clip(y.astype(np.float32)*.9,-32767,32767).astype(np.int16)
group = 12 if args.append_daily else 5
for i in range(0,len(details),group):
    file = f'uk-daily-{i//group+1:02}.mp3' if args.append_daily else f'uk-{i//group+1:02}.mp3'; parts=[]; pos=0
    for row in details[i:i+group]:
        rec={'file':file}
        for name,text in [('word',row.get('wordAudioText',row['word'])),('example',row['exampleEn'])]:
            # Pads are part of the clip; full silence between clips prevents bleed
            # even with MP3 encoder priming / device resampling.
            y=synth(text)
            clip=np.concatenate([np.zeros(int(rate*.14),np.int16),y,np.zeros(int(rate*.18),np.int16)])
            rec[name]={'start':round(pos/rate,5),'duration':round(len(clip)/rate,5)}
            parts.append(clip); pos+=len(clip)
            gap=np.zeros(int(rate*.33),np.int16);parts.append(gap);pos+=len(gap)
        manifest[row['id']]=rec
    with tempfile.NamedTemporaryFile(suffix='.wav') as wavpath:
        with wave.open(wavpath.name,'wb') as w:
            w.setparams((1,2,rate,0,'NONE','not compressed'));w.writeframes(np.concatenate(parts).tobytes())
        subprocess.run(['ffmpeg','-y','-v','error','-i',wavpath.name,'-af','loudnorm=I=-19:TP=-2:LRA=7','-ar','24000','-ac','1','-b:a','40k',str(out/file)],check=True)
    print(file, round(pos/rate,2), (out/file).stat().st_size,flush=True)
(ROOT/'src/fixtures/vocabularyAudio.json').write_text(json.dumps(manifest,indent=2)+'\n')
