# Prompts for every clip that greybox v11 changed. The older ones in prompts/ made the rough cuts; plan.py has them.
import os,sys
sys.path.insert(0,os.path.dirname(__file__))
from plan import CL,MAN1,PARK,NOIR,EX2,MAN2
DRESS="She wears a yellow 1950s day dress with short sleeves, a full skirt and a white belt, and white shoes."
SHEETS=[('S2','a character sheet, only for Claudia'),('M1','a character sheet, only for the man')]
UNSEEN="He never notices her: he does not look at her, turn to her or react to her."
V={}
def clip(id,a,b,dur,ref,imgs,body): V[id]=dict(a=a,b=b,dur=dur,ref=ref,imgs=imgs,body=body)
clip('04-one-take',21.0,37.6,17,'BC_shots03-04_one-take (from 21.0)',[('04-new','the look at the start'),('05-new','the look at 9 seconds'),('06-new','the look at the end')]+SHEETS,f'''One continuous tracking shot with no cuts. A singer at a grand piano in a dark empty space, and a Technicolor park grows around her out of lights.

{PARK} {CL} At the piano she wears a long pearl-silver satin coat over a black turtleneck. {MAN1} {UNSEEN}

0.0 to 5.3 seconds: she plays the piano in profile and sings "Tell me" from 0.1 to 2.2 seconds and "Everything" from 2.9 to 5.2 seconds. Small colored lights rise from the open piano and draw one glowing tree after another, until every tree in the park is drawn in lights. The lights turn into real blossom trees. Grass spreads under and around the piano, then the path, water, bridge, bushes, bench and sky. The camera cranes up and back.

5.3 to 7.0 seconds: she stands up from the piano. A ribbon of the same lights winds around her once, and her silver coat becomes a yellow 1950s day dress with short sleeves, a full skirt and a white belt. The piano stays where it is.

7.0 to 13.3 seconds: she walks to the right along the grass and the camera tracks sideways with her at the same speed. The piano leaves the picture on the left. She sings "You said you saw her at park" from 8.9 to 12.0 seconds. Three couples in 1950s clothes in coral, violet and peach glide across the grass behind her in a slow, smooth ballroom waltz, travelling and turning. No jive, no bouncing, no kicks.

13.3 to 16.6 seconds: she walks around the back of a white park bench where the man already sits, head low. She stands behind the bench, rests both hands on its top rail and leans in beside him, singing "You'd had a bad day" from 14.6 to 16.5 seconds. The camera pushes in on the two of them.''')
clip('07-08',37.6,49.2,12,'D_shots07-08',[('07-new','the look of the first shot'),('08-new','the look of the second shot')]+SHEETS,f'''Two shots, joined by one hard cut, in a Technicolor park.

{PARK} {CL} {DRESS} {MAN1} {UNSEEN}

0.0 to 5.8 seconds, first shot: the camera is beside the bench at the height of his shoulder, looking slightly up. The man is in profile, large, at the left. Claudia stands behind the bench, hands on its top rail, leaning in, her face visible behind him. The focus starts on his face and she is soft. From 0.9 to 1.4 seconds the focus pulls to her face and he becomes soft. She sings "And you said it twice" from 1.1 to 2.3 seconds, then closes her mouth and watches him. Hard cut at 5.8 seconds.

5.8 to 11.6 seconds, second shot: from the front, both of them, she behind the bench and he seated. A thin ribbon of golden light floats out from the side of his head and curls into her hand. She sings "I wrote it down" from 6.5 to 7.5 seconds and "I held it close" from 8.0 to 9.5 seconds, bringing the light to her heart. Then she walks behind him to the right end of the bench, one hand sliding along the rail. Two couples glide in a slow ballroom waltz far behind. The camera pushes in slowly.''')
clip('09-10',49.2,59.5,11,'E_shots09-10',[('09-new','the look of the first shot'),('10-new','the look of the second shot')]+SHEETS,f'''Two shots, joined by one hard cut, in a Technicolor park.

{PARK} {CL} {DRESS} {MAN1} {UNSEEN}

0.0 to 6.3 seconds, first shot: she stands behind the bench at his shoulder and sings "How can I hold on right now" from 0.3 to 4.6 seconds. She reaches out to lay her hand on his shoulder, and the hand passes straight through it as if one of them were made of light. She looks at her hand. He feels nothing. The camera pushes in. Hard cut at 6.3 seconds.

6.3 to 10.3 seconds, second shot: close-up of her face past his blurred shoulder at the left edge. She has reached the right end of the bench, both hands on the rail, and there is no more bench. She sings "I'm running out of room" from 6.4 to 8.6 seconds straight to us, worried, then closes her mouth. At 10.1 seconds she starts to sing "The". The camera pushes in slowly.''')
clip('11-cube',59.5,70.3,11,'F1_shot11_cube',[('11a','the look at the start and in the middle: the park as a glowing cube in space'),('11b','the look at the end: the white wireframe world')]+SHEETS,f'''One continuous camera move with no cuts, out into black space and back in. A Technicolor park turns out to be a hologram inside a glowing cube, and it comes apart.

{PARK} The park is a block of ground with a sky backdrop at the back, held inside a cube drawn with thin glowing orange lines. Everything outside the cube is black empty space. {CL} {DRESS} {MAN1} {UNSEEN} He stays seated, head low. Three couples in coral, violet and peach waltz slowly at the back.

0.0 to 2.3 seconds: Claudia stands behind the right end of the bench, hands on its rail, and sings "window's getting small" from 0.0 to 3.6 seconds, holding the last word. The camera flies backward very fast, out through the open front of the cube, until the cube is small in the middle of the darkness.

2.3 to 3.6 seconds: the cube floats and turns slowly, always in the same direction. It keeps turning through the whole shot.

3.6 to 7.0 seconds: the camera moves steadily back in, into the park. Claudia walks to the left behind the bench, one hand sliding along its rail, singing "Every word you give me" from 3.7 to 5.8 seconds. The couples dissolve into digital noise, one couple after another: the coral couple at 5.0 seconds, the violet couple at 6.2 seconds, the peach couple at 7.3 seconds. Each body breaks into small square pixels of black, white and its own color, and the pixels drift away into space. The blossom trees flicker like a bad signal and vanish, one after another, from 4.8 to 7.0 seconds. The sky goes out in vertical strips and leaves black.

7.0 to 9.0 seconds: she walks around the left end of the bench to the front, singing "Pushes out another one" from 6.3 to 8.6 seconds. From the back of the park toward us, the ground, the water, the bridge and the round bushes lose their color and become a thin white wireframe on black, like an old computer model: a grid for the ground, white lines for the bridge and bushes. No trees are left.

9.0 to 10.8 seconds: she walks in front of the bench from left to right. As she does, the man dissolves into the same square digital noise and is gone. The bench is empty and turns into white wireframe lines. She stops in front of the middle of the bench and turns to us, mouth closed. Only Claudia stays real and in full color, softly lit so her black hair stands out from the black.''')
clip('13-walls',70.3,77.0,7,'F2_shot13_walls',[('13-new','the look of the shot')]+SHEETS[:1],f'''One shot with no cuts. A woman in full color stands in a black and white wireframe world while two walls of glass close in on her.

{CL} {DRESS} Real photography of a real woman. Around her everything is black empty space with thin white wireframe lines: a grid for the ground, an empty wireframe park bench right behind her, a wireframe bridge at the left and round wireframe bushes. No trees, no grass, no sky, no other people. A soft light from behind separates her black hair from the black.

0.0 to 6.7 seconds: straight on, Claudia from the knees up in the middle of the picture. Two tall panes of pale glass with bright edges slide in from the left and the right toward her. She puts one palm on each pane and pushes outward, but they keep closing, and her elbows bend. She sings "I'm trying" from 0.4 to 1.6 seconds, strains with her mouth closed, then sings again from 3.9 to 5.7 seconds, straight to us. The camera pushes in slowly. By the end only a narrow gap is left around her.''')
clip('14-15-phone',77.0,91.5,15,'G_shots14-15',[('14-new','the look at 3 to 5 seconds'),('15','the look at the end'),('M1','a character sheet, only for the man'),('13-new','the moving picture that plays on the phone screen')],f'''One continuous shot with no cuts. The camera starts on a phone screen, pulls back over a man's shoulder, over his back, and rises behind him.

{MAN1.split(': a present')[0]}. It is dusk in a real present-day city park: cold blue light, wet asphalt path, bare trees, street lamps, damp grass. Real photography, film grain.

0.0 to 1.5 seconds: the picture on a phone fills most of the frame: a small woman with a black bob in a yellow dress between two panes of glass, in a black space with a thin white wireframe ground and bench. 1.5 to 4.5 seconds: the camera pulls straight back and the edges of the phone appear, then his hands holding it, then the side of his face and his shoulder. 4.5 to 8 seconds: it keeps pulling back over his shoulder until we look over his back at his head, his grey hood and the glowing phone. 8 to 14.5 seconds: it keeps moving back and climbs, showing the back of the wooden bench he sits on, alone, then the wet path and the grass around him, looking down more and more. The movement never stops or changes direction.

He sits still, looking at the phone, breathing, his thumb moving once. Nobody else is there. All mouths stay closed.''')
clip('22-car',120.0,122.2,4,'K_shots22-23 (first 2.2 seconds)',[('22-new','the look of the shot'),('M2','a character sheet, only for the man'),('X2','a character sheet, only for the ex-girlfriend')],f'''One shot with no cuts, on a rainy city street at night.

{NOIR.replace(", with one exception: Claudia's hair streak and star clip stay orange. Skin, clothes and everything else stay grey, even though the character sheets are in color",", even though the character sheets are in color")} {MAN2} {EX2}

0.0 to 2.2 seconds: over the man's shoulder, his back dark at the left. A black 1940s car stands seen from behind: trunk, rear window, license plate without readable letters, two small dim taillights. The ex-girlfriend sits in it, and the car drives forward, away from us, down the wet cobbled street and gets smaller. It never reverses and we never see its front. The camera does not move. All mouths stay closed.''')
SONG={'04-one-take','07-08','09-10','11-cube','13-walls'}
def prompt(id):
    c=V[id];r=' '.join(f'Image reference {i+1} is {x[1]}.' for i,x in enumerate(c['imgs']))
    s='The soundtrack of this video is the audio reference itself, copied unchanged: her voice alone. No music, no other voices, no sound effects.\n\n' if id in SONG else ''
    e='Lip sync word by word to the audio reference, her mouth closed while it is silent. Only Claudia sings; every other mouth stays closed. ' if id in SONG else ''
    return f'''{s}The video reference is a rough animation. Copy its camera moves, lens, cut times and where everyone stands and moves. Do not copy its look: its plain dolls stand for real people and its simple flat shapes stand for real places and things. {r} Character sheets are never shown as a shot.

{c['body']}

{e}Natural anatomy and hands. Faces stay the same in every shot. No text, captions, subtitles or logos.'''
if __name__=='__main__':
    d=os.path.join(os.path.dirname(__file__),'../prompts/greybox-v11');os.makedirs(d,exist_ok=True)
    for k in V:
        open(f'{d}/{k}.txt','w').write(prompt(k)+'\n');print(k,V[k]['a'],V[k]['b'],V[k]['dur'],'s',len(prompt(k)),'characters')
