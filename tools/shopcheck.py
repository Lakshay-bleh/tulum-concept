"""is every name, note and brewing word on this page still on the shop's page? python tools/shopcheck.py PAGES.json  (text saved from a real browser view)"""
import json,re,subprocess,sys
n=lambda s:re.sub(r'[^a-z0-9%é]+',' ',s.lower()).strip()
P=json.load(open(sys.argv[1]));B=json.loads(subprocess.check_output(['node','--input-type=module','-e',"import{COFFEES}from'./src/data.js';console.log(JSON.stringify(COFFEES))"]));bad=0
for b in B:
    r=P[b['href'].replace('https://www.tulum.coffee','')];t=n(r['text'])
    if r['status']!=200:bad+=1;print('PAGE',b['id'],r['status'])
    for k in(b['name'],*b['notes'],*b['facts'],*b['says'].split(',')):
        if n(k) not in t:bad+=1;print('NOT ON PAGE',b['id'],'|',k)
print(len(B),'coffees checked,',bad,'differences')
