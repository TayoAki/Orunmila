exec(open('dashboard.py').read().split("nav('Overview')")[0])
import time
p.set_default_timeout(12000)
nav("Project Settings");p.locator("main").get_by_role("button",name="Opportunities").click()
click('Edit lists in bulk');p.get_by_role("textbox",name="Subreddits",exact=True).fill("SaaS")
nav("Brand Signals")
calls=[]
def handle(route):
 req=route.request.post_data_json
 calls.append(req['kind'])
 if len(calls)==5:return route.fulfill(status=429,json={'error':'Rate limit'})
 comment=req['kind']=='comments'
 n=len(calls)//3
 rows=[] if comment and n==0 else [dict(signal=True,brand='Cal.com',full=True,provider='Arctic Shift',kind='Comment' if comment else 'Post',title='Example',body=('Cal.com '+('x'*14500)+' END '+str(n)),sub='SaaS',created=int(time.time()*1000),url='https://www.reddit.com/r/SaaS/comments/abc/'+('_/def/' if comment else ''),parentBody='Parent post' if comment else '')]
 route.fulfill(json=dict(checked=100,rows=rows,newest=int(time.time()*1000)))
p.route('**/api/signals',handle)
click('Live updates · Off');click('Start live updates')
p.get_by_text('200 scanned',exact=False).wait_for()
click('Show more');assert 'END 0' in p.locator('.signalCard').inner_text()
click('Comment');field('Your comment','A reply to keep')
click('Refresh now')
p.get_by_text('Original Reddit post',exact=True).wait_for()
assert p.locator('.signalCard').count()==2
assert p.get_by_label('Your comment',exact=True).input_value()=='A reply to keep'
assert 'END 1' in p.locator('.signalCard').last.inner_text()
click('Original Reddit post');p.get_by_text('Parent post',exact=True).wait_for()
click('Refresh now');p.get_by_text('Rate limited.',exact=False).wait_for()
assert p.locator('.signalCard').count()==2
click('Stop live updates');p.reload();p.get_by_text('Live updates · Off').wait_for()
assert p.locator('.signalCard').count()==2
print('First scan, 14,500+ chars, edited post, new comment, parent, draft, rate limit, stop and reload passed')
b.close();pw.stop()
