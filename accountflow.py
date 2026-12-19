exec(open('dashboard.py').read().split("nav('Overview')")[0])
p.context.grant_permissions(['clipboard-read','clipboard-write'])
p.set_default_timeout(14000)
def tab(name):p.get_by_role('tab',name=name,exact=True).click()
nav('Account Settings')
switches=p.get_by_role('switch')
assert switches.count()==6
values=[s.is_checked() for s in switches.all()]
for s in switches.all():s.click()
field('Name','Local tester')
click('Save Settings');p.reload();switches.first.wait_for()
assert [s.is_checked() for s in switches.all()]==[not x for x in values]
assert p.get_by_label('Name',exact=True).input_value()=='Local tester'
tab('Billing');assert 'no subscription' in p.locator('main').inner_text()
tab('Team');field('Teammate email','demo@example.com')
p.get_by_label('Teammate role').select_option('Admin')
click('Save invite draft');p.reload();p.get_by_text('Admin · Unsent draft',exact=True).wait_for()
field('Teammate email','DEMO@example.com');assert p.get_by_text('Save invite draft').is_disabled()
tab('API & MCP');assert p.url.endswith('tab=api-keys')
take('api');click('Copy');p.get_by_text('Copied',exact=True).wait_for()
assert p.evaluate('navigator.clipboard.readText()')=='https://api.bazzly.ai/mcp/connect'
click('Where do I paste this?');click('For developers: API keys')
with p.expect_download() as data:click('Export JSON')
export=json.load(open(data.value.path()))
assert 'inviteDrafts' not in export and 'monitorKey' not in export
p.go_back();click('Discard draft');p.reload();p.get_by_text('No teammates yet.',exact=True).wait_for()
p.go_forward();p.get_by_text('Connect your AI',exact=True).wait_for()
print('Profile, all six switches, reload, billing, unsent Admin draft, duplicate, discard, MCP copy, instructions, export and browser history passed')
b.close();pw.stop()
