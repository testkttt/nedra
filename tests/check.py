import json,sys,os
f,n,name=sys.argv[1],int(sys.argv[2]),sys.argv[3]
if not os.path.exists(f):print(f'БАГ {name} запуск {n}: файл сохранения не появился');sys.exit(1)
r=json.load(open(f)).get('selftest')
if not r:print(f'БАГ {name} запуск {n}: нет отчёта');sys.exit(1)
print(f'ОТЧЁТ {name} запуск {n}:',json.dumps(r,ensure_ascii=False))
if 'crash' in r:sys.exit(1)
w,h=r['screen'][:2]
bad=[k for k,b in r['box'].items() if b['x']<0 or b['y']<0 or b['x']+b['w']>w or b['y']+b['h']>h]
c={'режим игры':r['mode']=='play','сенсорный экран':r['coarse'],'шрифт':bool(r['font']),'ходьба':abs(r['moved'])>5,'копание':r['dug']>0,'всё на экране':not bad,'без ошибок':not r['errors']}
if n==2:c['мир загружен из файла']=bool(r['loaded']) and r['money']>=777
for k,v in c.items():print('  ','ok ' if v else 'БАГ',k)
sys.exit(0 if all(c.values()) else 1)
