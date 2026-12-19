exec(open('qa.py').read().split('for k in')[0])
import json, time
p.set_default_timeout(18000)
def nav(t):p.locator('aside').get_by_role('button',name=t,exact=True).click()
def waitdraft():p.get_by_text('Drafting…',exact=True).wait_for(state='hidden',timeout=95000)
p.goto(base+'/dashboard')
field('Product URL','cal.com');click('Analyze My Product');click('Looks good, continue');click('Continue');click('Skip')
p.locator('#importThreads').set_input_files('snapshot.json')
p.get_by_role('button',name='Top-Ranked',exact=True).click()
click('Comment');p.get_by_label('AI reply instructions').click();p.locator('[role=dialog] textarea').fill('Reply with one practical question about scheduling. Keep it short.');shot('aiprefs');click('Save')
click('Draft reply');waitdraft()
reply=p.get_by_role('textbox',name='Your comment')
assert len(reply.input_value())>25, p.locator('main').inner_text()[:400]
print('local AI',len(reply.input_value()),'characters')
shot('composercheck')
previous=reply.input_value();click('Draft reply');waitdraft();click('Undo draft');assert reply.input_value()==previous
click('Add to queue');p.locator('textarea').first.wait_for()
nav('Leads');field('Reddit username','test-user');field('Notes','Needs to avoid double booking for interviews across time zones');click('Add lead');click('Write DM');click('Draft DM');waitdraft()
assert p.get_by_text('Undo draft',exact=True).count()
click('Queue DM');click('DMs');assert p.locator('textarea').count()==1
print('revision, undo, manual queue and AI DM passed')
b.close();pw.stop()
