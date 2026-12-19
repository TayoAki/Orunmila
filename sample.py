exec(open('qa.py').read().split('for k in')[0])
p=b.new_page(viewport=dict(width=1471,height=864),device_scale_factor=2)
metadata_fixture(p)
p.set_default_timeout(8000)
p.goto(base+'/dashboard/onboarding/new')
field('Product URL','https://cal.com')
click('Analyze My Product')
p.get_by_text('Studying your product').wait_for()
p.screenshot(path='review/analyzing.png')
p.get_by_text('Did we get this right?').wait_for()
assert p.get_by_label('Product Name').input_value()=='Cal.com'
shot('details')
click('Calendly')
x=p.get_by_placeholder('Add a competitor (e.g. Buffer)')
x.fill('TidyCal');x.press('Enter');p.evaluate('window.scrollTo(0,document.body.scrollHeight)');shot('custom');click('TidyCal')
x.fill('TidyCal');p.get_by_label('Add competitor',exact=True).click();click('TidyCal')
click('Looks good, continue');shot('channels')
q=p.get_by_role('combobox');assert q.is_disabled()
p.get_by_label('Remove techsales').click();q.fill('techsales');shot('search');q.press('Enter');assert q.is_disabled()
click('Continue');shot('next')
for name in ['Email','AI (ChatGPT, Claude…)','LinkedIn','Reddit','Google search','X (Twitter)','Podcast','SaaS directories','Referral','Other']:
 click(name);assert p.get_by_role('button',name=name,exact=True).get_attribute('aria-pressed')=='true'
shot('other');p.get_by_placeholder('Tell us where').fill('Test');click('Finish and open local project');click('Load sample posts');p.reload();click('Project Settings')
click('What Bazzly knows about your product');assert p.get_by_label('Competitors (comma separated)').input_value()=='Calendly'
p.locator('main').get_by_role('button',name='Opportunities').click()
click('Edit lists in bulk');assert len(p.get_by_role('textbox',name='Subreddits',exact=True).input_value().split(','))==10
print('Cal.com review, competitors, community restoration, survey toggles, local finish and reload passed')
b.close()
