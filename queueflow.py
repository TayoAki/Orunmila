exec(open('monitor.py').read().split("nav('Project Settings')")[0])
def state():return p.evaluate("JSON.parse(localStorage.baz1).all[0]")
nav('Autopilot');click('Ultra Relevant 90%+');click('Recent');click('Disabled')
p.get_by_label('Reply Instructions',exact=True).fill('Give a short scheduling tip.')
nav('Opportunities')
rows=[dict(title='How can we schedule group meetings for team '+str(i)+'?',score=95,sub='calendar',body='We need help coordinating availability across time zones.') for i in range(9)]
rows[4]['body']=state()['name']+' was suggested.'
rows[5]['score']=89
rows[6]['kind']='Own account'
rows[7]['kind']='Top-Ranked'
rows[8]['date']='2020-01-01'
p.locator('#importThreads').set_input_files(dict(name='batch.json',mimeType='application/json',buffer=json.dumps(rows).encode()))
p.locator('.brandWarning').first.wait_for()
print('Warning shown',len(state()['posts']))
nav('Queue')
p.wait_for_function("JSON.parse(localStorage.baz1).all[0].tasks.length>=4",timeout=160000)
assert {t['title'] for t in state()['tasks']}=={x['title'] for x in rows[:4]}
assert all(t['ai'] and len(t['text'])>20 for t in state()['tasks'])
print('Four local AI replies, all five exclusions passed')
click('Comments');sel=p.get_by_label('Filter by status');sel.select_option('Queued')
assert p.locator('textarea').count()==4
p.get_by_placeholder('Search queue').fill('team 2')
assert p.locator('textarea').count()==1
click('Mark reviewed');p.locator('textarea').fill('Edited local review for team 2')
assert state()['tasks'][1]['status']=='Draft'
click('Cancel Comment');click('Undo');click('Cancel Comment');sel.select_option('Cancelled or failed')
assert p.locator('textarea').count()==1
click('Reopen');click('Clear filters');p.reload()
p.locator('textarea').first.wait_for()
assert p.locator('textarea').count()==4
assert 'Edited local review for team 2' in [t['text'] for t in state()['tasks']]
shot('queue-batch');nav('Autopilot');click('Enabled');click('Activity Log');assert p.locator('main').inner_text().count('Draft ready')==4
print('Search, review, edit, cancel, undo, reopen, reload, disable, activity passed')
b.close();pw.stop()
