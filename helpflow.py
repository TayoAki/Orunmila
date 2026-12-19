exec(open('dashboard.py').read().split("nav('Overview')")[0])
p.set_default_timeout(12000)
nav("Overview");p.get_by_role('link',name='Post your first comment').click()
p.wait_for_url('**/opportunities?tab=top_ranked')
assert 'chosen' in p.get_by_role('button',name='Top-Ranked',exact=True).get_attribute('class')
nav('Overview');p.get_by_text('Recent conversations',exact=False).first.click();p.wait_for_url('**/opportunities?tab=recent')
assert 'chosen' in p.get_by_role('button',name='Recent',exact=True).get_attribute('class')
nav("Help Center");p.locator(".faqPanel").wait_for()
questions=p.locator(".faqPanel button")
assert questions.count()==10
for q in questions.all():
 q.click();assert q.get_attribute('aria-expanded')=='true';assert p.locator(".faqPanel p:visible").count()==1
q.click();assert p.locator(".faqPanel p:visible").count()==0
click('Connect');p.get_by_text('Connect your AI',exact=True).wait_for()
assert p.url.endswith('?tab=api-keys')
print("Ranked and recent deep links, all 10 FAQ accordions and MCP navigation passed.")
b.close();pw.stop()
