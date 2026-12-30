"""Build a static, sharded dictionary from pinned, licensed sources.

No learner data, API keys, scraping, or generated translations. Open English
WordNet supplies sense-linked English definitions, synonyms and antonyms.
Ankur/Ridmik supplies separate, word-level Bangla glosses (not sense aligned).
Download source only at build time; use --source-dir with verified checkouts
for a reproducible/offline development build.
"""
import argparse, collections, json, pathlib, re, shutil, subprocess, unicodedata
import yaml

ROOT = pathlib.Path(__file__).resolve().parents[1]
OUT = ROOT / 'apps/web/public/dictionary'
SOURCE = {
    'oewn': ('https://github.com/globalwordnet/english-wordnet.git', '31eff7383c1e4e23e795047ee6ffa5299cc21155'),
    'ridmik': ('https://github.com/rafi-kamal/Bangla-Dictionary.git', 'fcff400f2c18d4ef28cf0b9972a0b6b50eb3dde7'),
}
def git(*args):
    return subprocess.check_output(['git', *map(str,args)], text=True).strip()
def checkout(base,name):
    url,sha=SOURCE[name]; dest=base/name
    if not dest.exists():
        dest.mkdir(parents=True)
        git('-C',dest,'init','-q')
        git('-C',dest,'fetch','--depth=1',url,sha)
        git('-C',dest,'checkout','--detach','--quiet','FETCH_HEAD')
    assert git('-C',dest,'rev-parse','HEAD')==sha, f'Unexpected source revision: {name}'
    assert not git('-C',dest,'status','--porcelain'), f'Source has local modifications: {name}'
    return dest
def normalize(word):
    return unicodedata.normalize('NFC',word.strip()).lower()
def bucket(key):
    first=key[:2]
    return (first if len(first)==2 else first+'_') if re.fullmatch(r'[a-z0-9]{1,2}',first) else 'other'
def clean(value):
    return re.sub(r'\s+', ' ',value.strip()) if isinstance(value,str) else ''
def unique(values):
    return list(dict.fromkeys(x for x in values if x))
def dump(path,value):
    path.write_text(json.dumps(value,ensure_ascii=False,separators=(',',':'))+'\n',encoding='utf-8')
def read_yaml(path):
    return yaml.load(path.read_text(encoding='utf-8'),Loader=yaml.CBaseLoader) or {}
def valid_key(s):
    return bool(s and len(s)<=100 and not any(ord(c)<32 for c in s))
