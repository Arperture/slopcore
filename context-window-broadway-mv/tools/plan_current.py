# Prompts for every clip that the current greybox changed. The older ones in prompts/ made the rough cuts; plan.py has them.
import os,sys
sys.path.insert(0,os.path.dirname(__file__))
from plan import STAGE,GOWN,CL,MAN1,PARK,NOIR,EX2,MAN2
STAGE=STAGE.replace('a wall of old televisions at the back','one wall of old televisions at the back: a flat, even grid, exactly 8 across and 6 high, every set the same size and the same model, touching, with plain pale blue-grey glowing screens and no pictures on them. The wall has this same shape, size and grid from the moment it is complete to the end, before and after every cut')
SKY="White squares in the sky of the rough animation stand for small painted clouds."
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
clip('14-16-rise',77.0,99.0,22,'GH_shots14-16',[('14-new','the look at 3 to 5 seconds'),('15','the look at 14 seconds'),('16','the light, wet ground and mood at the end, not the layout'),('M1','a character sheet, only for the man'),('13-new','the moving picture that plays on the phone screen')],f'''One continuous shot with no cuts. The camera starts on a phone screen, pulls back over a man's shoulder, over his back, and rises behind him until he is tiny in a huge empty park.

{MAN1.split(': a present')[0]}. It is dusk in a real present-day city park: cold blue light, wet asphalt path, bare trees, street lamps, damp grass. Real photography, film grain.

0.0 to 1.5 seconds: the picture on a phone fills most of the frame: a small woman with a black bob in a yellow dress between two panes of glass, in a black space with a thin white wireframe ground and bench. 1.5 to 4.5 seconds: the camera pulls straight back and the edges of the phone appear, then his hands holding it, then the side of his face and his shoulder. 4.5 to 8 seconds: it keeps pulling back over his shoulder until we look over his back at his head, his grey hood and the glowing phone. 8 to 14.5 seconds: it keeps moving back and climbs, showing the back of the wooden bench he sits on, alone, then the wet path and the grass around him, looking down more and more. 14.5 to 22 seconds: the same move goes on without a pause, farther back and higher, until we look down at about 45 degrees and he is a tiny figure on the bench in the middle of the park, with wet paths, street lamps with pools of light and bare trees all around. A light rain starts at about 16 seconds. The movement never stops, never cuts and never changes direction, and the light stays the same cold blue dusk from the first moment to the last.

He sits still, looking at the phone, breathing, his thumb moving once. Nobody else is there. All mouths stay closed.''')
NOIR2=NOIR.replace("Skin, clothes and everything else stay grey","Skin, clothes, lips and everything else stay grey")
BAR="A small 1940s bar at night: a low little stage with a dark curtain and a standing microphone at the left, a square of pale parquet as the dance floor at the right, two windows with bright blinds, one door in the back wall, a bar counter with stools far right, a few small tables with candles, hanging lamps, smoke in the light."
TRENCH="She wears a dark belted trench coat."
GHOST="The ghost is the same woman in the same dress and the same pose, but see-through and made only of pale white and grey light: fine horizontal scan lines, thin bands that slip sideways for a moment, small square pieces missing, like a broken video signal. No color, no skeleton, nothing frightening."
BLANK="The ex-girlfriend's face is completely smooth, like an unfinished statue or a face rubbed out of a photograph: no eyes, no nose, no mouth. It is quiet and sad, not frightening: no wounds, no gore."
N3=[('S3','a character sheet, only for Claudia'),('M2','a character sheet, only for the man'),('X2','a character sheet, only for the ex-girlfriend')]
clip('17-20-bar',99.0,113.1,15,'I_shots17-20_bar',[('17-new','the look of the first shot'),('18-new','the look of the second shot'),('19-new','the look of the third shot'),('20-new','the look of the fourth shot')]+N3,f'''Four shots, joined by three hard cuts, all in the same small bar. A singer on a little stage, and a couple slow dancing in front of her: a memory that is starting to be forgotten.

{NOIR2} {BAR} {CL} {TRENCH} {MAN2} {EX2} The couple never look at Claudia.

0.0 to 2.2 seconds, first shot: wide. Claudia stands on the little stage at the microphone and sings "Your favorite song" from 0.1 to 1.4 seconds. The man and the ex-girlfriend slow dance close together on the pale dance floor, turning slowly. The camera pushes in slowly. Hard cut at 2.2 seconds.

2.2 to 6.6 seconds, second shot: Claudia at the microphone at the left, in sharp focus, singing "Was the first part of our exchange" from 2.4 to 5.1 seconds, then closing her mouth and watching them. The dancing couple turn past at the right, close to the camera, dark and out of focus. Hard cut at 6.6 seconds.

6.6 to 9.7 seconds, third shot: close on the couple. They turn until we look past the back of the man's head at the ex-girlfriend's face. As her face comes around to us from 7.7 to 8.5 seconds, its features melt away. {BLANK} From 8.6 seconds her whole body turns into a ghost made of light. {GHOST} He does not notice and keeps dancing. Claudia is not in this shot; her voice sings "Your ex's name" from 7.2 to 8.6 seconds. Hard cut at 9.7 seconds.

9.7 to 14.1 seconds, fourth shot: wider, the camera pushes in slowly. The man goes on slow dancing with the ghost, holding her exactly as he held the woman, turning slowly on the pale dance floor. She gets thinner and thinner, with more and more gaps, but she stays in his arms and never walks away. The door stays shut. He looks down at her, sad. Behind them at the left Claudia sings "The reason you feel pain" from 9.9 to 12.5 seconds on the little stage.''')
clip('21-22-scroll',113.1,120.0,7,'J_shots21-22_scroll',[('21-new','the look of the first shot'),('22-new','the look of the second shot')]+N3,f'''Two shots, joined by one hard cut, in the same small bar. A memory scrolls upward out of reach, the way old messages scroll off the top of a chat.

{NOIR2} {BAR} The bar has no ceiling, only black above. {CL} {TRENCH} {MAN2} There is only one man and he appears only once in every picture. {EX2} She is only seen as a ghost here. {GHOST}

0.0 to 2.4 seconds, first shot: wide, straight on. At the right, on a slab of pale parquet with rounded corners set in the floor, the man and the ghost of the ex-girlfriend are slow dancing, seen from the side: he is on the right, facing left, fully visible from the first frame, and the ghost is on the left, facing him, inside his arms. The ghost has no face: a smooth blank, no eyes, no nose, no mouth. Her whole body is broken into horizontal scan lines with gaps between them; she has no glowing outline. They hold each other until 0.7 seconds. Then the ghost lifts straight up out of his arms in one quick smooth flick, and in a second flick at 1.2 seconds she is gone into the black above, breaking up into small white square specks that drift and fade. He stays on the floor and looks up after her, his arms still up in the dance hold, holding nobody. At 1.9 seconds the slab he stands on slides up too, carrying him to well above head height. Claudia stands at the left, off the stage, looks up after them and sings "Is somewhere way up there" from 0.2 to 2.2 seconds. Hard cut at 2.4 seconds.

2.4 to 6.9 seconds, second shot: from high up, looking down. The man stands alone on the floating slab. Claudia stands on the floor below and looks up. She stretches one arm up toward him and sings "And I can't scroll back" from 2.6 to 5.4 seconds. The slab flicks upward at 3.6 and 4.7 seconds, just out of reach of her fingers, and leaves the top of the picture. The man never looks at her. She stays there alone with her arm up, then slowly lowers it.''')
DANCERS="The dancers are adults in black suits with orange piping, orange belts and black gloves with orange fingertips, bare faces with nothing over their eyes, each one a different person, their mouths closed. They dance like trained Broadway dancers: long flowing arm lines, soft elbows and wrists, weight rolling from foot to foot, bodies that lean and turn, one shape melting into the next and running down the line like a wave, everyone slightly different. In the lines every dancer keeps their own spot: feet planted flat on the floor with real weight and a small shadow under them, knees bending, hips moving over the feet. Nobody slides, drifts, floats or changes place. Never stiff, never frozen in a pose, never marching, no arms held up in a V."
clip('23-24-build',120.0,129.0,9,'K_shots23-24_build',[('23a','the look at the start: the empty bar'),('23b','the look in the middle: the stage, gown and dancers appearing out of the black'),('24','the look at the end: the whole stage'),('S3','a character sheet, Claudia at the start'),('S4','a character sheet, Claudia at the end: face, hair and gown')],f'''One continuous pull back with no cuts, straight on, always moving away from her, never pushing in. A woman stands in an empty black and white bar while the room disappears around her, and then a huge orange and black theatre builds itself around her out of the darkness.

{CL} She is the same woman from first frame to last, in the same place, the centre of the picture.

0.0 to 3.0 seconds: {NOIR2} {BAR} {TRENCH} Nobody else is there. She faces us, full-length, looking around, and sings "It's gone, it's gone, never coming back" from 0.1 to 5.0 seconds. One after another, things blink out of existence and leave nothing behind: the bar counter, the microphone, the windows, the tables and lamps, the door, the little stage, the walls, and last the floor. By 3.0 seconds she stands softly lit in total black.

3.0 to 6.3 seconds: color comes into the picture, warm orange. Everything now appears in empty space, piece by piece, the way the bar went. Three thin glowing orange circles light up on the floor around her feet. Stage lamps high above switch on from the middle outward. A flat black floor spreads out from under her. From her feet upward a band of small square orange and white sparks climbs her body from 3.5 to 5.0 seconds: below it the grey trench coat has become the finished gown, and when it passes her face her skin has its natural color. She looks down at the gown, then up. {GOWN} Old televisions appear one by one floating in the dark, already switched on, and slide together into the wall behind her, from the middle outward, one flat even grid 8 across and 6 high, complete by 6.0 seconds; after that no set moves, changes size or changes its screen. In rows on both sides of her, dancers form out of square specks of white and orange light, each standing on their own spot with both feet on the floor, and are already dancing. {DANCERS} Black scaffolding and tall orange walls rise at the back and sides. Her arms open wide.

6.3 to 9.0 seconds: everything is finished and solid. The camera keeps pulling back at the same speed and rises a little, revealing how large the stage is, until the whole theatre stage is in the picture inside its gold arch and she is small in the middle of it. She sings "I'm running out of" from 6.3 to 8.9 seconds, arms open, the dancers moving together. {STAGE} Real photography, film grain.''')
clip('25-26',129.0,134.7,6,'L1_shots25-26',[('25','the look of the first shot'),('26','the look of the second shot'),('S4','a character sheet, only for her face, hair and gown')],f'''Two shots of a live-action Broadway number, joined by one hard cut.

{CL} {GOWN} {DANCERS} {STAGE} Real photography, film grain.

0.0 to 3.5 seconds, first shot: she walks forward toward us and the camera moves back ahead of her at the same speed, full-length to the knees. She sings "The windows" from 1.9 to 3.3 seconds, one hand near her face, the other arm sweeping out to the side. Behind her on both sides the dancers stay where they are, feet planted, while she walks away from them toward us. They dance on the spot in one long flowing phrase: arms sweep from side to side, rise, and melt into the next line, without bouncing. Hard cut at 3.5 seconds.

3.5 to 5.7 seconds, second shot: a fast smooth push in to a close-up of her face, the wall of televisions behind her. She looks into the camera and begins to sing "Every word" from 5.1 seconds.''')
clip('27-28-push',134.7,142.7,8,'L2_shots27-28',[('27','the look of the first shot'),('28-new','the look of the second shot'),('S4','a character sheet, only for her face, hair and gown')],f'''Two shots of a live-action Broadway number, joined by one hard cut.

{CL} {GOWN} The dancers are adults in black suits with orange piping, orange belts and black gloves with orange fingertips, bare faces with nothing over their eyes, each one a different person, their mouths closed. They dance like trained Broadway dancers: long flowing arm lines, soft elbows and wrists, weight rolling from foot to foot, bodies that lean and turn, one shape melting into the next and running down the line like a wave, everyone slightly different. In the lines every dancer keeps their own spot: feet planted flat on the floor with real weight and a small shadow under them, knees bending, hips moving over the feet. Nobody slides, drifts, floats or changes place. Never stiff, never frozen in a pose, never marching, no arms held up in a V. {STAGE} Real photography, film grain.

0.0 to 3.6 seconds, first shot: seen from straight above. She is in the centre, her black and orange skirt spread in a full circle, arms open, face up to the camera. She spins clockwise and the skirt turns with her. Around her two rings of dancers, upright on their feet and turned the way they travel, walk around her counterclockwise, the opposite way, in smooth real steps with each foot set down firmly, their arms out to the sides rising and falling as one slow wave that runs round each ring. The camera turns slowly and comes down a little. She finishes singing "word you" by 1.0 second, then closes her mouth. Hard cut at 3.6 seconds.

3.6 to 8.0 seconds, second shot: one smooth push in, straight on, from the waist up to a close-up of her face, ending with her face filling the frame. She stands still in the centre, looks straight into the camera and sings "Push another out" from 4.4 to 7.9 seconds, holding the last word. Her arms lift a little on "push" and settle again. She stays in sharp focus while everything behind her goes softly out of focus. Behind her the dancers stop being there: one after another, from 4.0 to 6.9 seconds, each one breaks up into small square specks of white and orange digital noise that drift away, until the stage is empty. Behind them the wall of televisions goes out, set by set, each with a short white flash, from the edges of the wall inward, from 4.4 to 7.8 seconds, so the last ones to go dark are the ones around her head. The stage light drops with them and only her face stays lit. No dancer walks off, and nobody is hurt.''')
SONG={'04-one-take','07-08','09-10','11-cube','13-walls','17-20-bar','21-22-scroll','23-24-build','25-26','27-28-push'}
def prompt(id):
    c=V[id];r=' '.join(f'Image reference {i+1} is {x[1]}.' for i,x in enumerate(c['imgs']))
    s='The soundtrack of this video is the audio reference itself, copied unchanged: her voice alone. No music, no other voices, no sound effects.\n\n' if id in SONG else ''
    e='Lip sync word by word to the audio reference, her mouth closed while it is silent. Only Claudia sings; every other mouth stays closed. ' if id in SONG else ''
    return f'''{s}The video reference is a rough animation. Copy its camera moves, lens, cut times and where everyone stands and moves. Do not copy its look: its plain dolls stand for real people and its simple flat shapes stand for real places and things. {r} Character sheets are never shown as a shot.{' '+SKY if id in ('04-one-take','07-08','09-10','11-cube') else ''}

{c['body']}

{e}Natural anatomy and hands. Faces stay the same in every shot. No text, captions, subtitles or logos.'''
if __name__=='__main__':
    d=os.path.join(os.path.dirname(__file__),'../prompts/current-greybox');os.makedirs(d,exist_ok=True)
    for k in V:
        open(f'{d}/{k}.txt','w').write(prompt(k)+'\n');print(k,V[k]['a'],V[k]['b'],V[k]['dur'],'s',len(prompt(k)),'characters')
