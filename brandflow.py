exec(open('dashboard.py').read().split("nav('Overview')")[0])
import time
nav('Brand Signals');click('Import brand mentions')
records=[dict(brand='Cal.com' if i<79 else 'Calendly' if i<93 else '',title='Thread '+str(i),body='Need scheduling help. '*20,reason='Scheduling',kind='Comment',discovered=i>=93,sentiment='Negative' if i in [0,1,79,80] else 'Neutral',created=int(time.time()*1000)-1000,url='https://www.reddit.com/r/test/comments/test'+str(i)+'/',sub='test') for i in range(96)]
def ingest():
 field('Brand mentions JSON',json.dumps(records));click('Import mentions')
ingest();ingest();p.reload();p.get_by_text('79 · 85%',exact=True).wait_for()
for expected in [20,40,60,80]:
 assert p.locator('.signalCard').count()==expected
 p.get_by_text("Load more mentions",exact=True).evaluate("el=>el.scrollIntoView({behavior:\'instant\'})")
 p.wait_for_function("n=>document.querySelectorAll('.signalCard').length>n",arg=expected)
assert p.locator('.signalCard').count()==96
p.get_by_label('Sentiment',exact=True).evaluate("el=>el.scrollIntoView({behavior:\'instant\'})")
assert p.get_by_text('79 · 85%',exact=True).count()==1
p.get_by_label('Sentiment',exact=True).select_option('Negative')
assert p.get_by_text('2 · 50%',exact=True).count()==2
p.get_by_label('Mentions',exact=True).select_option('Competitors')
assert p.locator('.signalCard').count()==2
click('Show more');click('Show less');p.get_by_role('button',name='Comment',exact=True).first.click();field('Your comment','Useful idea');click('Add to queue')
assert p.locator('textarea').first.input_value()=='Useful idea'
p.reload();assert p.locator('textarea').first.input_value()=='Useful idea'
print('96 mentions, repeat import, 85/15 share, negative 50/50, combined filter, expansion and queue persistence passed')
b.close();pw.stop()
