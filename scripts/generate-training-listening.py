"""Generate original practice + independent mini-mock MP3s.
Requires piper-tts, numpy, ffmpeg and the two licensed models in VOICE_DIR.
No API credentials or learner data are needed."""
import pathlib, os, json, subprocess, wave, numpy as np
from piper_tts import PiperVoice, SynthesisConfig
root=pathlib.Path(__file__).resolve().parents[1]/'apps/web'
out=root/'public/listening'
voice_dir=pathlib.Path(os.environ.get('VOICE_DIR','/tmp/nextband-voices'))
voices={k:PiperVoice.load(voice_dir/v) for k,v in [('F','en_GB-cori-medium.onnx'),('M','en_US-joe-medium.onnx')]}
# Each group is chronological. Question tuples: prompt, accepted answers, group index, exact evidence, Bengali rationale.
sets=[
('listening-bike-05',1,'Bicycle Hire Enquiry','Everyday conversation',False,[
[('F','Hello, Westbrook Cycles. How can I help?'),('M','I’d like to hire a bicycle for Saturday. Do you have any touring bikes?'),('F','Yes, but the last touring bike has gone. We have a hybrid bicycle available.')],
[('M','How much is it per day?'),('F','The hire fee is eighteen pounds. There is also a refundable deposit of forty pounds.')],
[('M','Where do I collect it?'),('F','At our branch on Mill Lane, beside the post office. Please arrive before ten.')],
[('M','Do I need to bring anything?'),('F','A passport or driving licence. A helmet is included in the price. Return the bicycle by six in the evening.')]],
[('Available bicycle type:',['hybrid bicycle','hybrid'],0,'a hybrid bicycle available','ট্যুরিং নয়, হাইব্রিড বাইসাইকেল পাওয়া যাবে।'),('Daily hire fee (pounds):',['18','eighteen'],1,'hire fee is eighteen pounds','দৈনিক ১৮ পাউন্ড।'),('Refundable deposit (pounds):',['40','forty'],1,'refundable deposit of forty pounds','৪০ পাউন্ড ফেরতযোগ্য জামানত।'),('Collection street:',['mill lane'],2,'our branch on Mill Lane','মিল লেন।'),('Included safety item:',['helmet','a helmet'],3,'A helmet is included','হেলমেট অন্তর্ভুক্ত।')]),
('listening-park-06',2,'Nature Reserve Visitor Briefing','Everyday monologue',False,[
[('F','Welcome to Rosehill Nature Reserve. Our guided walk leaves from the wooden shelter, not from the visitor centre. Follow the yellow signs from the car park.')],
[('F','The short route is two kilometres. It usually takes forty minutes. The longer route is closed today because a bridge is being repaired.')],
[('F','You may use a camera, but please do not use a flash near nesting birds. Binoculars can be borrowed from the ranger free of charge.')],
[('F','We will stop beside the stream for a short rest. At the end, please complete a visitor survey. Return borrowed equipment to the wooden shelter before leaving.')]],
[('Meeting point:',['wooden shelter','the wooden shelter'],0,'leaves from the wooden shelter','কাঠের শেল্টার থেকে হাঁটা শুরু।'),('Short route length (km):',['2','two'],1,'short route is two kilometres','২ কিলোমিটার।'),('Reason the long route is closed:',['bridge repair','bridge repairs','bridge being repaired'],1,'a bridge is being repaired','সেতু মেরামতের কারণে।'),('Equipment available to borrow:',['binoculars'],2,'Binoculars can be borrowed','দূরবীন ধার পাওয়া যাবে।'),('Rest stop beside the:',['stream','the stream'],3,'stop beside the stream','ছড়ার পাশে বিরতি।')]),
('listening-survey-07',3,'Designing a Campus Survey','Academic conversation',False,[
[('M','For our transport survey, I suggested interviewing lecturers.'),('F','Our supervisor asked us to focus on first-year students because they are still learning the local routes.')],
[('M','Should we use paper questionnaires?'),('F','The department offers an online form, which will save us time entering the answers.')],
[('M','How many people do we need?'),('F','At least sixty. Twenty from each of the three halls of residence.')],
[('M','I can write the questions, then you can design the presentation.'),('F','Agreed. We need to pilot the form on Monday. The final results should be ready the following Friday.')]],
[('Target participants:',['first-year students','first year students'],0,'focus on first-year students','প্রথম বর্ষের শিক্ষার্থীদের জরিপ।'),('Questionnaire format:',['online form','an online form'],1,'offers an online form','অনলাইন ফর্ম।'),('Minimum participants:',['60','sixty'],2,'At least sixty','কমপক্ষে ৬০ জন।'),('Female student’s task:',['design the presentation','presentation'],3,'you can design the presentation','প্রেজেন্টেশন ডিজাইন।'),('Pilot day:',['monday'],3,'pilot the form on Monday','সোমবার।')]),
('listening-coral-08',4,'Restoring Coastal Habitats','Academic monologue',False,[
[('M','Today we examine coastal planting projects. Mangrove roots trap sediment and reduce the force of small waves. This helps stabilise the shoreline over time.')],
[('M','However, planting alone is not sufficient. Seedlings need the correct water depth. In one trial, plants placed too low were submerged for too long and died.')],
[('M','Researchers monitor growth using photographs taken at fixed locations. These records allow them to estimate survival without disturbing the plants.')],
[('M','Community participation is essential. Local residents can report damage after storms. A maintenance budget must cover replacement seedlings. We will examine the long-term effects on water quality next week.')]],
[('Mangrove roots trap:',['sediment'],0,'roots trap sediment','মূল পলি আটকে রাখে।'),('Key condition for seedlings:',['water depth'],1,'correct water depth','পানির সঠিক গভীরতা।'),('Growth monitoring method:',['photographs'],2,'monitor growth using photographs','ছবি দিয়ে বৃদ্ধি পর্যবেক্ষণ।'),('Residents report damage after:',['storms'],3,'report damage after storms','ঝড়ের পর ক্ষতির খবর।'),('Next week’s topic:',['water quality'],3,'effects on water quality next week','পানির গুণমান।')]),
# Assessment A: two fresh contexts in a single continuous recording.
('listening-mini-01',0,'Listening Mini Mock 01','Two sections · independent assessment',True,[
[('F','Section one. You will hear a conversation about a cooking course. Read questions one to five.')],
[('M','I’d like to book a place on the evening course.'),('F','The evening class is full, but there are two places on the Sunday morning course. It starts at ten thirty.')],
[('M','How long is each session?'),('F','Two hours. It costs thirty-five pounds for the entire course, including ingredients.')],
[('M','Where is it held?'),('F','In the Oak Room, on the first floor of the community centre. Bring an apron.')],
[('F','Section two. You will hear an announcement at a railway station. Read questions six to ten.')],
[('M','The nine twenty train to Ashford will depart from platform four, not platform two. The service is delayed by fifteen minutes.')],
[('M','Passengers travelling to the airport should leave at Brookfield, where a connecting bus is waiting. Your train ticket is valid on this bus.')],
[('M','The station café is closed for refurbishment. Water is available from the vending machine near the ticket office. A member of staff can help passengers with luggage at the information desk.')]],
[('Available course day:',['sunday'],1,'Sunday morning course','রবিবার সকালে।'),('Starting time:',['10:30','10.30','ten thirty','10:30 am','10.30 am'],1,'starts at ten thirty','সকাল সাড়ে দশটা।'),('Course price (pounds):',['35','thirty-five','thirty five'],2,'thirty-five pounds','৩৫ পাউন্ড।'),('Room name:',['oak room','the oak room'],3,'In the Oak Room','ওক রুম।'),('Item to bring:',['apron','an apron'],3,'Bring an apron','এপ্রন আনতে হবে।'),('Correct departure platform:',['4','four'],5,'depart from platform four','চার নম্বর প্ল্যাটফর্ম।'),('Delay (minutes):',['15','fifteen'],5,'delayed by fifteen minutes','১৫ মিনিট বিলম্ব।'),('Airport bus connection station:',['brookfield'],6,'leave at Brookfield','ব্রুকফিল্ড।'),('Water source:',['vending machine','the vending machine'],7,'Water is available from the vending machine','ভেন্ডিং মেশিনে পানি।'),('Luggage assistance desk:',['information desk','the information desk'],7,'at the information desk','ইনফরমেশন ডেস্ক।')]),
('listening-mini-02',0,'Listening Mini Mock 02','Two sections · independent assessment',True,[
[('F','Section one. You will hear two students discussing a research assignment. Read questions one to five.')],
[('M','I think we should investigate how students use campus libraries.'),('F','The tutor suggested narrowing the topic to study spaces. We could compare the group rooms with the silent area.')],
[('M','Should we observe the rooms at lunchtime?'),('F','No, the busiest period is late afternoon. We should begin at four o’clock.')],
[('M','I will make an observation sheet. Can you prepare the interview questions?'),('F','Yes. Our supervisor wants the proposal submitted on Tuesday.')],
[('F','Section two. You will hear a lecture on urban food growing. Read questions six to ten.')],
[('M','City farms often use raised beds because the original soil may contain pollutants. Clean soil is added to the beds before planting.')],
[('M','Rainwater collection reduces dependence on mains water. A simple filter should remove loose leaves before water enters the storage tank.')],
[('M','Volunteers can keep records of the amount harvested with a digital scale. Most farms distribute produce through neighbourhood kitchens. The primary constraint is access to land, rather than a lack of people willing to help.')]],
[('Narrowed research topic:',['study spaces'],1,'narrowing the topic to study spaces','পড়ার স্থান নিয়ে গবেষণা।'),('Study area compared with group rooms:',['silent area','the silent area'],1,'the silent area','নীরব পড়ার জায়গা।'),('Observation start time:',['4','4:00','four','four o’clock','four o\'clock','4 pm','four pm'],2,'begin at four o’clock','বিকেল চারটায়।'),('Female student prepares:',['interview questions','the interview questions'],3,'prepare the interview questions','ইন্টারভিউয়ের প্রশ্ন।'),('Proposal due day:',['tuesday'],3,'submitted on Tuesday','মঙ্গলবার।'),('Problem in original soil:',['pollutants'],5,'original soil may contain pollutants','মাটিতে দূষক থাকতে পারে।'),('Material removed by the water filter:',['loose leaves','leaves'],6,'remove loose leaves','খসে পড়া পাতা।'),('Instrument for recording harvest:',['digital scale','a digital scale'],7,'with a digital scale','ডিজিটাল স্কেল।'),('Produce distribution through:',['neighbourhood kitchens','neighborhood kitchens'],7,'through neighbourhood kitchens','পাড়ার রান্নাঘর।'),('Main limiting factor:',['access to land','land'],7,'constraint is access to land','জমির প্রাপ্যতা প্রধান সমস্যা।')])
]
meta=[];practice=[];mocks=[]
for sid,part,title,kind,reserved,groups,questions in sets:
 chunks=[np.zeros(11025,dtype=np.int16)]; samples=len(chunks[0]); paras=[]
 for idx,group in enumerate(groups):
  label=f'{samples//22050//60:02}:{samples//22050%60:02}'; texts=[]
  for speaker,line in group:
   texts.append(('Speaker A: ' if speaker=='F' else 'Speaker B: ')+line)
   wav=np.concatenate([c.audio_int16_array for c in voices[speaker].synthesize(line,syn_config=SynthesisConfig(length_scale=1.05,noise_scale=0.5,noise_w_scale=0.333))])
   wav=np.clip(wav.astype(np.float32)*0.85,-32767,32767).astype(np.int16)
   gap=np.zeros(int(22050*.42),dtype=np.int16);chunks.extend([wav,gap]);samples+=len(wav)+len(gap)
  paras.append(dict(label=label,text=' '.join(texts)))
  gap=np.zeros(int(22050*(8 if reserved and idx in (0,4) else .65)),dtype=np.int16);chunks.append(gap);samples+=len(gap)
 wavpath=pathlib.Path('/tmp')/(sid+'.wav')
 with wave.open(str(wavpath),'wb') as f:
  f.setparams((1,2,22050,0,'NONE','not compressed'));f.writeframes(np.concatenate(chunks).tobytes())
 subprocess.run(['ffmpeg','-y','-v','error','-i',str(wavpath),'-af','loudnorm=I=-19:TP=-2:LRA=7','-ar','24000','-ac','1','-b:a','32k',str(out/(sid+'.mp3'))],check=True)
 wavpath.unlink()
 meta.append(dict(id=sid,part=part,kind=kind,filename=sid+'.mp3',duration=round(samples/22050),paragraphs=paras))
 qs=[];keys=[]
 for idx,(prompt,answers,pidx,quote,bn) in enumerate(questions,1):
  qid=f'{sid}-q{idx}';maxwords=max(3,max(len(a.split()) for a in answers))
  qs.append(dict(id=qid,position=idx,type='short_answer',instruction=f'NO MORE THAN {maxwords} WORDS AND/OR A NUMBER',prompt=prompt,maxWords=maxwords,difficulty='standard',tags=['numbers' if any(x.isdigit() for x in answers) else 'form_completion']))
  keys.append(dict(questionId=qid,acceptedAnswers=answers,evidenceParagraph=paras[pidx]['label'],evidenceQuote=quote,rationaleEn='The recording states: '+quote+'.',rationaleBn=bn,suggestedErrorTag='spelling_or_number'))
 data=dict(id=sid,version='1.0',title=title,skill='listening',track='academic',mode='practice',difficulty='standard',estimatedMinutes=10 if reserved else 5,timeLimitSeconds=600 if reserved else 300,passage=dict(id=sid+'-transcript',title='Audio transcript',subtitle=kind,sourceNote='Original NextBand script; AI-narrated practice. Not official IELTS material.',paragraphs=paras),questions=qs,answerKeys=keys)
 (mocks if reserved else practice).append(data)
 print(sid,round(samples/22050),flush=True)
(root/'src/fixtures/listeningTrainingMedia.ts').write_text('import type { PracticeSet } from "@nextband/domain";\nexport const TRAINING_LISTENING_MEDIA = '+json.dumps(meta,ensure_ascii=False,indent=2)+';\nexport const TRAINING_LISTENING_SETS: PracticeSet[] = '+json.dumps(practice,ensure_ascii=False,indent=2)+';\nexport const LISTENING_MINI_MOCKS: PracticeSet[] = '+json.dumps(mocks,ensure_ascii=False,indent=2)+';\n')
