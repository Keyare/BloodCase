"""Extract player-facing Case 005 text from the reviewed paper prototype."""
import json,re,pathlib
base=pathlib.Path(__file__).parent
import sys
src=pathlib.Path(sys.argv[1] if len(sys.argv)>1 else base.parent.parent / 'cases/canada/Bloodcase-Stage-C-Case-005-Pilot-Rev4.md').read_text()
src=re.sub(r'\bAlex\b','Evan',src)  # Current playable pseudonym; historical identities unchanged.
sections=re.split(r'(?m)^#{2,3} (.+)\n',src)
scenes=[]
for heading,block in zip(sections[1::2],sections[2::2]):
    if 'PLAYER:\n' not in block: continue
    id='H1' if heading.startswith('Case intake — H1') else 'FILE' if heading.startswith('The case file') else heading.split(' — ')[0]
    title='The Missing Hours' if id=='H1' else 'The case file' if id=='FILE' else heading.split(' — ',1)[1]
    player=block.split('PLAYER:\n',1)[1]
    story=re.split(r'(?m)^(?:CROWN \| (?:Prompt|Objective):|\[|\*[^*])',player,1)[0].strip()
    if id=='H1':
        story=story.replace('**The Missing Hours** 🇨🇦\n\n','').replace('British Columbia, September 2016.\n\n','',1)
    scene={'id':id,'title':title,'story':story}
    if re.fullmatch('D[1-6]',id):
        scene['roles']={}
        for side in ('CROWN','DEFENCE'):
            part=player.split(side+' | Objective: ',1)[1]
            objective=part.splitlines()[0]
            prompt=re.search(r'(?m)^'+side+r' \| Prompt: (.+)$',player)
            assert prompt,(id,side,'role-specific prompt missing')
            choices=re.findall(r'(?m)^- ([ABC]) \(([012])\) (.*?) \*\*Feedback:\*\* (.+)$',part)[:3]
            assert len(choices)==3,(id,side,choices)
            scene['roles']['prosecution' if side=='CROWN' else 'defence']={'objective':objective,'prompt':prompt.group(1),'options':[{'letter':a,'points':int(b),'text':c,'feedback':d} for a,b,c,d in choices]}
        scene['next']='Continue'
    elif id=='H3': scene['next']='Choose your role'
    elif id=='E5': scene['next']='Play again'
    else:
        nav=re.findall(r'(?m)^\[([^\]\n]+)\]\s*$',player)
        assert nav,id
        scene['next']=nav[0]
    scenes.append(scene)
    if id=='D4':
        ruling=player.split('PLAYER (after choice, distinct historical result):',1)[1]
        ruling=re.split(r'(?m)^\*[^*]',ruling,1)[0].strip()
        scenes.append({'id':'D4r','title':'The judge’s ruling','story':ruling,'next':'Continue the trial'})
assert [s['id'] for s in scenes]==['H1','H2','H3','FILE','D1a','D1b','D1','D2a','D2b','D2','D3a','D3b','D3','D4a','D4b','D4c','D4','D4r','D5a','D5','D6a','D6','E1','E2','E3','E4','E5'],[s['id'] for s in scenes]
assert sum(len(v['options']) for s in scenes for v in s.get('roles',{}).values())==36
assert all(s['story'] for s in scenes)
assert sum(s['story'].count('](#evidence-') for s in scenes)==3
details={
'evidence-appeal':{'title':'Surveillance stills','story':'The two images came from footage recorded near Seymour and Hastings at 1:27 p.m. on September 8. The initial police appeal described an unidentified man estimated to be about 30, in a baseball cap, dark jacket and jeans, carrying two bags. The age was an estimate from the appeal, not confirmed identity or age.'},
'evidence-mansion':{'title':'The West End mansion','story':'Gabriola Mansion was built in 1900–1901 for Benjamin Tingley Rogers, founder of the BC Sugar Refinery, and designed by Samuel Maclure. Its sandstone came from Gabriola Island. It is a designated heritage building and one of the last grand homes in the West End.'},
'evidence-gesture':{'title':'The reported gesture','story':'Officers reported that when asked how Mina died, Evan briefly brought his hand over his mouth and his fingers to his nose. This is an observed gesture as described by the officers, not a record of an act against Mina. Its significance is disputed; the interview was not filmed.'}}
out=base/'dist'/'case.json'
metadata={k:v for k,v in json.loads(out.read_text()).items() if k not in ('scenes','details','recognition','correct')} if out.exists() else {}
metadata.update(briefingDate='September 2016',countryCode='CA')
out.write_text(json.dumps({**metadata,'scenes':scenes,'details':details,'recognition':['R. v. Mack','R. v. Grandinetti','R. v. Griffin','R. v. Schneider','R. v. White','R. v. Nette','R. v. Harbottle'],'correct':'R. v. Schneider'},ensure_ascii=False,indent=2))
print(f'{len(scenes)} screens, 36 alternatives, 3 inline evidence links')
