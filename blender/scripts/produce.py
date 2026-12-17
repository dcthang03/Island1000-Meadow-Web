"""Run outside bpy to recover from a driver error and bound batch memory."""
from library import *
import argparse, subprocess, collections
if sys.platform=='win32':
    import msvcrt
    guard=(WORK/'production.lock').open('a+b')
    try:
        msvcrt.locking(guard.fileno(),msvcrt.LK_NBLCK,1)
    except OSError:
        sys.exit('Another production batch is active.')

p=argparse.ArgumentParser()
p.add_argument('target',nargs='?',default='resume')
p.add_argument('--force',action='store_true',help='Render saved models again')
p.add_argument('--rebuild',action='store_true',help='Replace generated models, preserving the three approved C originals')
p.add_argument('--cpu',action='store_true')
p.add_argument('--no-pack',action='store_true')
args=p.parse_args()
exe=os.getenv('BLENDER_EXE') or str(Path(sys.executable).parents[3]/'blender.exe')
locked()
rows=load()
if args.target!='status': save(rows)
if args.target=='status':
    print(collections.Counter(r['status'] for r in rows.values()))
    sys.exit()
selection=[a for a in CONFIG if includes(a,args.target)]
if not selection and args.target!='atlas':
    p.error('Unknown model, family or group')
pending=[]
for a in selection:
    r=rows[a['id']]
    # Script edits are applied only by explicit --rebuild, never on resume.
    unchanged=complete(r) and digest(PROJECT/r['blend'])==r.get('blendHash')
    if not unchanged or args.force or args.rebuild:
        pending.append(a['id'])


def batch(ids,cpu):
    command=[exe,'-b','--factory-startup','--python-exit-code','1','-P',str(ROOT/'scripts/worker.py'),'--',*ids]
    if cpu: command.append('--cpu')
    if args.rebuild: command.append('--rebuild')
    if args.force: command.append('--force')
    # A worker that crashes before writing its own first checkpoint must still be retried.
    active=load()
    for key in ids:
        row=active[key]
        if row['status']=='Verified' and not complete(row):
            # Do not reuse a damaged turn sheet or a corrupted intermediate.
            row['frames']=[]
        if row['status'] in ('Verified','Rendered','Integrated'):
            progress(active,key,'Pending',test='Pending')
    print('Batch',ids,'CPU' if cpu else 'GPU',flush=True)
    with (REPORT/'production.log').open('a',encoding='utf8') as log:
        result=subprocess.run(command,cwd=PROJECT,stdout=log,stderr=subprocess.STDOUT)
    updated=load()
    for key in ids:
        if not complete(updated[key]) and updated[key]['status']!='Failed':
            progress(updated,key,'Failed',error='Blender exit '+str(result.returncode))
    return [k for k in ids if not complete(updated[k])]


for phase in 'AFGBCDE':
    queue=[k for k in pending if CAT[k]['phase']==phase]
    count=5 if phase=='F' else 3
    for start in range(0,len(queue),count):
        for k in batch(queue[start:start+count],args.cpu):
            batch([k],True)
rows=load()
print(collections.Counter(r['status'] for r in rows.values()))
packed=[PROJECT/'data/architecture.js',REPORT/'assets.json']
packed.extend(ASSETS/'houses-blender'/name for name in (
    'city.webp','city-lights.webp','library.js','thumbs.webp'))
needs_pack=args.target=='atlas' or not all(p.is_file() for p in packed) or any(
    r['status']=='Rendered' for r in rows.values())
if not args.no_pack and needs_pack and all(map(complete,rows.values())):
    from publish import publish
    publish()
if any(not complete(rows[k]) for k in pending):
    sys.exit(1)
