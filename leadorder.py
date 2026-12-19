exec(open("dmflow.py").read().split("nav('Project Settings')")[0])
nav('Leads')
for user,notes in [('first','best scheduling tool for startups reddit'),('second','other')]:
 field('Reddit username',user);field('Notes',notes);click('Add lead')
assert p.locator('article h3').first.inner_text()=='u/first'
p.get_by_label('Sort leads').select_option('Most Recent')
assert p.locator('article h3').first.inner_text()=='u/second'
field('Reddit username',' FIRST ');click('Add lead')
p.get_by_text('Lead already exists.',exact=True).wait_for()
assert p.locator('article h3').count()==2
p.locator('article').first.get_by_text('Remove',exact=True).click()
p.reload();p.get_by_text('u/first',exact=True).wait_for()
assert p.locator('article h3').count()==1
print('Best Match, Most Recent, duplicate detection, removal and persistence passed')
b.close();pw.stop()
