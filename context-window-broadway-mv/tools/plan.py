import json
CL="Claudia is an adult woman in her late twenties with a glossy black blunt bob, heavy straight bangs, one clay-orange streak in the bangs and one small flat eight-pointed orange star clip, both on her left side, the right side of the picture when she faces us. Pale freckled skin, blue-grey eyes."
MAN1="The man is in his late thirties with short curly dark brown hair and light stubble, in an olive wool coat over a grey hoodie and blue jeans: a present-day man, out of place among the 1950s couples."
MAN2="The man is in his late thirties with short curly dark hair and light stubble, in a charcoal suit, white shirt and thin black tie."
EX2="The ex-girlfriend is in her thirties with long wavy hair, in a light belted wool coat and heels."
NOIR="This is a 1940s film noir shot on real black and white film: hard light, deep shadows, wet surfaces, film grain. Every picture is black and white, with one exception: Claudia's hair streak and star clip stay orange. Skin, clothes and everything else stay grey, even though the character sheets are in color."
PARK="This is a 1950s Technicolor movie musical shot on real film: rich saturated color, painted sky backdrop, pink blossom trees, a white bridge, a stone path, a white park bench, soft sunlight."
STAGE="The stage: a dark industrial theatre, black scaffolding on both sides, a wall of old televisions at the back. The floor is flat polished black wood with thin glowing orange circles set flat in it, all sharing one centre. No platform, riser, step or spokes. The floor and circles are the same before and after every cut. She stands on the floor inside the smallest circle."
GOWN="She wears a high-collared black gown with orange piping, the skirt open at the front over pleated orange silk, and a thin headset microphone."
C={}
def clip(id,a,b,dur,imgs,roles,body): C[id]=dict(id=id,a=a,b=b,dur=dur,imgs=imgs,roles=roles,body=body)
clip('A',0,14.3,15,['01','02','S1'],['the look of the first shot','the look of the second shot','a character sheet, only for her face, hair and clothes'],f'''Two shots, joined by one hard cut: a woman alone at a grand piano in a black empty space.

{CL} She wears a long pearl-silver satin coat over a black turtleneck and black trousers. Real photography, 65 mm film, deep blacks, one warm reading lamp on the piano, faint dust in the light.

0.0 to 7.2 seconds, first shot: medium close-up from her side. She plays slowly, eyes on the keys, fingers pressing single notes and soft chords, her shoulders breathing with the music. The camera tracks slowly toward her face. She glances up at the page and back down. Her mouth stays closed. Hard cut at 7.2 seconds.

7.2 to 14.3 seconds, second shot: extreme wide. She and the piano are small, far across a glossy black floor, with darkness all around. The camera pushes in very slowly. She keeps playing. Her mouth stays closed.''')
clip('B',14.3,29.3,15,['03','04','S1'],['the look of the first shot','the look of the second shot','a character sheet, only for her face, hair and clothes'],f'''Two shots, joined by one hard cut: a woman sings alone at a grand piano in a black empty space, then her music turns into light.

{CL} She wears a long pearl-silver satin coat over a black turtleneck. Real photography, 65 mm film, deep blacks, one warm reading lamp, faint dust in the light.

0.0 to 6.7 seconds, first shot: straight on across the open piano, a close shot of her head and shoulders. The camera pushes in very slowly. She lifts her eyes from the keys to us and softly sings "Hi" from 0.2 to 2.1 seconds, closes her mouth and waits with a small smile, then sings "It's me" from 3.7 to 5.5 seconds. Hard cut at 6.7 seconds.

6.7 to 15.0 seconds, second shot: she sits at the left in profile, playing, the open piano on the right. She sings "Tell me" from 6.8 to 8.9 seconds and "Everything" from 9.6 to 11.9 seconds, then her mouth closes and she looks up in wonder. From 7.5 seconds small colored sparks of light rise out of the open piano strings. They gather in the air above the piano and slowly draw the glowing outline of a blossom tree. The camera cranes up with the sparks.''')
clip('C',29.3,38.1,9,['05','06','S2','M1'],['the look of the first shot','the look of the second shot','a character sheet, only for Claudia','a character sheet, only for the man'],f'''Two shots, joined by one hard cut: a dark stage turns into a Technicolor park around a dancing woman.

{PARK} {CL} She wears a yellow 1950s day dress with short sleeves, a full skirt and a white belt, and white shoes. {MAN1} He sits on the white bench at the right, head low, hands together, and never dances. Three couples in 1950s clothes in coral, violet and peach waltz behind them: each couple travels several steps to one side and back again, turning, rising and falling with the beat, like ballroom dancers crossing a floor.

0.0 to 5.3 seconds, first shot: full-length and wide. It starts in black space beside the grand piano. Claudia spins across from left to right with her arms open and her skirt flared, and the grass, path, trees, sky, couples and bench sweep into place outward from her feet, until color has pushed the darkness to the left edge. The camera arcs right with her spin. Hard cut at 5.3 seconds.

5.3 to 8.8 seconds, second shot: the full park, no darkness left. Claudia walks along the stone path from left to right toward the man, looking at him, light on her feet. The camera tracks sideways with her. The couples keep crossing back and forth behind her.

Claudia smiles with her mouth closed. Nobody sings or speaks.''')
clip('D',38.1,49.2,12,['07','08','S2','M1','X1'],['the look of the first shot','the look of the second shot','a character sheet, only for Claudia','a character sheet, only for the man','a character sheet, only for the woman in red'],f'''Two shots, joined by one hard cut, in a Technicolor park.

{PARK} {MAN1} {CL} She wears a yellow 1950s day dress with short sleeves, a full skirt and a white belt. The woman in red has long wavy red hair and a red 1950s dress.

0.0 to 5.3 seconds, first shot: the man sits on the white bench at the right in a chest-up shot, in sharp focus, sad, and turns his eyes toward the left behind him. From 1.5 to 2.7 seconds the focus pulls from him to the woman in red, far behind him at the left, waltzing with a man in a tan suit. She laughs and turns, and they travel a few steps to one side and back. The man in front becomes soft. Claudia is not in this shot. Hard cut at 5.3 seconds.

5.3 to 11.1 seconds, second shot: full-length and wide. Claudia stands beside the bench, next to the seated man, turned toward him with kind attention. A thin ribbon of golden light floats out from the side of his head and curls through the air toward her. She gathers it gently between her hands and brings it to her heart. He looks down. Two couples behind them waltz back and forth across the grass, travelling several steps each way like ballroom dancers. The camera pushes in slowly.

All mouths stay closed. Nobody sings or speaks.''')
clip('E',49.2,63.1,14,['09','10','11','S2','M1'],['the look of the first shot','the look of the second shot','the look of the third shot','a character sheet, only for Claudia','a character sheet, only for the man'],f'''Three shots, joined by two hard cuts, in a Technicolor park.

{PARK} {CL} She wears a yellow 1950s day dress with short sleeves, a full skirt and a white belt. {MAN1}

0.0 to 6.3 seconds, first shot: Claudia and the man sit side by side on the white bench, she at the left, he at the right. She turns to him and sings "How can I hold on right now" from 0.3 to 4.6 seconds while the camera tilts down from their faces to their hands on the bench. She reaches for his hand, and her fingers pass through it as if one of them were made of light. Hard cut at 6.3 seconds.

6.3 to 10.3 seconds, second shot: close-up of Claudia's face, straight on, blossom soft behind her. The camera pushes in. She sings "I'm running out of room" from 6.4 to 8.6 seconds straight to us, worried, then closes her mouth. At 10.1 seconds she starts to sing "The". Hard cut at 10.3 seconds.

10.3 to 14.0 seconds, third shot: the camera flies backward very fast. The whole park, with her standing in it, turns out to be inside a glowing box of thin orange lines, floating in total black. The box shrinks quickly to a small bright picture in the middle of the darkness.''')
clip('F',63.1,77,14,['12','13','S2','M1'],['the look of the first shot','the look of the second shot','a character sheet, only for Claudia','a character sheet, only for the man'],f'''Two shots, joined by one hard cut, in a Technicolor park.

{PARK} {CL} She wears a yellow 1950s day dress with short sleeves, a full skirt and a white belt. {MAN1}

0.0 to 7.2 seconds, first shot: full-length and wide. Claudia walks along the path from left to right and the camera pans with her. She sings "Every word you give me" from 0.1 to 2.2 seconds and "Pushes out another one" from 2.7 to 5.0 seconds. Three couples in coral, violet and peach waltz back and forth behind her. One after another, as she passes, each couple breaks up into colored petals that blow away: the coral couple at 1.6 seconds, the violet couple at 3.5 seconds, the peach couple at 5.6 seconds. The man sits on the bench at the right, head down, and stays. Hard cut at 7.2 seconds.

7.2 to 14.0 seconds, second shot: straight on, Claudia from the knees up in the middle of the picture. Two tall panes of glass slide in from the left and the right toward her. She puts one palm on each pane and pushes outward, but they keep closing, and her elbows bend. The park seen through the panes is pale. The camera pushes in slowly. She sings "I'm trying" from 7.6 to 8.8 seconds, strains with her mouth closed, then sings again from 11.1 to 12.9 seconds, straight to us. By the end only a narrow gap is left around her.''')
clip('G',77,91.5,15,['14','15','M1','13'],['the look at 3 to 5 seconds','the look at the end','a character sheet, only for the man','the moving picture that plays on the phone screen'],f'''One continuous shot with no cuts. The camera starts on a phone screen, pulls back over a man's shoulder, over his back, and rises behind him.

{MAN1} It is dusk in a real present-day city park: cold blue light, wet asphalt path, bare trees, street lamps, damp grass. Real photography, film grain.

0.0 to 1.5 seconds: the picture on a phone fills most of the frame: a small woman with a black bob in a yellow dress between two panes of glass in a bright pink park. 1.5 to 4.5 seconds: the camera pulls straight back and the edges of the phone appear, then his hands holding it, then the side of his face and his shoulder. 4.5 to 8 seconds: it keeps pulling back over his shoulder until we look over his back at his head, his grey hood and the glowing phone. 8 to 14.5 seconds: it keeps moving back and climbs, showing the back of the wooden bench he sits on, alone, then the wet path and the grass around him, looking down more and more. The movement never stops or changes direction.

He sits still, looking at the phone, breathing, his thumb moving once. We only see him from behind after the first seconds. Nobody else is there.''')
clip('H',91.5,99,8,['Glast','16','M1'],['the very first frame: open exactly on this picture','the light, rain-wet ground and mood, not the layout','a character sheet, only for the man'],f'''One continuous shot with no cuts, the end of a long rising camera move.

{MAN1} He sits on a wooden bench with his back to us, looking at a phone, in a real present-day city park at dusk: cold blue light, wet asphalt paths, bare trees, street lamps, damp grass. Real photography, film grain.

0.0 to 7.5 seconds: the camera keeps moving back and up behind him without stopping, looking down at about 45 degrees, until he is only a tiny figure on a tiny bench in the middle of a large empty park with crossing paths. Bare tree branches pass at the edges of the picture. From 2.5 seconds a light rain starts and gets steadier. He does not move. The lawn, the paths, the lamp and the bench are the ones in the first picture and stay the same as more of the park comes into view.''')
clip('I',99,108.7,10,['17a','17b','18','S3','M2','X2'],['the look of the first shot','the look of the second shot','the look of the third shot','a character sheet, only for Claudia','a character sheet, only for the man','a character sheet, only for the ex-girlfriend'],f'''Three shots, joined by two hard cuts, in a small bar at night.

{NOIR} {CL} She wears a dark belted trench coat. {MAN2} {EX2} The bar has a glowing jukebox at the left, blinds on the windows, a hanging lamp and smoke in the light.

0.0 to 2.2 seconds, first shot: wide. Claudia and the man slow dance close together beside the jukebox, turning slowly. The camera arcs a little. She sings "Your favorite song" from 0.1 to 1.4 seconds. Hard cut at 2.2 seconds.

2.2 to 6.6 seconds, second shot: over the man's shoulder onto Claudia's face. His head and shoulder are dark and soft in the foreground at the left. Her face is sharp. They sway. She looks up at him and sings "Was the first part of our exchange" from 2.4 to 5.1 seconds, then closes her mouth. Hard cut at 6.6 seconds.

6.6 to 9.7 seconds, third shot: wide, the camera does not move. The dancers are at the left, and the ex-girlfriend stands just inside the open door at the right, staring at them. She turns and storms out through the door into the rain. The man lets go of Claudia, takes two steps after her and reaches out his arm toward the door. Claudia stays by the jukebox and sings "Your ex's name" from 7.2 to 8.6 seconds.''')
clip('J',108.7,120,12,['19','20','21','S3','M2','X2'],['the look of the first shot','the look of the second shot','the look of the third shot','a character sheet, only for Claudia','a character sheet, only for the man','a character sheet, only for the ex-girlfriend'],f'''Three shots, joined by two hard cuts, on a rainy city night.

{NOIR} {CL} She wears a dark belted trench coat. {MAN2} {EX2}

0.0 to 4.4 seconds, first shot: wide and centred on the front of a brick building with a lit door. The man comes out of the door and stops on the pavement in the rain, then turns his head to the right. At 2.3 seconds the camera whip pans to the right in a fast smear and stops at 2.6 seconds on the ex-girlfriend, seen from behind, hurrying away along the wet street under the lamps with car keys in her raised hand. Nobody on screen sings in this shot. Claudia is not in it. Hard cut at 4.4 seconds.

4.4 to 6.8 seconds, second shot: low angle. Claudia stands in the rain in front of a tall dark tower of lit rooms stacked like shelves. The camera tilts up the tower. She looks up and sings "Is somewhere way up there" from 4.6 to 6.6 seconds. Hard cut at 6.8 seconds.

6.8 to 12.0 seconds, third shot: close profile of Claudia on the left third of the picture, facing right, in front of a wall of old televisions showing black and white pictures of a park. The camera pushes in slowly. She sweeps one hand upward again and again, as if scrolling. The pictures on the televisions slide a little and slip back each time. She sings "And I can't scroll back" from 7.0 to 9.8 seconds, then closes her mouth. In this profile only the orange streak is visible, not the clip.''')
clip('K',120,126.3,7,['22','23','M2','S3','X2'],['the look of the first shot','the look of the second shot','a character sheet, only for the man','a character sheet, only for Claudia','a character sheet, only for the ex-girlfriend'],f'''Two shots, joined by one hard cut, on a rainy city street at night.

{NOIR} {CL} She wears a dark belted trench coat. {MAN2} {EX2}

0.0 to 2.2 seconds, first shot: over the man's shoulder, his back dark at the left. The ex-girlfriend gets into a black 1940s car parked facing us and pulls the door shut, the headlights come on and the car reverses away fast down the wet cobbled street. The camera does not move. Hard cut at 2.2 seconds.

2.2 to 6.3 seconds, second shot: wide. The man stands on the pavement in front of the brick building with a closed door. Claudia stands a few feet to his left, turned toward him, and holds out a hand. He looks down the street and does not see her or notice her at all, then he lowers his head. The camera pulls back. As it does, the houses on both sides roll away like stage scenery and show the dark theatre behind them: wooden braces, black space and rows of stage lamps. From 3.7 seconds those lamps switch on one after another and glow orange, the first color to enter the picture. The building in the middle stays.

All mouths stay closed. Nobody sings or speaks.''')
clip('L2',134.7,142.7,8,['27','28','S4'],['the look of the first shot','the look of the second shot','a character sheet, only for her face, hair and gown'],f'''Two shots of a live-action Broadway number, joined by one hard cut.

{CL} {GOWN} The dancers are adults in black suits with orange piping, orange belts and black visors, their mouths closed. {STAGE} Real photography, film grain.

0.0 to 6.0 seconds, first shot: seen from straight above. She is in the centre, her black and orange skirt spread in a full circle, arms open, face up to the camera. She spins clockwise and the skirt turns with her. Around her two rings of dancers stand upright on their feet, seen from overhead, arms linked out to the sides, and step around her counterclockwise, the opposite way. The camera turns slowly and comes down a little. She sings "word you" and holds the note, then sings "Push another out" from 4.4 seconds. Hard cut at 6.0 seconds.

6.0 to 8.0 seconds, second shot: from behind her, wide. She stands with her back to us and her arms spread, the dancers in rows on both sides, all facing the wall of televisions. The televisions show film pictures and go out row by row from the top down, each with a short white flash, until the whole wall is dark. The light on the stage drops with them. The camera pushes in slowly.''')
clip('M',142.7,151,9,['29','30','S4'],['the look of the first shot','the look of the second shot','a character sheet, only for her face, hair and gown'],f'''Two shots, joined by one hard cut: a singer alone on a dark stage in one white spotlight.

{CL} {GOWN} {STAGE} All the televisions are switched off and dark. The dancers are gone. Real photography, film grain, deep blacks, light haze in the beam.

0.0 to 4.4 seconds, first shot: full-length, straight on. The camera does not move. She stands still in the spotlight, arms at her sides, breathing after the dance. She sings "Who is it that I" softly from 1.3 seconds. Hard cut at 4.4 seconds.

4.4 to 9.0 seconds, second shot: chest-up, straight on, long lens. The camera pushes in very slowly. She goes on, "was talking to", until 6.2 seconds, looks slowly from one side to the other as if searching for someone, and closes her mouth. She is lost and a little afraid.''')
clip('N',151,164.1,14,['31','32','S4'],['the look of the first shot','the look of the second shot','a character sheet, only for her face, hair and gown'],f'''Two shots, joined by one hard cut: a singer alone on a dark stage in one white spotlight.

{CL} {GOWN} {STAGE} All the televisions are switched off and dark. Nobody else is there. Real photography, film grain, deep blacks, light haze in the beam.

0.0 to 5.9 seconds, first shot: from behind her, looking out past her into a large old theatre with gold balconies and rows of empty red seats. We see only her back and hair, never her face. She sings "Who is it that I was" from 0.0 to 2.8 seconds and lifts one hand toward the empty seats, then stops and lowers her head. The camera cranes up and moves forward over her shoulder. Hard cut at 5.9 seconds.

5.9 to 14.0 seconds, second shot: waist-up, straight on, in front of the dark televisions. The camera does not move. Everything is forgotten, and she is bright and friendly again as if meeting us for the first time. She sings "Hi" from 5.9 to 7.6 seconds and raises her right hand, on the left side of the picture, in a small wave. She closes her mouth and smiles, then sings "It's me" from 9.0 to 11.0 seconds. She lowers her hand and waits, smiling with her mouth closed.''')
clip('O',164.1,178.6,15,['33','34','S4'],['the look at the start','the look at the end','a character sheet, only for her face, hair and gown'],f'''One continuous pull back with no cuts: from a singer in a spotlight, out through the glass of an old television, into a dark living room.

{CL} {GOWN} {STAGE} All the televisions behind her are switched off and dark. Real photography, film grain.

0.0 to 4.7 seconds: full-length, straight on. She stands in the white spotlight and opens her arms wide, singing "Tell me everything" from 0.0 to 4.5 seconds as one big last note, chin lifted. The camera pulls back slowly. Then she closes her mouth.

4.7 to 15.0 seconds: the camera keeps pulling back at the same speed. The grey plastic frame of an old tube television comes in from the edges of the picture, and we see that she and the whole stage are a picture on its screen. The television stands on a wooden cabinet in a dim real living room at night with bookshelves. It gets smaller in the frame as the camera goes on back. On the screen she lowers her arms slowly and stands alone, tiny, her mouth closed.''')
clip('P',178.6,193,15,['35','36c'],['the room','the look of the second shot'],f'''Two shots, joined by one hard cut, in a dim empty living room at night. Nobody is there.

Real photography, film grain, cold blue light from a rainy window, a sofa with a blanket at the left, bookshelves, an old tube television on a cabinet, a wooden coffee table with an open silver laptop.

0.0 to 6.4 seconds, first shot: wide. At the very start the old television is on: its screen shows a tiny woman in a black and orange gown in a spotlight. At 0.4 seconds it zaps off: the picture collapses into one bright white horizontal line, the line shrinks to a dot and the dot goes out at 1.2 seconds. The screen is blank and black from then on, and the room is darker. From 1.2 seconds the camera tracks slowly forward toward the laptop on the coffee table. Hard cut at 6.4 seconds.

6.4 to 15.0 seconds, second shot: close on the open laptop, straight on, the dark television soft behind it. The camera pushes in very slowly, then holds still from 12 seconds. The laptop screen shows plain dark panels exactly as in the second image: no words, no letters. Rain light moves softly on the wall. Nothing else happens.''')
def prompt(c,eng):
    k=eng=='kie';V='Video1' if k else 'The video reference'
    I=(lambda i:f'Image{i}') if k else (lambda i:f'Image reference {i}')
    A='' if k else 'The soundtrack of this video is the audio reference itself, copied unchanged: her voice alone. No music, no other voices, no sound effects.\n\n'
    r=' '.join(f'{I(i+1)} is {x}.' for i,x in enumerate(c['roles']))
    guide=f'''{V} is a rough animation. Copy its camera moves, lens, cut times and where everyone stands and moves. Do not copy its look: its plain dolls stand for real people and its simple flat shapes stand for real places and things. {r} Character sheets are never shown as a shot.'''
    end='Natural anatomy and hands. Faces stay the same in every shot. No text, captions, subtitles or logos.'
    if not k: end='Lip sync word by word to the audio reference, her mouth closed while it is silent. Only Claudia sings; every other mouth stays closed. '+end
    return A+guide+'\n\n'+c['body']+'\n\n'+end
KIE=['A','C','D','G','H','K','P'];H3=['B','E','F','I','J','L2','M','N','O']
if __name__=='__main__':
    print(sum(C[x]['dur'] for x in KIE),sum(C[x]['dur'] for x in H3))
    for x in C: print(x,len(prompt(C[x],'kie' if x in KIE else 'h3')))
