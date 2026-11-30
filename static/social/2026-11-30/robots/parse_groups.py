#!/usr/bin/env python3
# Parse User-agent groups in a robots.txt; report named AI agents and their rules.
import sys,re
AI=['GPTBot','ChatGPT-User','OAI-SearchBot','ClaudeBot','Claude-User','Claude-SearchBot','PerplexityBot','Perplexity-User','Google-Extended','GoogleAgent-Shopping','GoogleAgent-Mariner','meta-externalagent','CCBot','Copilot','Gemini-Deep-Research']
groups=[];cur=None;last_ua=False
for line in open(sys.argv[1],encoding='utf-8',errors='replace'):
    l=line.split('#')[0].strip()
    if not l: continue
    k,_,v=l.partition(':');k=k.strip().lower();v=v.strip()
    if k=='user-agent':
        if not last_ua: cur={'agents':[],'rules':[]};groups.append(cur)
        cur['agents'].append(v);last_ua=True
    else:
        last_ua=False
        if cur is not None and k in('allow','disallow'): cur['rules'].append(f'{k.capitalize()}: {v}')
named=set()
for g in groups:
    for a in g['agents']: named.add(a)
print(f'groups={len(groups)} distinct_user_agents={len(named)}')
for a in AI:
    gs=[g for g in groups if any(x.lower()==a.lower() for x in g['agents'])]
    if not gs: print(f'{a:22s} NOT NAMED'); continue
    rules=sorted({r for g in gs for r in g['rules']})
    print(f'{a:22s} {"; ".join(rules)}')
