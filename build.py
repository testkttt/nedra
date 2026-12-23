# Собирает автономный nedra.html: код, стили и шрифт в одном файле
import base64,re,sys,os
src=os.path.join(os.path.dirname(os.path.abspath(__file__)),'src') if os.path.isdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'src')) else 'src'
root=os.path.dirname(os.path.abspath(__file__))
fd=os.path.join(root,'fonts')
h=open(src+'/index.html',encoding='utf-8').read()
R={'cyrillic':'U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116','latin':'U+0000-00FF,U+2000-206F,U+2190-21FF,U+2212'}
css=''.join("@font-face{font-family:'Balsamiq Sans';font-weight:%s;font-display:block;src:url(data:font/woff2;base64,%s) format('woff2');unicode-range:%s}"%(w,base64.b64encode(open(f'{fd}/balsamiq-sans-{s}-{w}-normal.woff2','rb').read()).decode(),r) for s,r in R.items() for w in (400,700))
h,n=re.subn(r'<link href="https://fonts[^>]+>',lambda m:'<style>'+css+'</style>',h);assert n==1
h=re.sub(r'<script src="(\w+\.js)"></script>',lambda m:'<script>\n'+open(f'{src}/{m[1]}',encoding='utf-8').read().replace('</script','<\\/script')+'\n</script>',h)
assert 'src="' not in h and 'https://' not in h
out=sys.argv[1] if len(sys.argv)>1 else root+'/nedra.html'
open(out,'w',encoding='utf-8',newline='\n').write(h);print(out,len(h.encode()))
