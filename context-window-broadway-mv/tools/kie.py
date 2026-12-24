import json,glob,subprocess as sp,os,sys,shutil
from concurrent.futures import ThreadPoolExecutor as T
from plan import C,KIE,prompt
key=open(os.path.expanduser('~/.kie_api_key')).read().strip();H='Authorization: Bearer '+key
R='/mnt/project-files/context-window-broadway/'
def curl(*a): return json.loads(sp.run(['curl','-sS','-H','@-',*a],input=H,capture_output=True,text=True).stdout)
def src(n):
    s={'S1':'claudia-1','S2':'claudia-2','S3':'claudia-3','M1':'man-1','M2':'man-2','X1':'ex-1','X2':'ex-2'}
    if n in s: return glob.glob(R+f'character-sheets/{s[n]}*.png')[0]
    if n in('36c','Glast'): return n+'.png'
    return glob.glob(R+f'final-stills/shot-{n}-*.png')[0]
def up(n):
    p=f'g/{n[2:]}.mp4' if n.startswith('v_') else src(n);ext=p[-4:]
    d=curl('-X','POST','https://kieai.redpandaai.co/api/file-stream-upload','-F','file=@'+p,'-F','uploadPath=refs','-F',f'fileName=r_{n}{ext}')
    assert d.get('code')==200,(n,d.get('code'),d.get('msg'));return n,d['data']['downloadUrl']
bal=lambda:curl('https://api.kie.ai/api/v1/chat/credit').get('data')
def submit(ks):
    os.makedirs('k',exist_ok=True)
    ks=[k for k in ks if not os.path.exists(f'k/{k}.json')]
    need=sorted({n for k in ks for n in C[k]['imgs']}|{'v_'+k for k in ks})
    U=dict(T(5).map(up,need));print(len(U),'uploaded, balance',bal())
    for k in ks:
        c=C[k]
        b={"model":"happywan/video","input":{"prompt":prompt(c,'kie'),"reference_image_urls":[U[n] for n in c['imgs']],"reference_video_urls":[U['v_'+k]],"reference_task_type":"reference","resolution":"1080P","aspect_ratio":"16:9","duration":c['dur'],"audio":False,"output_format":"mp4"}}
        json.dump(b,open(f'k/{k}.body','w'))
        open(f'k/{k}.json','w').write('submitted, no answer')
        r=curl('-X','POST','https://api.kie.ai/api/v1/jobs/createTask','-H','Content-Type: application/json','-d',f'@k/{k}.body')
        json.dump(r,open(f'k/{k}.json','w'));print(k,r.get('code'),r.get('msg'),(r.get('data') or {}).get('taskId'))
        if r.get('code')!=200: print('STOP');break
    print('balance',bal())
if __name__=='__main__': submit(sys.argv[1:])
