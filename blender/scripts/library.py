"""Production metadata, file contracts and atomic checkpoints."""
from pathlib import Path
import time, json, hashlib, os, sys

ROOT = Path(__file__).resolve().parents[1]
PROJECT = ROOT.parent
sys.dont_write_bytecode = True
sys.path[:0] = [str(ROOT),str(ROOT/'.deps')]
WORK = ROOT/'.work'
WORK.mkdir(exist_ok=True)
STYLE = ROOT/'config/architectural_realism_v1.json'
ART = json.loads(STYLE.read_text(encoding='utf8'))
VERSION = ART['art_version']
APPROVED = ART['approved']
STUDY = ROOT/'studies/proportions'
PREVIOUS = ROOT/'rollback/phase2.json'
RENDERS = ROOT/'renders'/VERSION
ASSETS = PROJECT/'assets/models'/VERSION
REPORT = ROOT/'reports'/VERSION
REPORT.mkdir(parents=True,exist_ok=True)
MANIFEST = ROOT/'production-manifest.json'
CONFIG = json.loads((ROOT/'config/production.json').read_text(encoding='utf8'))
LOCK = json.loads((ROOT/'config/approved.json').read_text(encoding='utf8'))
CAT = {a['id']:a for a in CONFIG}
PHASES = {'parliament':'B','landmarks':'C','harbor':'D','ships':'E','2x2':'F','4x4':'G'}
HOUSE = ('2x2','4x4')


def digest(p):
    return hashlib.sha256(Path(p).read_bytes()).hexdigest()


def locked():
    for key,hashes in APPROVED.items():
        for path,sha in [(STUDY/'models'/f'{key}-C.blend',hashes['blend']),
                         (STUDY/'images'/f'{key}-C.png',hashes['png'])]:
            if digest(path)!=sha: raise ValueError('Approved C source changed: '+str(path))
    for name,expected in LOCK['lock'].items():
        if name.endswith('.blend'):
            copy=PROJECT/name.replace('blender/models/','blender/models/houses/')
            if digest(copy)!=expected:
                raise RuntimeError('Approved production copy changed: '+str(copy))
        if digest(PROJECT/name)!=expected:
            raise RuntimeError('Approved file changed: '+name)


def signature(a):
    # Hash common components and only the recipes used by the selected family.
    group = 'residential' if a['kind'] in HOUSE else 'civic' if a['phase'] in 'BC' else 'maritime'
    common = ['studio','worker','library']
    files = [STYLE, ROOT/'components/realism.py'] + [ROOT/'scripts'/(k+'.py') for k in common]
    files += list((ROOT/'materials').glob('*.py'))
    files += [ROOT/'components'/(k+'.py') for k in ['meshkit','roofs/__init__','garden']]
    chapter = {'A':'houses','B':'parliament','C':'landmarks','D':'harbor','E':'ship','F':'small','G':'large'}[a['phase']]
    files += [p for p in (ROOT/'components'/group).glob('*.py') if p.stem in ('base','__init__',chapter)]
    files += list((ROOT/'components'/'architecture').glob('*.py'))
    if a['kind'] not in HOUSE: files.append(ROOT/'components/monuments.py')
    if a['phase']=='A': files += [ROOT/'components/houses.py',ROOT/'config/houses.json']
    if a['phase'] in 'CFG':
        for folder in ['vegetation','furniture','columns','doors','windows']:
            files += list((ROOT/'components'/folder).glob('*.py'))
    tag = ''.join(digest(x) for x in sorted(files))+json.dumps(a,sort_keys=True)
    return hashlib.sha256(tag.encode()).hexdigest()


def spec(a):
    key,kind,phase = a['id'],a['kind'],a['phase']
    stem = a.get('name',key)
    model = ('houses/'+kind) if kind in HOUSE else kind
    row = dict(id=key,label=a['label'],phase=phase,kind=kind,art_version=VERSION,blend='blender/models/'+VERSION+'/'+model+'/'+stem+'.blend',
               status='Pending',test='Pending',error='',renderSeconds=None,history=[])
    if kind in HOUSE:
        paths=[kind+'/'+stem,'lights/'+stem]
        size=[896,1024] if kind=='2x2' else [1792,1568]
        sizes=[size,size]
        base='houses-blender'
    elif phase in 'BC':
        base='landmarks-blender'
        paths=['day/'+key,'lights/'+key]
        sizes=[[1152,1080],[800,750]] if phase=='B' else [[800,750],[480,450]]
    elif phase=='D':
        base='harbor-blender'
        paths=['quay','quay-lights']
        sizes=[[1848,1100],[1260,750]]
    else:
        base='harbor-blender'
        paths=['ship-out','ship-in','ship-turn','ship-out-lights','ship-in-lights','ship-turn-lights']
        sizes=[[576,480],[432,360],[2304,1440]]*2
    row['webp']=['assets/models/'+VERSION+'/'+base+'/'+p+'.webp' for p in paths]
    row['dimensions']=sizes
    return row


def load():
    if MANIFEST.exists():
        rows=json.loads(MANIFEST.read_text(encoding='utf8'))
        if any(r.get('art_version')!=VERSION for r in rows.values()):
            old=json.loads(PREVIOUS.read_text(encoding='utf8'))
            for key,r in list(rows.items()):
                if r.get('art_version')==VERSION: continue
                if r!=old[key] or digest(PROJECT/r['blend'])!=r['blendHash']:
                    raise ValueError('Back up changed source before migration: '+key)
                rows[key]=spec(CAT[key])
                rows[key]['previousBlendHash']=r['blendHash']
        return {k:rows[k] if k in rows else spec(a) for k,a in CAT.items()}
    return {a['id']:spec(a) for a in CONFIG}


def save(rows):
    temp=MANIFEST.with_suffix('.tmp')
    temp.write_text(json.dumps(rows,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
    os.replace(temp,MANIFEST)


def progress(rows,key,state,**kw):
    r=rows[key]
    r.update(status=state,**kw)
    r['history'].append([time.strftime('%Y-%m-%d %H:%M:%S'),state])
    save(rows)
    print(key,state,r['error'][:200],flush=True)


def master(key,light=False,frame=0):
    if key=='steamship':
        return RENDERS/'animation'/('%02d%s.png'%(frame,'-lamp' if light else ''))
    return RENDERS/('lights' if light else 'hd')/(key+'.png')


def complete(row):
    if row.get('art_version')!=VERSION or row['status'] not in ('Rendered','Integrated','Verified'):
        return False
    web=[PROJECT/p for p in row['webp']]
    sources=[master(row['id'],light,i) for light in (False,True)
             for i in range(49 if row['id']=='steamship' else 1)]
    if not all(p.is_file() for p in [PROJECT/row['blend'],*web,*sources]): return False
    if row['status']=='Verified':
        return (row.get('webHashes')==[digest(p) for p in web] and
                row.get('masterHashes')==[digest(p) for p in sources])
    return True


def includes(a,target):
    return target in ('all','resume',a['phase'],a['id'],a['kind']) or (
        a['kind'] in HOUSE and target in ('houses',a['name'].split('-')[-1]))
