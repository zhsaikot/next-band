"""Render original Listening packs, synchronized speaker cues and answer evidence.
Install piper-tts==1.9.3, numpy, ffmpeg. Set VOICE_DIR to licensed Cori/Joe models.
The authored script is the only source; no external copyrighted recording or tests.
Use --pack 01 to render a pilot while another pack is authored."""
import argparse, hashlib, json, os, pathlib, subprocess, tempfile, wave
import numpy as np
from piper_tts import PiperVoice, SynthesisConfig
from piper_tts.config import PiperConfig
import onnxruntime
ROOT=pathlib.Path(__file__).resolve().parents[1]
WEB=ROOT/'apps/web'
out=WEB/'public/listening/full'
out.mkdir(parents=True,exist_ok=True)
parser=argparse.ArgumentParser()
parser.add_argument('--pack')
parser.add_argument('--part',type=int,choices=[1,2,3,4])
args=parser.parse_args()
voice_dir=pathlib.Path(os.environ.get('VOICE_DIR','/tmp/nb-listening-voices'))
def load_voice(path):
    # Bound CPU threads so concurrent rendering doesn't saturate the machine.
    opts=onnxruntime.SessionOptions()
    opts.intra_op_num_threads=2
    opts.inter_op_num_threads=1
    opts.add_session_config_entry('session.intra_op.allow_spinning','0')
    opts.add_session_config_entry('session.inter_op.allow_spinning','0')
    return PiperVoice(config=PiperConfig.from_dict(json.loads(pathlib.Path(str(path)+'.json').read_text())),session=onnxruntime.InferenceSession(str(path),sess_options=opts,providers=['CPUExecutionProvider']))
voices={k:load_voice(voice_dir/f) for k,f in [('A','en_GB-cori-medium.onnx'),('B','en_US-joe-medium.onnx')]}
rate=22050
assert all(v.config.sample_rate==rate for v in voices.values())
def timestamp(seconds):
    s=int(seconds)
    return f'{s//60:02}:{s%60:02}'
def render(pack):
    target=WEB/'src/fixtures'/f"{pack['id']}.json"
    meta=json.loads(target.read_text())['parts'] if args.part else []
    for number,part in enumerate(pack['parts'],1):
        if args.part and args.part!=number:continue
        filename=f"{pack['id']}-p{number}.mp3"
        chunks=[]; sample_count=0; cues=[]; questions=[]; keys=[]; paragraphs=[]
        def silence(seconds):
            nonlocal sample_count
            s=np.zeros(round(rate*seconds),dtype=np.int16)
            chunks.append(s);sample_count+=len(s)
        def utter(speaker,line):
            nonlocal sample_count
            start=sample_count/rate
            frames=np.concatenate([c.audio_int16_array for c in voices[speaker].synthesize(line,syn_config=SynthesisConfig(length_scale=1.16,noise_scale=.45,noise_w_scale=.32))])
            chunks.append(np.clip(frames.astype(np.float32)*.85,-32767,32767).astype(np.int16));sample_count+=len(frames)
            end=sample_count/rate
            cues.append({'start':round(start,3),'end':round(end,3),'speaker':speaker,'text':line})
            silence(.40)
            return start
        silence(.2)
        first=(number-1)*10+1
        last=number*10
        opening=f"Part {number}. You will hear {'a conversation' if number in (1,3) else 'a talk'} about {part['title'].lower()}. Take some time to look at questions {first} to {last if number==4 else first + 4}."
        utter('A' if number in (1,3) else 'B',opening)
        silence(45 if number==4 else 35)
        assert len(part['groups'])==10
        for i,g in enumerate(part['groups']):
            if i==5 and number!=4:
                utter('A' if number in (1,3) else 'B',f"Now look at questions {first+5} to {last}.")
                silence(30)
            matching=[(s,l) for s,l in g['speakerLines'] if g['evidence'] in l]
            assert len(matching)==1,(pack['id'],number,i,g['evidence'])
            recorded_time=None
            for sp,line in g['speakerLines']:
                start=utter(sp,line)
                if g['evidence'] in line: recorded_time=start
                paragraphs.append({'label':f'P{number} · {timestamp(start)}','text':f'Speaker {sp}: '+line})
            assert recorded_time is not None
            qid=f"{pack['id']}-q{first+i}"
            options=g.get('options')
            maxWords=g.get('maxWords',max(len(a.split()) for a in g['answers']))
            instruction=g.get('instruction',('Choose the location A–E on the map.' if g.get('tag')=='map_label' else 'Choose the matching option. Letters may be reused.' if g.get('tag')=='matching' else 'Choose one answer.') if options else f'NO MORE THAN {maxWords} WORD'+('S' if maxWords!=1 else '')+' AND/OR A NUMBER')
            questions.append({'id':qid,'position':first+i,'type':'mcq_single' if options else 'short_answer','prompt':g['prompt'],'instruction':instruction,**({'options':[{'id':chr(65+j),'label':v} for j,v in enumerate(options)]} if options else {'maxWords':maxWords}),'difficulty':'standard','tags':[g.get('tag','multiple_choice' if options else 'form_completion')]})
            accepted=g['answers']
            if options:
                assert len(accepted)==1 and accepted[0] in 'ABCDE'[:len(options)]
            keys.append({'questionId':qid,'acceptedAnswers':accepted,'evidenceParagraph':f'P{number} · {timestamp(recorded_time)}','evidenceQuote':g['evidence'],'rationaleEn':'The recording states: '+g['evidence']+'.','rationaleBn':g['bn'],'suggestedErrorTag':'distractor_trap' if options else 'spelling_or_number'})
            silence(.65)
        if number<4:
            utter('B',"You now have thirty seconds to check your answers.")
            silence(30)
        utter('B',f"That is the end of Part {number}.")
        silence(2)
        with tempfile.NamedTemporaryFile(suffix='.wav') as tmp:
            with wave.open(tmp.name,'wb') as f:
                f.setparams((1,2,rate,0,'NONE','not compressed')); f.writeframes(np.concatenate(chunks).tobytes())
            subprocess.run(['ffmpeg','-y','-v','error','-i',tmp.name,'-af','loudnorm=I=-19:TP=-2:LRA=7','-ar','24000','-ac','1','-b:a','32k',str(out/filename)],check=True)
        duration=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','default=nw=1:nk=1',str(out/filename)]))
        assert abs(duration-sample_count/rate)<.1
        record={'part':number,'title':part['title'],'kind':part['kind'],'filename':filename,'duration':round(duration,3),'bytes':(out/filename).stat().st_size,'sha256':hashlib.sha256((out/filename).read_bytes()).hexdigest(),'cues':cues,'paragraphs':paragraphs,'questions':questions,'keys':keys,**({'diagram':part['diagram']} if 'diagram' in part else {})}
        if args.part:meta[number-1]=record
        else:meta.append(record)
        print(filename,round(duration,1),(out/filename).stat().st_size,'bytes',flush=True)
    generated={'id':pack['id'],'title':pack['title'],'theme':pack['theme'],'version':'1.0','parts':meta}
    target.write_text(json.dumps(generated,ensure_ascii=False,indent=2)+'\n')
for path in sorted((ROOT/'scripts/listening-content').glob('*.json')):
    if not args.pack or path.stem==args.pack:render(json.loads(path.read_text()))
