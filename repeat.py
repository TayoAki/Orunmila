import urllib.request,json,uuid,time,os
base=os.getenv('BASE','http://127.0.0.1:3150')
key=str(uuid.uuid4())
def call(action,provider='Arctic Shift'):
 req=urllib.request.Request(base+'/api/monitor',json.dumps(dict(key=key,action=action,config=dict(provider=provider,name='Sample',auto=False,terms='meeting, appointment',classes=['type']*7,subs='SaaS',minutes=5))).encode(),headers={'Content-Type':'application/json','Origin':base,'x-local':'1'})
 return json.load(urllib.request.urlopen(req))
def poll():
 for _ in range(25):
  d=call('poll')
  if not d['running']:
   assert not d['error'],d['error']
   assert d['checked']>0
   return d
  time.sleep(1)
 raise Exception('Timeout')
try:
 for provider in ['Reddit','Bazzly']:
  call('configure',provider);time.sleep(.5);print(provider,call('poll')['error']);call('stop')
 call('configure');a=poll();print('first',a['checked'],len(a['events']))
 assert call('check')['last']==a['last']
 time.sleep(31);call('check');b=poll()
 ids=[x['row']['url'] for x in b['events']]
 assert len(ids)==len(set(ids)) and b['last']>a['last']
 print('second',b['checked'],'unique',len(ids),'deduplication, cooldown passed')
finally:
 call('stop');assert not call('poll')['active']
