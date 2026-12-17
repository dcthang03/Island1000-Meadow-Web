"""Commit a Verified checkpoint only after Blender, simulation and browser checks."""
from library import *

base=ROOT/'reports/streets'
def read(name):
    return json.loads((base/(name+'.json')).read_text(encoding='utf8'))

rows=json.loads((ROOT/'streets-manifest.json').read_text(encoding='utf8'))
models=read('models')
assert len(rows)==73 and models['originalManifest']==digest(MANIFEST)
assert models['originals']==87 and models['version']==VERSION and models['frames']==375
for name,asset in models['sheets'].items():
    assert digest(ASSETS/'streets'/(name+'.webp'))==asset['sha256']
assert len(models['sheets'])==5
for name,r in rows.items():
    assert r['render']=='Rendered' and r['test'] in ('Packed','Verified'),name
    assert digest(PROJECT/r['model'])==models['models'][name]['sha256']==r['hash']
    for frame,sha in r['frames'].items():
        assert digest(ROOT/'renders/streets'/name/frame)==sha
    assert models['models'][name]['maxProjectionError']<.001
checks={}
for run in 'live controls fallback journey viewer game preview acceptance mobile result'.split():
    proof=read('test-'+run)
    assert proof['passed'] and not proof['errors'] and proof['art_version']==VERSION,run
    checks[run]=proof['at']
assert len(read('acceptance'))==24 and read('journey')['lampErrors']==0
t=read('transit')
assert t['opens']==t['closes'] and not (t['stalls']+t['offRoad']+t['overlaps'])
assert len(t['stations'])==20 and len(t['routes'])==4
fleet=[v for r in t['routes'].values() for v in r['vehicles']]
assert len(fleet)==8 and min(v['laps'] for v in fleet)>=3
for name in 'island-day island-night yellow electric-seats electric-night transfer pilot-grid corner sweep bus-yellow light-electric'.split():
    assert (ROOT/'renders/streets/previews'/(name+'.webp')).stat().st_size>0,name
assert len(read('baseline'))==len(read('result'))==4
stats=dict(before=read('baseline'),after=read('result'),browser=checks,elapsed=t['elapsed'],tests=t['tests'],
           opens=t['opens'],minLaps=min(v['laps'] for v in fleet),maxLaps=max(v['laps'] for v in fleet))
(base/'evidence.js').write_text('const evidence = '+json.dumps(stats,indent=2)+';\n',encoding='utf8')
for r in rows.values():r['test']='Verified'
manifest=ROOT/'streets-manifest.json'
tmp=manifest.with_suffix('.tmp')
tmp.write_text(json.dumps(rows,indent=2),encoding='utf8')
os.replace(tmp,manifest)
print('Verified',len(rows),'models,',len(checks),'Chrome tests,',t['tests'],'swept points')
