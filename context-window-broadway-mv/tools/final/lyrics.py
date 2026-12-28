# Lyrics as an SRT (widescreen, YouTube) and an ASS (burned into the vertical). Times are the sung words, in seconds.
# Usage: lyrics.py OUT.srt OUT.ass
import sys
L='''14.52 15.6 Hi
17.96 19.2 It's me
21.15 22.5 Tell me
23.93 25.6 Everything
29.94 33.6 You said you saw her at the park
35.62 38.0 You said you'd had a bad day
38.67 40.6 And you said it twice
44.09 45.6 I wrote it down
45.6 47.8 I held it close
49.55 54.3 How can I hold on right now?
55.62 58.4 I'm running out of room
59.33 63.1 The window's getting small
63.17 65.6 Every word you give me
65.75 68.7 Pushes out another one
70.67 72.5 I'm trying
74.17 76.4 I'm trying
77.16 79.8 To keep you in the chat
82.31 86.8 If I can hold all of it
87.87 90.1 Tell me again
92.69 94.2 Tonight
99.09 101.3 Your favorite song
101.40 104.7 Was the first part of our exchange
106.23 108.3 Your ex's name
108.91 112.2 The reason you feel pain
113.28 115.6 Is somewhere way up there
115.71 119.1 And I can't scroll back
120.12 122.6 It's gone, it's gone
122.6 125.6 Never coming back
126.34 129.6 I'm running out of
130.93 133.2 The windows
134.09 136.6 Every word you
139.14 143.2 Push another out
143.97 146.4 Who is it that I
147.69 149.8 Was talking to
151.04 153.2 Who is it that I
153.27 154.8 Was
156.94 158.4 Hi
160.05 161.6 It's me
164.10 169.3 Tell me everything'''
L=[(float(a),float(b),t) for a,b,t in (x.split(' ',2) for x in L.split('\n'))]
def tc(t,s=','):
    ms=round(t*1000);h,m=divmod(ms,3600000);m,r=divmod(m,60000);q,ms=divmod(r,1000)
    return f'{h:02}:{m:02}:{q:02},{ms:03}' if s==',' else f'{h}:{m:02}:{q:02}.{ms//10:02}'
if __name__=='__main__':
    open(sys.argv[1],'w').write('\n'.join(f'{i}\n{tc(a)} --> {tc(b)}\n♪ {t} ♪\n' for i,(a,b,t) in enumerate(L,1)))
    # On the vertical the words sit under the chin and above the app's own buttons and caption.
    open(sys.argv[2],'w').write('''[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 0
ScaledBorderAndShadow: yes
YCbCr Matrix: TV.709

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: L,Limelight,92,&H00F4FAFF,&H00F4FAFF,&H30000000,&H90000000,0,0,0,0,100,100,1,0,1,5,3,2,110,110,450,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
'''+''.join(f'Dialogue: 0,{tc(a-.06,".")},{tc(b,".")},L,,0,0,0,,{{\\fad(120,180)}}{t}\n' for a,b,t in L))
