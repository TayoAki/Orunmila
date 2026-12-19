exec(open('qa.py').read().split('for k in')[0])
p=b.new_page(viewport=dict(width=1471,height=864),device_scale_factor=2)
p.goto(base+'/dashboard/onboarding/new')
p.get_by_label('Product URL').wait_for()
p.wait_for_timeout(800)
for state in ['onboard','error']:
 if state=='error':
  click('Analyze My Product')
  p.get_by_text('Please enter a valid URL').wait_for()
  assert p.get_by_label('Product URL').evaluate('el=>el===document.activeElement')
 p.screenshot(path='review/'+state+'.png')
 print(state,p.locator('form').bounding_box())
field('Product URL','invalid');click('Analyze My Product');p.get_by_text('Please enter a valid URL').wait_for()
p.set_viewport_size(dict(width=390,height=844));assert p.evaluate('document.documentElement.scrollWidth')==390
b.close()
