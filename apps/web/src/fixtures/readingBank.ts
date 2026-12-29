import type { PracticeSet, PublicQuestion, AnswerKeyEntry, ExamTrack, ErrorTag } from '@nextband/domain';
import { ORIGINAL_READING_PRACTICE_SET } from './readingSlice.ts';

type Item = [prompt:string, answer:string, paragraph:number, evidence:string, bn:string, kind?:'tfng'|'choice', options?:string[]];
type Source = {id:string;track:ExamTrack;title:string;paras:string[];items:Item[];reserved?:boolean;difficulty?:'foundation'|'standard'|'stretch'};
const sources:Source[]=[
{id:'reading-seed-02',track:'academic',title:'A Living Seed Bank',difficulty:'foundation',paras:[
'In a small agricultural trial, researchers compared two ways of preserving local rice varieties. Frozen samples remained in a laboratory, while farmers cultivated the same varieties every season. The laboratory collection offered protection against immediate loss, but the plants grown outdoors continued to face changing rainfall and pests.',
'The farmers selected seed from plants that survived unusually dry weeks. After four seasons, the living collection contained several lines that performed better during drought. However, the researchers warned that selection for drought resistance could reduce performance under wetter conditions.',
'The project therefore retained both collections. Its records linked each sample to the village, planting date and soil type. The researchers did not collect information about the income of the participating households.'
],items:[
['The laboratory seeds were stored at very low temperatures.','TRUE',0,'Frozen samples remained in a laboratory','হিমায়িত অবস্থায় নমুনা সংরক্ষণ করা হয়।','tfng'],
['Farmers selected seeds only from plants growing in wet conditions.','FALSE',1,'selected seed from plants that survived unusually dry weeks','শুষ্ক সময় টিকে থাকা গাছ থেকে বীজ নেওয়া হয়েছে।','tfng'],
['The project improved the farmers’ household income.','NOT GIVEN',2,'did not collect information about the income','পরিবারের আয় সম্পর্কে তথ্য সংগ্রহ করা হয়নি।','tfng'],
['Which environmental pressure was the living collection selected for?','drought',1,'selection for drought resistance','খরা সহনশীলতা বাছাইয়ের লক্ষ্য ছিল।'],
['What did the project record alongside planting date and village?','soil type',2,'village, planting date and soil type','মাটির ধরনও নথিভুক্ত হয়েছিল।']]},
{id:'reading-birds-03',track:'academic',title:'Birds in a Noisy City',paras:[
'Researchers placed sound recorders in twelve urban parks and six woodland sites beyond the city boundary. Their aim was to compare the timing of bird calls rather than count every species. The recording devices operated from before sunrise until midday.',
'Birds in the busiest parks commonly began calling earlier than woodland birds. The difference was greatest at sites next to roads with heavy morning traffic. At several quieter parks, however, calls began at almost the same time as those in the woodland.',
'The team noted that street lighting might also affect the results. As the study was observational, it could not establish whether noise alone caused the changed timing. A future experiment would temporarily reduce traffic noise while keeping the lighting unchanged.'
],items:[
['The study was designed primarily to count all bird species.','FALSE',0,'compare the timing of bird calls rather than count every species','গবেষণায় ডাকার সময় তুলনা করা হয়েছে, সব প্রজাতি গোনার জন্য নয়।','tfng'],
['Recorders stopped operating at noon.','TRUE',0,'operated from before sunrise until midday','দুপুর পর্যন্ত রেকর্ড করা হয়েছে।','tfng'],
['The busiest parks were all larger than the woodland sites.','NOT GIVEN',1,'Birds in the busiest parks commonly began calling earlier','পার্ক ও বনের আয়তনের তুলনা দেওয়া হয়নি।','tfng'],
['What other urban factor might influence the results?','street lighting',2,'street lighting might also affect the results','রাস্তার আলোকসজ্জা আরেকটি সম্ভাব্য কারণ।'],
['What did the research team conclude about noise?','It could not be isolated as the sole cause.',2,'could not establish whether noise alone caused the changed timing','শুধু শব্দই কারণ কি না নিশ্চিত হয়নি।','choice',['It was certainly the sole cause.','It could not be isolated as the sole cause.','It had no effect anywhere.']] ]},
{id:'reading-museum-04',track:'academic',title:'Digital Collections and Museum Visitors',paras:[
'A regional museum digitised its pottery collection to improve access for schools outside the city. Each object was photographed from several angles, and curators recorded its approximate age, material and known place of origin. The online catalogue was launched free of charge.',
'The education team found that virtual access led to more detailed questions during classroom visits. Teachers used the pictures to compare the shapes of vessels and discuss their uses before pupils arrived. Some visitors also saved a list of objects they wanted to see in person.',
'Yet the digital catalogue had limitations. The texture of a pot was difficult to appreciate on a screen, and several older pieces had uncertain origins. The museum marked those entries as unverified instead of inventing precise information.'
],items:[
['The catalogue charged schools a registration fee.','FALSE',0,'launched free of charge','ক্যাটালগটি বিনামূল্যে প্রকাশিত।','tfng'],
['Teachers prepared pupils using images before their museum visit.','TRUE',1,'used the pictures to compare the shapes of vessels and discuss their uses before pupils arrived','শিক্ষকরা ভিজিটের আগে ছবি ব্যবহার করেছিলেন।','tfng'],
['The catalogue tripled the total number of visitors.','NOT GIVEN',1,'Some visitors also saved a list of objects','দর্শনার্থী তিনগুণ হওয়ার তথ্য নেই।','tfng'],
['Which physical property was difficult to judge digitally?','texture',2,'The texture of a pot was difficult to appreciate on a screen','স্ক্রিনে পাত্রের টেক্সচার বোঝা কঠিন।'],
['How were uncertain entries labelled?','unverified',2,'marked those entries as unverified','অনিশ্চিত তথ্য unverified হিসেবে চিহ্নিত হয়েছে।']]},
{id:'reading-repair-05',track:'academic',title:'Repair Cafés and Product Design',difficulty:'stretch',paras:[
'Repair cafés offer communal spaces in which volunteers help residents mend broken household goods. A survey of five cafés found that the most common problems involved loose electrical connections or worn switches. Difficult repairs often required specialised parts that were not available locally.',
'One group of product designers attended the sessions to observe repair difficulties. They noticed that some cases were glued shut, making it impossible to replace an individual component without damaging the case. Products fastened with screws were generally easier to open.',
'The designers proposed that manufacturers publish repair diagrams and sell spare components for a fixed period after a model is discontinued. They argued that such changes could be valuable, although the cafés had not yet measured any reduction in total household waste.'
],items:[
['Specialised replacement parts were sometimes difficult to obtain.','TRUE',0,'specialised parts that were not available locally','বিশেষ যন্ত্রাংশ স্থানীয়ভাবে পাওয়া যেত না।','tfng'],
['All product cases could be opened without damage.','FALSE',1,'some cases were glued shut','কিছু কেস আঠা দিয়ে বন্ধ ছিল।','tfng'],
['The cafés reduced household waste by fifty percent.','NOT GIVEN',2,'had not yet measured any reduction in total household waste','বর্জ্য কমার পরিমাণ মাপা হয়নি।','tfng'],
['Which fixing method made cases easier to open?','screws',1,'Products fastened with screws were generally easier to open','স্ক্রু লাগানো কেস সহজে খোলা যায়।'],
['What did the designers want manufacturers to publish?','repair diagrams',2,'publish repair diagrams','মেরামতের ডায়াগ্রাম প্রকাশের প্রস্তাব।']]},
{id:'reading-ferry-gt-01',track:'general_training',title:'Riverside Ferry Passenger Notice',difficulty:'foundation',paras:[
'The Riverside Ferry departs every half hour from 7:00 am to 6:30 pm on weekdays. Weekend services begin at 9:00 am. The timetable does not operate on public holidays, when a separate schedule will be placed on the noticeboard.',
'Passengers can buy single tickets on board with cash or at the ticket office by card. Monthly passes must be purchased at the ticket office. Children under five travel free with a fare-paying adult.',
'Bicycles may be carried outside the morning rush period if space is available. Passengers with large luggage should arrive ten minutes before departure. The operator cannot guarantee transport during severe weather.'
],items:[
['Normal weekend services begin at seven in the morning.','FALSE',0,'Weekend services begin at 9:00 am','সাপ্তাহিক ছুটিতে সকাল নয়টায় শুরু।','tfng'],
['The standard schedule applies to public holidays.','FALSE',0,'does not operate on public holidays','সরকারি ছুটির সময় আলাদা সূচি।','tfng'],
['Where must monthly passes be purchased?','ticket office',1,'Monthly passes must be purchased at the ticket office','টিকিট অফিস থেকে মাসিক পাস নিতে হবে।'],
['Which age group travels free with a paying adult?','under five',1,'Children under five travel free','পাঁচ বছরের কম বয়সী শিশু বিনামূল্যে যেতে পারে।'],
['The operator charges a fee for bicycles.','NOT GIVEN',2,'Bicycles may be carried outside the morning rush period','সাইকেলের ফি সম্পর্কে কিছু বলা হয়নি।','tfng']]},
{id:'reading-workshop-gt-02',track:'general_training',title:'Woodworking Workshop Registration',paras:[
'The Northside Community Workshop runs a six-week beginner course. Classes take place on Thursday evenings from six to eight. Participants must be at least sixteen years old; anyone under eighteen needs written permission from a parent or guardian.',
'The course fee includes wood, basic tools and protective glasses. Students should bring their own closed-toe shoes. Aprons can be borrowed free of charge, but they must be returned at the end of every session.',
'If you cancel at least seven days before the first class, you receive a full refund. Later cancellations are non-refundable unless your place is filled by someone on the waiting list. Course certificates are issued only to those who attend five or more sessions.'
],items:[
['How long does the beginner course last?','six weeks',0,'six-week beginner course','কোর্স ছয় সপ্তাহের।'],
['Students aged seventeen need written permission.','TRUE',0,'anyone under eighteen needs written permission','১৮ বছরের কম বয়সে অনুমতি দরকার।','tfng'],
['Which item must students provide themselves?','closed-toe shoes',1,'bring their own closed-toe shoes','নিজেদের বন্ধ জুতা আনতে হবে।'],
['Aprons are rented for a small charge.','FALSE',1,'Aprons can be borrowed free of charge','এপ্রন বিনামূল্যে ধার নেওয়া যায়।','tfng'],
['Minimum number of sessions for a certificate?','5',2,'attend five or more sessions','কমপক্ষে পাঁচটি সেশন।']]},
{id:'reading-workplace-gt-03',track:'general_training',title:'Staff Equipment Loan Policy',paras:[
'Staff may borrow a laptop or projector for authorised off-site work. Requests must be made through the internal booking form by noon on the previous working day. The equipment desk operates Monday to Friday and does not accept walk-in bookings.',
'Each item comes with a charger and a labelled carrying case. Borrowers must check the item at collection and report any existing damage before leaving the desk. Replacement chargers are held in the IT office, not at reception.',
'Equipment should be returned by nine the following working morning. A longer loan requires approval from a department manager. Staff who need assistance outside office hours can call the on-duty support number printed on the case.'
],items:[
['Same-day walk-in bookings are permitted.','FALSE',0,'does not accept walk-in bookings','সরাসরি গিয়ে বুকিং করা যায় না।','tfng'],
['What must borrowers report before leaving the desk?','existing damage',1,'report any existing damage before leaving the desk','আগের ক্ষতি জানানোর প্রয়োজন।'],
['Replacement chargers can be collected at reception.','FALSE',1,'held in the IT office, not at reception','চার্জার আইটি অফিসে থাকে।','tfng'],
['Who approves a longer loan?','department manager',2,'approval from a department manager','বিভাগের ম্যানেজারের অনুমোদন প্রয়োজন।'],
['The firm charges staff a deposit for borrowing equipment.','NOT GIVEN',2,'Equipment should be returned by nine','জামানতের তথ্য নেই।','tfng']]},
{id:'reading-market-gt-04',track:'general_training',title:'Weekend Market Stallholder Guide',paras:[
'The Saturday market opens to customers at 9:00 am. Stallholders may enter the site between seven and eight thirty to set up. Vehicles must be removed from the market square by eight forty-five; a free parking area is available behind the community hall.',
'Fresh food vendors must display a valid food safety certificate. Craft sellers need no such certificate but must clearly display the price of each item. Tables are supplied, although vendors should bring a cover in case of rain.',
'Stall fees are paid online before the event. A vendor who cannot attend must notify the organiser by Wednesday evening if they want the booking transferred to another Saturday. The organisers do not issue cash refunds.'
],items:[
['Behind which building is the free parking area?','community hall',0,'behind the community hall','কমিউনিটি হলের পেছনে।'],
['Fresh food vendors must show a food safety certificate.','TRUE',1,'must display a valid food safety certificate','সার্টিফিকেট দেখাতে হবে।','tfng'],
['What should vendors bring in case of bad weather?','cover',1,'bring a cover in case of rain','বৃষ্টির জন্য কভার আনতে হবে।'],
['When is the deadline to request a transfer?','Wednesday evening',2,'by Wednesday evening','বুধবার সন্ধ্যার মধ্যে জানাতে হবে।'],
['Stallholders can receive cash refunds.','FALSE',2,'do not issue cash refunds','নগদ টাকা ফেরত দেওয়া হয় না।','tfng']]},
// Independent assessment passages: never offered in the regular practice catalogue.
{id:'mock-a-wetlands',track:'academic',title:'Wetland Restoration',reserved:true,paras:[
'An estuary restoration programme began by reconnecting three former salt marshes to the tide. Engineers removed sections of a disused embankment rather than excavating new channels. The aim was to allow natural water movement to deposit sediment again.',
'Within two years, vegetation had returned across much of the lowest site. At the highest site, colonisation was slower because seawater reached it less frequently. The team used aerial photographs at six-month intervals to compare vegetation coverage.',
'Local fishing groups were consulted before any intervention. They asked for an access path to remain open. The project retained the path, but its report made no prediction about future fish catches.'
],items:[
['Engineers dug new tidal channels.','FALSE',0,'removed sections of a disused embankment rather than excavating new channels','নতুন চ্যানেল খনন করা হয়নি।','tfng'],
['What natural material was expected to accumulate?','sediment',0,'deposit sediment again','পলি জমার লক্ষ্য ছিল।'],
['The lowest site regained vegetation faster than the highest.','TRUE',1,'At the highest site, colonisation was slower','উঁচু সাইটে উদ্ভিদ ফিরে আসতে বেশি সময় লেগেছে।','tfng'],
['How did the team compare vegetation coverage?','aerial photographs',1,'used aerial photographs','আকাশ থেকে তোলা ছবি ব্যবহার করা হয়।'],
['The restoration will double future fish catches.','NOT GIVEN',2,'made no prediction about future fish catches','ভবিষ্যৎ মাছ ধরার পরিমাণ বলা হয়নি।','tfng']]},
{id:'mock-a-archives',track:'academic',title:'Paper Archives in a Humid Climate',reserved:true,paras:[
'An archive tested low-cost methods of protecting historical letters. It placed humidity sensors in three storage rooms, one of which had a dehumidifier. The sensors recorded conditions every hour for ninety days.',
'The most stable room was not the one with the machine. Instead, it had a shaded exterior wall and thick wooden shutters which were closed in the afternoon. Staff opened the shutters in the morning when the outdoor air was cooler.',
'Archivists recommended wrapping fragile documents in acid-free paper and storing them above floor level. These measures could limit damage during short periods of high humidity. However, they cautioned that the trial did not include a severe flood.'
],items:[
['How frequently did the sensors record data?','every hour',0,'recorded conditions every hour','প্রতি ঘণ্টায় তথ্য নেওয়া হয়েছে।'],
['All rooms had dehumidifiers.','FALSE',0,'one of which had a dehumidifier','মাত্র একটি কক্ষে যন্ত্রটি ছিল।','tfng'],
['The most stable room used shutters.','TRUE',1,'thick wooden shutters','সবচেয়ে স্থিতিশীল কক্ষে কাঠের শাটার ছিল।','tfng'],
['What material protects fragile documents?','acid-free paper',2,'wrapping fragile documents in acid-free paper','অ্যাসিড-মুক্ত কাগজের সুপারিশ।'],
['The method can protect against a severe flood.','NOT GIVEN',2,'did not include a severe flood','তীব্র বন্যায় ফল পরীক্ষা করা হয়নি।','tfng']]},
{id:'mock-a-transit',track:'academic',title:'Flexible Bus Routes',reserved:true,paras:[
'In a suburban transport pilot, fixed-stop buses were replaced on one route by vehicles whose stopping points depended on advance bookings. Riders chose a destination within a defined area using an app or a telephone service.',
'The number of passengers increased on days with heavy rain, when walking to a conventional stop was less attractive. The operators added a second vehicle on those days. Average travel time was slightly longer than on the fixed service because drivers made detours.',
'The researchers recommended keeping conventional buses on busy corridors and offering flexible vehicles where demand was scattered. The pilot lasted only three months, so the long-term financial viability remained uncertain.'
],items:[
['Riders could book by telephone.','TRUE',0,'using an app or a telephone service','ফোন করেও বুক করা যেত।','tfng'],
['When did passenger numbers increase?','heavy rain',1,'increased on days with heavy rain','ভারী বৃষ্টির দিন যাত্রী বেড়েছিল।'],
['Journey times were shorter under flexible routing.','FALSE',1,'Average travel time was slightly longer','সময় কিছুটা বেড়েছিল।','tfng'],
['What causes the extra journey time?','detours',1,'drivers made detours','অতিরিক্ত পথে ঘোরার কারণে।'],
['The service is financially sustainable in the long term.','NOT GIVEN',2,'long-term financial viability remained uncertain','দীর্ঘমেয়াদি আর্থিক সক্ষমতা অনিশ্চিত।','tfng']]},
{id:'mock-a-materials',track:'academic',title:'Reclaimed Building Materials',reserved:true,paras:[
'A construction company explored whether bricks from demolished buildings could be reused. Workers separated whole bricks from damaged ones and sent a sample of each batch to a materials laboratory. The test examined strength, not colour.',
'The earliest batches contained a high proportion of cracked bricks. The company changed its demolition method, removing walls by hand rather than using a mechanical crusher. Although dismantling took longer, the proportion of reusable bricks increased.',
'Architects used the reclaimed bricks in interior partitions. They did not use them in load-bearing walls unless an engineer certified the batch. The study did not compare the total emissions of reclaimed and newly manufactured bricks.'
],items:[
['The laboratory assessed colour in addition to strength.','FALSE',0,'examined strength, not colour','রং নয়, শক্তি পরীক্ষা করা হয়েছে।','tfng'],
['Workers changed how they dismantled walls.','TRUE',1,'removing walls by hand','দেয়াল হাতে খুলে ফেলার পদ্ধতি নিয়েছে।','tfng'],
['Which machine did the company stop using?','mechanical crusher',1,'rather than using a mechanical crusher','মেকানিক্যাল ক্রাশার ব্যবহার বাদ দেওয়া হয়।'],
['Who must certify bricks for load-bearing walls?','engineer',2,'unless an engineer certified the batch','ইঞ্জিনিয়ারের সার্টিফিকেশন দরকার।'],
['Reclaimed bricks always produce lower total emissions.','NOT GIVEN',2,'did not compare the total emissions','মোট নির্গমনের তুলনা করা হয়নি।','tfng']]},
{id:'mock-g-travel',track:'general_training',title:'Guesthouse Arrival Information',reserved:true,paras:[
'Rooms are available from 3:00 pm. Guests arriving earlier may leave bags in the locked storage room next to reception, free of charge. Reception closes at ten in the evening; late arrivals must request a key code before six.',
'Breakfast is served in the garden room from seven to nine thirty. Guests with dietary requirements should notify reception the day before. Packed breakfasts are available only for departures before seven.',
'For lost property, email reception with your room number and the dates of your visit. Items are kept for thirty days. Postage is charged if you request an item to be sent by mail.'
],items:[
['Early guests must pay to store luggage.','FALSE',0,'free of charge','লাগেজ রাখা বিনামূল্যে।','tfng'],
['By what time must late arrivals request a key code?','six',0,'request a key code before six','ছয়টার আগে কোড নিতে হবে।'],
['Where is breakfast served?','garden room',1,'served in the garden room','গার্ডেন রুমে।'],
['Packed breakfasts are available to guests leaving after seven.','FALSE',1,'only for departures before seven','সাতটার আগে বের হলে প্যাকড ব্রেকফাস্ট।','tfng'],
['How long are lost items kept?','thirty days',2,'kept for thirty days','ত্রিশ দিন রাখা হয়।']]},
{id:'mock-g-volunteer',track:'general_training',title:'Community Garden Volunteer Guide',reserved:true,paras:[
'New volunteers attend a short induction on the first Tuesday of each month. There is no minimum number of hours, but volunteers should use the sign-in sheet whenever they enter the site.',
'The toolshed contains gloves, watering cans and spades. Volunteers who use the electric mower must complete separate safety training. Children may help with planting only when accompanied by an adult.',
'During the summer, watering teams operate in the early morning. Contact the coordinator by text if you cannot attend your assigned session. Harvested produce is divided between volunteers and a local food-sharing charity.'
],items:[
['The induction happens every Tuesday.','FALSE',0,'first Tuesday of each month','মাসের প্রথম মঙ্গলবার।','tfng'],
['What must volunteers complete before using the mower?','safety training',1,'complete separate safety training','সেফটি ট্রেনিং নিতে হয়।'],
['Children can plant without adult supervision.','FALSE',1,'only when accompanied by an adult','প্রাপ্তবয়স্ক সঙ্গী দরকার।','tfng'],
['When do summer watering teams work?','early morning',2,'operate in the early morning','ভোরের দিকে কাজ।'],
['The harvested produce is sold at a market.','NOT GIVEN',2,'divided between volunteers and a local food-sharing charity','বাজারে বিক্রির তথ্য নেই।','tfng']]},
{id:'mock-g-training',track:'general_training',title:'New Employee Training Schedule',reserved:true,paras:[
'All new employees should report to reception at 8:45 on their first day. Bring photo identification and a copy of your employment agreement. The morning briefing covers company policies and the emergency evacuation procedure.',
'The IT team issues accounts after lunch. Employees working from home can attend the briefing by video, but their equipment must be collected in person on the following day. The company does not post laptops to private addresses.',
'At the end of the first week, a supervisor will review the employee’s induction checklist. Any unfinished training modules must be completed within the second week.'
],items:[
['What identification document should employees bring?','photo identification',0,'Bring photo identification and a copy of your employment agreement','পরিচয়পত্র ও চুক্তির কপি আনতে হবে; এখানে পরিচয়পত্রের নাম চাওয়া হয়েছে।'],
['The morning session includes evacuation procedures.','TRUE',0,'emergency evacuation procedure','জরুরি সরিয়ে নেওয়ার নিয়ম রয়েছে।','tfng'],
['Who issues accounts?','IT team',1,'The IT team issues accounts','আইটি টিম অ্যাকাউন্ট দেয়।'],
['Remote workers receive laptops by post.','FALSE',1,'does not post laptops','ডাকে ল্যাপটপ পাঠানো হয় না।','tfng'],
['Who reviews the induction checklist?','supervisor',2,'a supervisor will review','সুপারভাইজার পর্যালোচনা করেন।']]},
{id:'mock-g-recycling',track:'general_training',title:'Household Recycling Collection Notice',reserved:true,paras:[
'From March, the council collects paper and cardboard on alternate Mondays. Glass is collected on the following Monday. Residents should place containers beside the road by seven in the morning and remove them by the end of the day.',
'Cardboard must be flattened. Remove food residue from glass jars but leave their metal lids attached. Broken drinking glasses cannot go in the glass collection; wrap them in newspaper and put them in the general waste bin.',
'Residents who need an extra container can request one through the council website. The first replacement is free. If a container is damaged by a collection vehicle, report it within forty-eight hours.'
],items:[
['Paper and cardboard are collected every Monday.','FALSE',0,'on alternate Mondays','এক সোমবার পরপর সংগ্রহ করা হয়।','tfng'],
['By what time should containers be beside the road?','seven',0,'by seven in the morning','সকাল সাতটার মধ্যে।'],
['What should residents leave attached to jars?','metal lids',1,'leave their metal lids attached','ধাতব ঢাকনা লাগিয়ে রাখতে হবে।'],
['Broken drinking glasses should go in the glass collection.','FALSE',1,'cannot go in the glass collection','সাধারণ বর্জ্য বিনে দিতে হবে।','tfng'],
['How quickly must vehicle damage be reported?','forty-eight hours',2,'within forty-eight hours','৪৮ ঘণ্টার মধ্যে জানাতে হবে।']]}
];
// Build each answer key from the explicit independently authored evidence. IDs never depend on display order.
function makeSet(s:Source):PracticeSet {
 const questions:PublicQuestion[]=[], answerKeys:AnswerKeyEntry[]=[];
 s.items.forEach(([prompt,answer,p,evidence,bn,kind,opts],i)=>{
  const id=s.id+'-q'+(i+1);
  const options=kind==='tfng'?['TRUE','FALSE','NOT GIVEN']:kind==='choice'?opts:undefined;
  // The visible option text doubles as its stable answer ID, avoiding opaque A/B results.
  questions.push({id,position:i+1,type:kind==='tfng'?'true_false_not_given':kind==='choice'?'mcq_single':'short_answer',
   prompt,instruction:kind==='tfng'?'TRUE / FALSE / NOT GIVEN':kind==='choice'?'Choose ONE answer':'NO MORE THAN THREE WORDS AND/OR A NUMBER',options:options?.map(label=>({id:label,label})),maxWords:options?undefined:3,difficulty:s.difficulty??'standard',tags:[kind==='tfng'?'true_false_not_given':kind==='choice'?'distractor_trap':'short_answer']});
  const numberAliases:Record<string,string[]>={'5':['five'],'six':['6'],'seven':['7'],'thirty days':['30 days'],'forty-eight hours':['48 hours'],'six weeks':['6 weeks']};
  const tag:ErrorTag=kind==='tfng'?(answer==='NOT GIVEN'?'not_given_confusion':'paraphrase_miss'):kind==='choice'?'distractor_trap':'spelling_or_number';
  answerKeys.push({questionId:id,acceptedAnswers:[answer,...numberAliases[answer.toLowerCase()]??[]],evidenceParagraph:String.fromCharCode(65+p),evidenceQuote:evidence,rationaleEn:answer==='NOT GIVEN'?'The passage does not establish this claim.':kind==='tfng'?'Compare the claim with the cited evidence.':'The highlighted evidence supports the answer.',rationaleBn:bn,suggestedErrorTag:tag});
 });
 return {id:s.id,version:'1.0',title:s.title,skill:'reading',track:s.track,mode:'practice',difficulty:s.difficulty??'standard',estimatedMinutes:8,timeLimitSeconds:480,passage:{id:s.id+'-passage',title:s.title,subtitle:'Original IELTS-style short passage',sourceNote:'Independent NextBand practice; not official IELTS material.',paragraphs:s.paras.map((text,i)=>({label:String.fromCharCode(65+i),text}))},questions,answerKeys};
}
export const READING_SETS=[ORIGINAL_READING_PRACTICE_SET,...sources.filter(s=>!s.reserved).map(makeSet)];
function combine(id:string,title:string,parts:Source[]):PracticeSet{
 const sets=parts.map(makeSet),base=sets[0];
 return {...base,id,title,estimatedMinutes:15,timeLimitSeconds:900,passage:{id:id+'-passage',title,subtitle:'Two original passages · 10-question timed mini mock',sourceNote:'Independent mini mock; not a full IELTS exam.',paragraphs:sets.flatMap((s,i)=>[{label:'Text '+(i+1),text:s.title},...s.passage.paragraphs.map(p=>({...p,label:(i+1)+p.label}))])},questions:sets.flatMap(s=>s.questions).map((q,i)=>({...q,position:i+1})),answerKeys:sets.flatMap((s,i)=>s.answerKeys.map(k=>({...k,evidenceParagraph:(i+1)+k.evidenceParagraph})))};
}
const reserved=sources.filter(s=>s.reserved);
export const READING_MINI_MOCKS=[
 combine('reading-mini-ac-01','Academic Mini Mock 01',reserved.slice(0,2)),
 combine('reading-mini-ac-02','Academic Mini Mock 02',reserved.slice(2,4)),
 combine('reading-mini-gt-01','General Training Mini Mock 01',reserved.slice(4,6)),
 combine('reading-mini-gt-02','General Training Mini Mock 02',reserved.slice(6,8))
];
export const ALL_READING_SETS=[...READING_SETS,...READING_MINI_MOCKS];
