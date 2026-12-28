# Builds the video requests for the clips the current greybox changed. Usage: submit_v15.py ids-a.json ids-b.json out.json
import json,sys
from plan_current import V,prompt,SONG
ids={}
for f in sys.argv[1:3]: ids.update(json.load(open(f)))
KEY={'04-one-take':'04','07-08':'07-08','09-10':'09-10','11-cube':'11','13-walls':'13','14-16-rise':'14-16','17-20-bar':'17-20','21-22-scroll':'21-22','23-24-build':'23-24','25-26':'25-26','27-28-push':'27-28'}
I={'04-new':'ba2e9b86-88b0-4107-8936-0e07d77e28b7','05-new':'e32800b8-2efe-41cf-b8e5-9987b3c9c8e5','06-new':'7de8c321-0c55-47da-8bb2-2d1ad528a6b2','08-new':'a1a85e1b-d4b7-42a4-8b3b-7aeda463adcf','11b':'a6ced9bc-89d7-474f-928e-252143260ee4','13-new':'13fc0a94-199e-4af2-b593-f3f7f18f4e13','14-new':'c63475e5-5fd9-4ca4-a54a-e80f53d5d620','15':'d5795b73-4ca9-4b1a-84ea-ec48bdd9f3f3','16':'fa69f9bc-2806-4456-ae9f-05e0ad373b24','18-new':'ff48604d-844c-41b9-afbb-8d80984d3f7c','19-new':'22c0a0e5-8273-4f43-aecd-12209244142f','23a':'5c8806fe-4058-47e2-ac28-ca84b5304b38','23b':'3a9026cf-032f-4b6a-bccf-34e841e9c6e3','24':'5b4b043a-c25c-475a-8e43-f00ccc37f6ee','25':'6072e321-c547-4cee-9736-d86baf07c66b','26':'abc6d0b8-6d09-429f-9f8e-659e05e352ee','28-new':'92ae9763-f5f4-4057-a5b7-a213040cb4ab',
'S2':'fe916c8b-442e-4be2-93df-a264a531e008','S3':'cb9d8ebd-7f71-48ca-9c62-dc2ad2815456','S4':'f3e2c1ff-a2d4-436c-8ced-44342b06b6d8','M1':'1f2bc39f-d425-45e3-a13a-81d997006bd0','M2':'43ce1b7a-56be-4c18-a753-6b26fde1a910','X2':'f9cc1821-a763-484f-96d4-0fa0a005a391'}
for k in ('07','09','10','17','20','21','22'): I[k+'-new']=ids[f'st-{k}.jpg']
I['11a']=ids['st-11a.jpg'];I['27']=ids['st-27.jpg']
R=[]
for n,(k,f) in enumerate(KEY.items()):
    m=[{'value':ids[f'v15c-{f}.mp4'],'role':'video_references'}]+[{'value':I[x[0]],'role':'image_references'} for x in V[k]['imgs']]
    if k in SONG: m.append({'value':ids[f'v15v-{f}.mp3'],'role':'audio_references'})
    p=dict(prompt=prompt(k),duration=V[k]['dur'],aspect_ratio='16:9',medias=m)
    if k=='04-one-take': p.update(model='seedance_2_6_flash',mode='omni_reference',resolution='1080p',generate_audio=True)
    elif k=='14-16-rise': p.update(model='seedance_2_5',mode='omni_reference',resolution='480p',draft=True,generate_audio=False)
    else: p.update(model='minimax_h3',resolution='2K')
    R.append(dict(index=n+1,params=p));print(n+1,k,p['model'],p['duration'],len(m))
json.dump({'requests':R},open(sys.argv[3],'w'),indent=1)
