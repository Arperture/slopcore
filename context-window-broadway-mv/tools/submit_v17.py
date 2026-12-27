# Builds the 4 video requests for greybox v17 and its stills. Usage: submit_v17.py ids-v17.json out.json
import json,sys,os
from plan_current import V,prompt
H=os.path.dirname(os.path.abspath(__file__))
new=json.load(open(sys.argv[1]))
old={r['index']:r['params'] for r in json.load(open(H+'/../prompts/video-v15/requests.json'))['requests']}
# clip: (index of the v15 request, file name part, stills to swap in, by position among the image references)
C={'21-22-scroll':(8,'21-22',{0:'21'}),'23-24-build':(9,'23-24',{1:'23b',2:'24'}),'25-26':(10,'25-26',{0:'25',1:'26'}),'27-28-push':(11,'27-28',{0:'27',1:'28'})}
STILL=' The image references are single moments: take the look, faces and set from them, and take every pose and movement of the dancers from the video reference.'
R=[]
for k,(n,f,sw) in C.items():
    p=json.loads(json.dumps(old[n])); p['prompt']=prompt(k)
    if n>8: p['prompt']=p['prompt'].replace('Character sheets are never shown as a shot.','Character sheets are never shown as a shot.'+STILL,1); assert STILL in p['prompt']
    p['medias'][0]['value']=new[f'v17c-{f}.mp4']
    im=[m for m in p['medias'] if m['role']=='image_references']
    for i,s in sw.items(): im[i]['value']=new[f's17-{s}.jpg']
    R.append(dict(index=n-7,params=p)); print(k,p['model'],p['resolution'],p['duration'],len(p['prompt']),[m['role'][:3] for m in p['medias']])
print('credits',2*sum(r['params']['duration'] for r in R))
json.dump({'requests':R},open(sys.argv[2],'w'),indent=1)
