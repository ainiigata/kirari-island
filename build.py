from pathlib import Path
from base64 import b64encode
import json
base=Path(__file__).resolve().parent
app=base/'app'
def uri(path,mime):
    return 'data:'+mime+';base64,'+b64encode(path.read_bytes()).decode('ascii')
audio={p.stem:uri(p,'audio/mpeg') for p in sorted((app/'assets/voice').glob('*.mp3'))}
images={p.name:uri(p,'image/webp') for p in sorted((app/'assets').glob('*.webp')) if p.stem!='voyage'}
html=(app/'index.html').read_text()
html=html.replace('href="assets/shell.svg"','href="'+uri(app/'assets/shell.svg','image/svg+xml')+'"')
html=html.replace('src="assets/shell.svg"','src="'+uri(app/'assets/shell.svg','image/svg+xml')+'"')
for name in ('island','games','puzzle','blocks','records','ocean'):
    css=(app/(name+'.css')).read_text().replace('assets/voyage.webp',uri(app/'assets/voyage.webp','image/webp'))
    html=html.replace('<link rel="stylesheet" href="'+name+'.css">','<style>\n'+css+'\n</style>')
html=html.replace('<script src="voice.js"></script>','<script>window.ISLAND_IMAGES='+json.dumps(images,separators=(',',':'))+';window.ISLAND_VOICE_SOURCES='+json.dumps(audio,separators=(',',':'))+';</script>\n<script src="voice.js"></script>')
for name in ('voice','props','games','ocean','records','island'):
    html=html.replace('<script src="'+name+'.js"></script>','<script>\n'+(app/(name+'.js')).read_text()+'\n</script>')
credit=(app/'assets/voice/CREDITS.txt').read_text()
html=html.replace('</head>','<!--\n'+credit+'-->\n</head>')
base.joinpath('index.html').write_text(html)
print('HTML',len(html.encode()),'bytes;',len(images)+1,'illustrations;',len(audio),'audio clips')
