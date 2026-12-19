from playwright.sync_api import sync_playwright
import os
pw=sync_playwright().start()
b=pw.chromium.launch(**({'executable_path':os.environ['CHROME_BIN']} if 'CHROME_BIN' in os.environ else {}))
p=b.new_page(viewport={'width':1360,'height':900},permissions=['clipboard-read','clipboard-write'])
p.set_default_timeout(5000)
p.on('pageerror',lambda err:print('ERROR',err))
base=os.getenv("BASE","http://127.0.0.1:3150")
def metadata_fixture(page):
 if os.getenv('FIXED_METADATA')!='1': return
 def metadata(route):
  from urllib.parse import urlparse
  host=urlparse(route.request.post_data_json['url']).hostname
  if host=='cal.com':return route.fulfill(json=dict(name='Cal.com',description='Scheduling software for teams and individuals.'))
  if host=='www.bazzly.ai':return route.fulfill(json=dict(name='Bazzly',description='Automatically find Reddit discussions and leads.'))
  route.continue_()
 page.route('**/api/analyze',metadata)
metadata_fixture(p)
def click(t):p.get_by_text(t+('→' if t in ['Continue','Looks good, continue','Start finding opportunities'] else ''),exact=True).first.click()
def field(t,v):p.get_by_label(t,exact=True).first.fill(v)
def shot(f):p.wait_for_timeout(350);p.screenshot(path='review/'+f+'.png')
for k in ['home','agencies']:
 p.goto(base+('/' if k=='home' else '/agencies'),wait_until='domcontentloaded');p.wait_for_timeout(700);shot(k)
 for btn in p.locator('[data-slot=accordion-trigger]').all():
  btn.click();assert btn.get_attribute('aria-expanded')=='true';btn.click()
 p.locator('#testimonial-wall + div button').first.click()
 p.set_viewport_size(dict(width=390,height=850));p.evaluate('window.scrollTo({top:0,behavior:"instant"})');shot(k+'mob');p.locator('header [data-slot=popover-trigger]').click();assert p.locator('header nav').last.is_visible();p.set_viewport_size(dict(width=1360,height=900))
 print(k,'FAQ, reviews, mobile menu OK')
p.goto(base+'/dashboard/onboarding/new');shot('onboard')
field('Product URL','www.bazzly.ai');click('Analyze My Product');p.get_by_text('Did we get this right?').wait_for(timeout=16000)
print('metadata',p.get_by_label('Product Name').input_value(),p.get_by_label('What it does').input_value()[:40])
assert p.get_by_label('What it does').input_value()
click('Looks good, continue');click('Continue');click('Skip');click('Load sample posts');shot('opportunities');click('Recent');click('Comment');click('Draft reply');p.get_by_text('Drafting…',exact=True).wait_for(state='hidden',timeout=90000);shot('composer');click('Add to queue');click('Mark reviewed');p.reload();click('Queue');click('Reopen');print('draft persistence OK')
click('Leads');field('Reddit username','sample');click('Add lead');click('Write DM');p.get_by_role('textbox',name='Message').fill('Hello');click('Queue DM');click('DMs');assert p.get_by_label('Draft').input_value()=='Hello'
click('Project Settings');shot('settings');click('What Bazzly knows about your product');field('Competitors (comma separated)','Test, Alternatives');p.locator('aside').get_by_label('Autopilot').click();click('Disabled');click('Opportunities');click('Add thread');field('Title','Test Reddit Alternatives');click('Save thread');click('Brand Signals');click('Not relevant');click('Hidden mentions');click('Restore');p.keyboard.press('Escape');click('Queue');p.wait_for_function('JSON.parse(localStorage.baz1).all[0].tasks.length===3',timeout=90000);assert p.get_by_label('Draft').count()==3
click('Custom Task');click('Comment on a Reddit thread');field('Paste the Reddit thread','https://www.reddit.com/r/test/comments/example');field('Write the comment','draft four');click('Add to queue');assert p.get_by_label('Draft').count()==4
print('leads, settings, auto drafting, skip, restore, signals, custom task OK')
p.get_by_label('Choose project').select_option('new');field('Product URL','https://127.0.0.1');click('Analyze My Product');p.get_by_text('Could not read',exact=False).wait_for();click('Cancel');print('private host rejected')
click('Opportunities')
for filename,raw,title in [('threads.json','[{"title":"Reddit for small teams","sub":"marketing","body":"Example"}]','Reddit for small teams'),('threads.xml','<feed><entry><title>Example RSS thread</title><content>Sample</content></entry></feed>','Example RSS thread')]:
 p.locator('#importThreads').set_input_files(dict(name=filename,mimeType='text/plain',buffer=raw.encode()));p.get_by_text(title,exact=True).first.wait_for()
print('JSON and RSS imports OK')
p.get_by_label('Choose project').select_option('new');field('Product URL','https://127.0.0.1');click('Analyze My Product');field('Product Name','Second');field('What it does','Another project');click('Looks good, continue');click('Start finding opportunities');assert not p.get_by_text('Example RSS thread').count();p.get_by_label('Choose project').select_option('0');click('Opportunities');p.get_by_text('Example RSS thread').first.wait_for();print('project isolation OK')

b.close()
