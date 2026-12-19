exec(open('qa.py').read().split('for k in')[0])
import json, subprocess
fixture=json.loads(subprocess.check_output(['node','shape-test.mjs','--fixture'],text=True).splitlines()[-1])
p.route('**/api/monitor',lambda route: route.fulfill(json={'active':False} if route.request.post_data_json.get('action')=='stop' else fixture))
p.set_default_timeout(12000)
p.goto(base+'/dashboard');field('Product URL','cal.com');click('Analyze My Product');click('Looks good, continue');click('Continue');click('Skip')
click('Monitor settings');p.get_by_label('Monitoring source').select_option('Bazzly');click('Start monitoring')
p.wait_for_function('JSON.parse(localStorage.baz1).all[0].posts.length===9')
print('All',p.locator("article strong").count())
for name,count in [('Own account',2),('Recent',1),('Top-Ranked',6)]:
 p.get_by_role('button',name=name,exact=True).click();print(name,p.locator("article strong").count());assert p.locator("article strong").count()==count
click('Review matching Bazzly settings');p.once('dialog',lambda d:d.accept());click('Import settings locally')
p.wait_for_function('JSON.parse(localStorage.baz1).all[0].threshold===85')
click('Stop monitoring');p.locator('aside').get_by_role('button',name='Leads',exact=True).click();p.get_by_text('82% Match',exact=True).wait_for();assert p.locator('article h3').count()==1;shot('lead-mapping');p.reload();p.get_by_text('82% Match',exact=True).wait_for();assert p.locator('article h3').count()==1
click('Skip');p.get_by_text('Skipped leads (1)').click();click('Restore');click('Write DM');p.get_by_role('textbox',name='Message').wait_for()
assert p.get_by_label('View thread',exact=True).get_attribute('href').endswith('/abc8/')
print('Profile, lead persistence and linked evidence passed')
b.close();pw.stop()
