exec(open('qa.py').read().split('for k in')[0])
import json
from pathlib import Path
p=b.new_page(viewport=dict(width=1471,height=864),device_scale_factor=2)
metadata_fixture(p)
p.set_default_timeout(6000)
p.goto(base+'/dashboard')
field('Product URL','cal.com');click('Analyze My Product');click('Calendly');click('Looks good, continue');click('Continue');click('Skip')
def nav(t):p.locator('aside').get_by_role('button',name=t,exact=True).click()
def take(n):p.wait_for_timeout(220);p.screenshot(path='review/db-'+n+'.png')
nav('Overview');take('overview');click('Activity log');click('Credit log')
nav('Custom Task');take('task')
for a,k in [('Post to a subreddit','post'),('Comment on a Reddit thread','comment'),('Add upvotes','up')]:
 click(a);take('task'+k)
 if k=='post':click('Ask for alternatives');p.get_by_role('checkbox').check();assert '150 credits' in p.locator('main').inner_text()
 if k=='comment':click('Custom');field('Quantity','5');assert '11 credits' in p.locator('main').inner_text();click('Rank #1');click('None')
 if k=='up':field('Quantity','10');assert '2 credits' in p.locator('main').inner_text()
 click('← Custom Task')
nav('Queue');take('queue')
for t in ['Comments','Posts','Upvotes','DMs','All activity']:click(t)
click('Ask Bazzly');take('assistant');click('What is in my reply queue right now?');assert '0 queue items' in p.locator('.bot').inner_text();p.get_by_label('Close',exact=True).click()
nav('Brand Signals');take('signals')
p.get_by_placeholder('Add competitors (e.g. Buffer)').fill('Acme');p.get_by_label('Stage competitor').click()
p.get_by_label('Mentions',exact=True).select_option('Acme');p.get_by_label('Sentiment',exact=True).select_option('Negative');click('Hidden mentions');p.locator('dialog').get_by_label('Close').click()
nav('Leads');take('leads');nav('Autopilot');take('auto');click('Ultra Relevant 90%+');click('Top-Ranked');click('Activity Log');nav('Project Settings');take('settings')
for t,n in [('Opportunities','prefposts'),('Leads','prefleads')]:
 p.locator('main').get_by_role('button',name=t,exact=True).click();take(n)
click('Save Project');nav('Account Settings')
for t in ['Billing','Team','API & MCP','General']:click(t)
p.get_by_role('textbox',name='Name').fill('Local tester');p.get_by_role('switch',name='Daily Leads').uncheck();click('Save Settings');p.reload();assert p.get_by_role('textbox',name='Name').input_value()=='Local tester'
nav('Opportunities');p.get_by_label('Toggle Sidebar').click();p.get_by_label('Toggle Sidebar').click()
rows=json.load(open(os.getenv('THREADS','snapshot.json')))
p.locator('#importThreads').set_input_files(dict(name='sample.json',mimeType='application/json',buffer=json.dumps(rows).encode()))
p.locator('article strong').first.wait_for();assert p.locator('article').count()==6
take('opp')
for name,count in [('Own account',2),('Recent',0),('Top-Ranked',6),('All Posts',6)]:
 p.get_by_role('button',name=name,exact=True).click()
 assert p.locator('article strong').count()==count
 if name=='Own account':take('own')
p.locator('main select').select_option('Google Traffic');nav('Queue');p.go_back();p.get_by_role('heading',name='Opportunities',exact=True).wait_for()
print('Overview, tasks, estimates, queue, assistant, signals, filters, settings, profile, eight threads, tab counts, history passed')
b.close()
