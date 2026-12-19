exec(open('qa.py').read().split('for k in')[0])
import json
p.goto(base+'/dashboard')
field('Product URL','127.0.0.1');click('Analyze My Product');field('Product Name','Product');field('What it does','Test description');click('Looks good, continue');click('Continue');click('Skip')
nav=lambda t:p.locator('aside').get_by_text(t,exact=True).click()
def tab(t):p.locator('main').get_by_role('button',name=t,exact=True).first.click()
nav('Project Settings');click('What Bazzly knows about your product');click('How it works');field('Edit How it works','Test knowledge');tab('Opportunities');click('Edit lists in bulk');field('Excluded Subreddits','r/blocked');tab('Leads');click('Auto-Queue DMs · Off');p.locator('textarea').fill('Hi {name}');nav('Leads');field('Reddit username','nova');click('Add lead');nav('Queue');assert p.locator('textarea').input_value()=='Hi nova';click('Cancel task');click('Undo');click('Mark reviewed');p.locator('main select').select_option('Draft');assert not p.locator('textarea').count();p.locator('main select').select_option('Reviewed');click('Reopen');p.locator('main select').select_option('Draft');click('Cancel task');p.locator('main select').select_option('Cancelled');click('Reopen');print('DM, cancellation, undo, status filters passed')
nav('Opportunities')
rows=[dict(title='Past',date='2020-01-01',sub='music',traffic=320),dict(title='Now',sub='tools'),dict(title='Hidden',sub='blocked')]
p.locator('#importThreads').set_input_files(dict(name='threads.json',mimeType='application/json',buffer=json.dumps(rows).encode()))
p.get_by_text('Past',exact=True).wait_for();assert p.locator('article').count()==2
for mode,want in [('Most Recent','Now'),('Google Traffic','Past')]:
 p.locator('main select').select_option(mode);assert p.locator('h3').first.inner_text()==want
click('Skip them');assert p.locator('article').count()==1;click('Undo');assert p.locator('article').count()==2
shot('sorting');click('Skip them');p.reload();nav('Opportunities');click('Skipped');assert p.locator('article').count()==1;click('Restore')
nav('Project Settings');click('What Bazzly knows about your product');click('How it works');assert p.get_by_label('Edit How it works').input_value()=='Test knowledge';shot('knowledge');print('sorting, stale skip, exclusion, persistence, restore passed')
nav('Account Settings');p.get_by_role('tab',name='Billing').click();assert 'no subscription' in p.locator('main').inner_text()
nav('Overview')
with p.expect_download() as export:click('Export JSON')
assert json.load(open(export.value.path()))['name']=='Product'
nav('Custom Task');click('Post to a subreddit');field('Choose the subreddit','SaaS');field('What to include in the post','Second task');click('Add to queue');p.get_by_role('tab',name='Posts').click();p.get_by_placeholder('Search queue').fill('unknown');assert not p.locator('textarea').count();p.get_by_placeholder('Search queue').fill('Second');p.locator('main textarea').fill('Edit');click('Copy');p.get_by_text('Copied',exact=True).wait_for();assert p.evaluate('navigator.clipboard.readText()')=='Edit'
p.locator('aside').get_by_label('Autopilot').click();click('Disabled');click('Activity Log');assert 'Enabled' in p.locator('main').inner_text();click('Settings');click('Enabled')
nav('Opportunities');click('Load sample posts');tab('Top-Ranked');assert p.locator('article').count()==1;tab('Own account');assert p.locator('article').count()==1;tab('Recent');click('Show more');click('Show less')
p.set_viewport_size(dict(width=390,height=844));p.locator('.burger').click();nav('Leads');click('Remove');assert not p.get_by_text('u/nova').count()
print('billing panel, project export, tasks, search, copy, log, tabs, expansion, mobile navigation and lead removal passed')
b.close()
