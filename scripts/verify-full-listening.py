"""Validate authored data against rendered audio and metadata.
Requires numpy and FFmpeg. Does not replace an independent human listening review.
"""
import argparse, json, hashlib, pathlib, subprocess, math
ROOT=pathlib.Path(__file__).resolve().parents[1]
parser=argparse.ArgumentParser();parser.add_argument('--pack');parser.add_argument('--manifest-only',action='store_true');args=parser.parse_args()
if not args.manifest_only:import numpy as np
seen=set(); total=0; bytesum=0; files=0
for src in sorted((ROOT/'scripts/listening-content').glob('*.json')):
    if args.pack and src.stem!=args.pack:continue
    authored=json.loads(src.read_text())
    generated=json.loads((ROOT/'apps/web/src/fixtures'/f"{authored['id']}.json").read_text())
    assert len(authored['parts'])==len(generated['parts'])==4
    packduration=0; packbytes=0
    for pn,(part,meta) in enumerate(zip(authored['parts'],generated['parts']),1):
        assert pn==meta['part'] and part['title']==meta['title'] and len(part['groups'])==len(meta['questions'])==len(meta['keys'])==10
        audio=ROOT/'apps/web/public/listening/full'/meta['filename']
        assert audio.stat().st_size==meta['bytes'] and hashlib.sha256(audio.read_bytes()).hexdigest()==meta['sha256']
        dur=meta['duration'];wave=None;peak=None
        assert dur>30
        if not args.manifest_only:
            dur=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','default=nw=1:nk=1',str(audio)]))
            assert abs(dur-meta['duration'])<.005
            wave=np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',str(audio),'-ar','16000','-ac','1','-f','s16le','-']),dtype='<i2').astype(np.float32)/32768
            assert abs(len(wave)/16000-dur)<.15
            peak=float(np.max(np.abs(wave))); assert peak<.999, (audio,peak)
        all_lines=[(s,l) for g in part['groups'] for s,l in g['speakerLines']]
        speech_cues=[(c['speaker'],c['text']) for c in meta['cues'] if (c['speaker'],c['text']) in all_lines]
        assert speech_cues==all_lines,(audio,'transcript mismatch')
        previous=-1
        for idx,(g,q,k) in enumerate(zip(part['groups'],meta['questions'],meta['keys']),1):
            assert q['id']==k['questionId'] and q['position']==(pn-1)*10+idx and q['prompt']==g['prompt'] and q['id'] not in seen and k['acceptedAnswers']==g['answers'] and k['rationaleBn']==g['bn']
            seen.add(q['id'])
            matches=[c for c in meta['cues'] if g['evidence'] in c['text']]
            assert len(matches)==1 and matches[0]['start']>previous and k['evidenceQuote']==g['evidence']
            previous=matches[0]['start']
            assert any(p['label']==k['evidenceParagraph'] and g['evidence'] in p['text'] for p in meta['paragraphs'])
            if 'options' in g:
                assert [o['label'] for o in q['options']]==g['options'] and len(set(g['options']))==len(g['options'])
                assert all(a in [o['id'] for o in q['options']] for a in g['answers'])
            else:
                assert all(len(a.split())<=q['maxWords'] for a in g['answers'])
        prev=0
        for c in meta['cues']:
            assert c['start']>=prev and c['end']>c['start'] and c['end']<=dur
            if wave is not None:
                clip=wave[int(c['start']*16000):int(c['end']*16000)]
                rms=float(np.sqrt(np.mean(clip**2)))
                assert rms>.008,(audio,'silent cue',c['text'],rms)
            prev=c['end']
        packduration+=dur; packbytes+=meta['bytes']; total+=10; files+=1
        print(f"{audio.name}: {dur:.1f}s {meta['bytes']/1e6:.2f} MB, {len(meta['cues'])} cues, 10/10 source evidence"+(f', peak {20*math.log10(peak):.1f} dBFS' if peak is not None else ''))
    bytesum+=packbytes
    print(f"{authored['id']}: {(packduration+120)/60:.1f} minutes including review / {packbytes/1e6:.1f} MB")
expected=40 if args.pack else 120
assert total==expected and len(seen)==expected
print(f'PASS {total} distinct questions, {files} '+('hash-verified' if args.manifest_only else 'decoded')+f' audio files, {bytesum/1e6:.1f} MB')
