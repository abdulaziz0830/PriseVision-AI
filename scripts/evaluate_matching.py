"""Evaluate controlled title variations and deliberately absent configurations."""
from app.db.seed import SAMPLE
from app.services.matching import compare_titles
from functools import partial
import re
names=[r[0] for r in SAMPLE]
examples=[]
for name in names:
    examples.extend([(name.upper(),name),('Smart '+name.lower().replace('gb',' GB'),name)])
    examples.append((re.sub(r'\d+GB','999GB',name) if 'GB' in name else name+' Ultra',None))
hits=bad=0
for title,expected in examples:
    best=max(names,key=lambda n:compare_titles(title,n)[0])
    guess=best if compare_titles(title,best)[0]>=.72 else None
    hits+=guess==expected
    bad+=expected is None and guess is not None
print(f'{hits}/{len(examples)} correct; {bad} false matches among 12 absent variants. Synthetic cases.')
