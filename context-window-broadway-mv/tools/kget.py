import json,glob,os,subprocess as sp
from kie import curl,bal
from concurrent.futures import ThreadPoolExecutor as T
os.makedirs('out',exist_ok=True)
def f(p):
    k=os.path.basename(p)[:-5]
    d=curl('https://api.kie.ai/api/v1/jobs/recordInfo?taskId='+json.load(open(p))['data']['taskId'])['data']
    s=d.get('state');r=f'{k} {s} credits {d.get("creditsConsumed")} {d.get("failMsg") or ""}'
    if s=='success' and not os.path.exists(f'out/{k}.mp4'):
        j=d.get('resultJson');u=(json.loads(j)['resultUrls'] if j else d['response']['resultUrls'])[0]
        l=curl('-X','POST','https://api.kie.ai/api/v1/common/download-url','-H','Content-Type: application/json','-d',json.dumps({'url':u}))['data']
        sp.run(['curl','-sSf','-o',f'out/{k}.mp4',l])
        r+=' '+str(os.path.getsize(f'out/{k}.mp4'))
    return r
print('\n'.join(T(6).map(f,sorted(glob.glob('k/*.json')))),'\nbalance',bal())