def build(base):
    wn=checkout(base,'oewn'); bn=checkout(base,'ridmik')
    files=wn/'src/yaml'
    synsets={}
    for path in sorted(files.glob('*.yaml')):
        if re.match(r'^(noun|verb|adj|adv)\.',path.name): synsets.update(read_yaml(path))
    raw_entries=[]
    sense_words={}
    for path in sorted(files.glob('entries-*.yaml')):
        if not re.fullmatch(r'entries-(?:[a-z]|0)\.yaml',path.name): continue # not the proper-name extension
        for form,parts in read_yaml(path).items():
            if not isinstance(form,str) or not valid_key(normalize(form)): continue
            for pos,entry in parts.items():
                if pos.split('-')[0] not in ('n','v','a','s','r') or not isinstance(entry,dict):continue
                for sense in entry.get('sense',[]):
                    if sense.get('id'): sense_words[sense['id']]=form
                raw_entries.append((form,pos,entry))
    records={}
    def record(form):
        key=normalize(form)
        return records.setdefault(key,{'key':key,'word':form,'senses':[],'bn':[],'lemmas':[]})
    for form,pos,entry in raw_entries:
        key=normalize(form); rec=record(form)
        if form==key:rec['word']=form
        ipa=unique((clean(p.get('value')) + (' ('+clean(p.get('variety'))+')' if p.get('variety') else '')) for p in entry.get('pronunciation',[]) if isinstance(p,dict) and p.get('value'))
        for sense in entry.get('sense',[]):
            syn=synsets.get(sense.get('synset'))
            if not syn:continue
            definition='; '.join(unique(clean(x) for x in syn.get('definition',[])))
            if not definition:continue
            # Exclude explicitly attributed quotations from other literary works.
            examples=unique(clean(x) for x in syn.get('example',[]) if isinstance(x,str))[:2]
            synonyms=unique(clean(x) for x in syn.get('members',[]) if normalize(x)!=key)
            antonyms=unique(sense_words.get(x,'') for x in sense.get('antonym',[]) if normalize(sense_words.get(x,''))!=key)
            new={'id':sense.get('synset'),'form':form,'pos':{'n':'noun','v':'verb','a':'adjective','s':'adjective','r':'adverb'}[pos.split('-')[0]],'definition':definition}
            if ipa:new['ipa']=ipa
            if examples:new['examples']=examples
            if synonyms:new['synonyms']=synonyms
            if antonyms:new['antonyms']=antonyms
            if not any(x['id']==new['id'] and x['form']==form and x['pos']==new['pos'] for x in rec['senses']):rec['senses'].append(new)
        if rec['senses']:
            for f in entry.get('form',[]):
                if isinstance(f,str) and valid_key(normalize(f)) and normalize(f)!=key:
                    alias=record(f)
                    if key not in alias['lemmas']:alias['lemmas'].append(key)
    # Word-level translations, explicitly not automatically attached to any English sense.
    for line in (bn/'database/words.txt').read_text(encoding='utf-8-sig').splitlines():
        fields=line.split('|')
        if len(fields)!=3:continue
        _,en,meaning=fields
        en=clean(en); meaning=clean(meaning); key=normalize(en)
        if not valid_key(key) or not re.search(r'[a-z]',key) or not re.search(r'[\u0980-\u09ff]',meaning) or len(meaning)>220:continue
        if '\ufffd' in meaning or any(ord(c)<32 for c in meaning):continue
        rec=record(en)
        if en==key:rec['word']=en
        if meaning not in rec['bn']:rec['bn'].append(meaning)
    # Keep aliases as navigational references only, not invented definitions.
    records={k:v for k,v in records.items() if v['senses'] or v['bn'] or v['lemmas']}
    shards=collections.defaultdict(list)
    for key,rec in sorted(records.items()):
        rec['senses'].sort(key=lambda s:s['form']!=rec['word'])
        rec['lemmas']=[k for k in rec['lemmas'] if k in records and records[k]['senses']]
        if rec['senses'] or rec['bn'] or rec['lemmas']:shards[bucket(key)].append(rec)
    temp=OUT.with_name('dictionary-building')
    shutil.rmtree(temp,ignore_errors=True);temp.mkdir(parents=True)
    for name,rows in sorted(shards.items()):dump(temp/(name+'.json'),rows)
    all_rows=[r for rows in shards.values() for r in rows]
    manifest={'version':'oewn2026-ridmik1','count':sum(bool(r['senses'] or r['bn']) for r in all_rows),'englishCount':sum(bool(r['senses']) for r in all_rows),'banglaCount':sum(bool(r['bn']) for r in all_rows),'formCount':sum(not r['senses'] and not r['bn'] for r in all_rows),'shards':sorted(shards)}
    dump(temp/'manifest.json',manifest)
    assert manifest['count']>=20000 and manifest['banglaCount']>=10000
    shutil.copyfile(wn/'LICENSE.md',temp/'OEWN-LICENSE.txt')
    shutil.copyfile(wn/'WNDB_License.txt',temp/'WORDNET-LICENSE.txt')
    shutil.copyfile(bn/'COPYING.txt',temp/'RIDMIK-LICENSE.txt')
    shutil.copyfile(bn/'database/words.txt',temp/'RIDMIK-SOURCE.txt')
    (temp/'CREDITS.txt').write_text('Open English WordNet 2026, Open English WordNet team and Princeton WordNet. CC BY 4.0 with WordNet attribution. Adapted into sharded JSON; proper-name extension and attributed literary quotations omitted.\nSource: https://github.com/globalwordnet/english-wordnet/tree/'+SOURCE['oewn'][1]+'\n\nBangla word glosses: Ankur English–Bengali dictionary via Rafi Kamal, Ridmik Dictionary (2012), GPL v2. Separate word-level meanings, not matched to individual English senses. Exact duplicate and malformed rows removed; source and license included.\nSource: https://github.com/rafi-kamal/Bangla-Dictionary/tree/'+SOURCE['ridmik'][1]+'\n',encoding='utf-8')
    shutil.rmtree(OUT,ignore_errors=True);temp.rename(OUT)
    print(json.dumps(manifest|{'shards':len(shards),'bytes':sum(p.stat().st_size for p in OUT.iterdir())},indent=2))
if __name__=='__main__':
    ap=argparse.ArgumentParser();ap.add_argument('--source-dir',type=pathlib.Path,default=ROOT/'.dictionary-sources')
    args=ap.parse_args();build(args.source_dir.resolve())
