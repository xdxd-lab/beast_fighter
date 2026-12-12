#!/usr/bin/env python3
"""DOM and layout cost of one fixed-seed 2P battle (the README performance table).

Purpose: plays the same local 2P battle (seeded Math.random, a fixed command
plan) three times in headless Chrome and reports how many DOM nodes were added
and how many layouts ran, to compare builds per command.

Usage:   python3 scripts/qa/perf_bench.py [URL]
         URL defaults to file://<repo>/index.html (classic SVG art, as in the
         v10.0.0 figures); pass an http:// URL to measure another build.
Output:  a JSON line {actions, added, layouts, loglines} (medians of 3 runs),
         then the battle log of the first run. Divide added / layouts by the
         action count for the per-command figures.
Note:    the number of actions per run can vary between 8 and 12 (the battle
         may end early), so compare builds on the per-action figures, never on
         raw totals or total battle seconds. Frame time (ms), long tasks and
         JS heap are not measured here; they come from the README 2026-12
         audit table.
README:  「效能」, first table (V9 vs v10.0.0).
"""
import json, os, statistics, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cdp import Chrome
SCRIPT = r'''(async()=>{const sleep=ms=>new Promise(r=>setTimeout(r,ms)); const q=s=>document.querySelector(s);
 Math.random=(function(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};})(7);
 q('.mode[data-mode="local"]').click();
 document.querySelectorAll('#p1Roster .char-card')[2].click(); document.querySelectorAll('#p2Roster .char-card')[3].click();
 let added=0; const mo=new MutationObserver(ms=>ms.forEach(m=>m.addedNodes.forEach(n=>{added+=n.nodeType===1?1+n.getElementsByTagName('*').length:0;}))); mo.observe(document.body,{childList:true,subtree:true});
 q('#startBtn').click(); await sleep(400);
 const plan=[[0,0],[1,3],[4,4],[2,1],[3,4],[0,0]]; let actions=0;
 for(const [a,b] of plan){ for(const idx of [a,b]){ let btns=[]; const tw=performance.now();
   while(performance.now()-tw<20000){btns=[...document.querySelectorAll('#cmdGrid .cmd')].filter(x=>!x.disabled&&!/結算中/.test(x.textContent)); if(btns.length)break; await sleep(25);}
   if(!btns.length) break; (btns[idx]||btns[btns.length-1]).click(); actions++; await sleep(30);}
   if(q('#resultOverlay.show')||q('.stage-banner.ko'))break; }
 const tw=performance.now(); while(performance.now()-tw<20000){ if([...document.querySelectorAll('#cmdGrid .cmd')].some(x=>!x.disabled)||q('#resultOverlay.show'))break; await sleep(25);}
 mo.disconnect();
 return {actions, added, log:[...document.querySelectorAll('#battleLog .log-entry')].map(e=>e.textContent)};})()'''
url = sys.argv[1] if len(sys.argv) > 1 else 'file://' + os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', 'index.html'))
rows = []
for i in range(3):
    with Chrome(1280, 900) as c:
        c.call('Performance.enable', timeDomain='threadTicks'); c.goto(url)
        m0 = {m['name']: m['value'] for m in c.call('Performance.getMetrics')['metrics']}
        r = c.eval(SCRIPT, timeout=300)
        m1 = {m['name']: m['value'] for m in c.call('Performance.getMetrics')['metrics']}
        r['layouts'] = m1['LayoutCount'] - m0['LayoutCount']; rows.append(r)
print(json.dumps({'actions': [r['actions'] for r in rows], 'added': statistics.median(r['added'] for r in rows), 'layouts': statistics.median(r['layouts'] for r in rows), 'loglines': len(rows[0]['log'])}, ensure_ascii=False))
print(rows[0]['log'])
