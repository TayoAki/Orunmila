exec(open('livefeedtest.py').read().split("calls=[]")[0])
p.clock.install()
calls=[]
def handle(route):
 assert route.request.post_data_json['provider']=='reddit';kind=route.request.post_data_json['kind']
 calls.append(kind)
 count=len(calls)//2
 rows=[] if kind=='posts' else [dict(signal=True,brand='Cal.com',full=True,kind='Comment',title='Example '+str(count),body='Matching comment '+str(count),sub='SaaS',created=int(time.time()*1000),url='https://www.reddit.com/r/SaaS/comments/abc/_/def'+str(count)+'/')]
 route.fulfill(json=dict(checked=100,rows=rows,newest=int(time.time()*1000)))
p.route('**/api/signals',handle)
click('Live updates · Off');p.get_by_label('Signal source').select_option('reddit');assert p.get_by_label('Signal refresh interval').input_value()=='0.25';click('Start live updates')
p.get_by_text('Matching comment 1',exact=True).wait_for()
nav('Leads')
p.clock.fast_forward(15100)
p.wait_for_function("JSON.parse(localStorage.baz1).all[0].signals.length===2")
nav('Brand Signals');p.get_by_text('Matching comment 2',exact=True).wait_for()
p.locator('.signalSync summary').click();click('Stop live updates');p.clock.fast_forward(601000)
assert len(calls)==4
print('Automatic second check at 15 seconds, cross-tab refresh and timer cancellation passed with a controlled clock.')
b.close();pw.stop()
