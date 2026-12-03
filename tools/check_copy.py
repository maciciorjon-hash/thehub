#!/usr/bin/env python3
"""On-screen explanations say what a thing does, briefly. They do not list what it does not do or defend the design.
Jon, 2026-12-03, on Tempo's time course ("No DC50, Dmax or KDeg: ..."): "obviamente no hay porque no se mide eso. simplemente di
lo que mide este modo". This looks for the phrasings that came out then, in the string literals and page text of the apps and of
the guide/help sources (comments are free)."""
import re, sys, glob

BANNED = [r'\bno DC50\b', r'\bno EC50\b', r'\bthere is no (DC50|EC50)\b', r'\bno degradation is (modelled|fitted)\b', r'\bnothing is being degraded\b',
          r'\bnothing is invented\b', r'\bonly if you press\b', r'\bnever as a plain number\b', r'\bdrawn honestly\b', r'\bnot a verdict\b']
RX = re.compile('|'.join(BANNED), re.I)

def strip_comments(s):
    s = re.sub(r'<!--.*?-->', lambda m: '\n' * m.group(0).count('\n'), s, flags=re.S)
    s = re.sub(r'/\*.*?\*/', lambda m: '\n' * m.group(0).count('\n'), s, flags=re.S)
    return re.sub(r'(?m)(^|[;{}),]\s*|\s{2,})//.*$', r'\1', s)

bad = []
for f in sorted(glob.glob('apps/*/*.html') + ['shell/hub-shell.html'] + glob.glob('tools/tourkit/apps/*.js') + glob.glob('tools/assist/kb/*.js')):
    for i, line in enumerate(strip_comments(open(f, encoding='utf-8').read()).split('\n'), 1):
        if len(line) > 200000: continue
        for m in RX.finditer(line):
            bad.append('%s:%d  …%s…' % (f, i, line[max(0, m.start() - 70):m.end() + 40].strip()))
if bad:
    print('\n'.join(bad))
    print('\nSay what it does, briefly and correctly; leave out what it does not do.')
    sys.exit(1)
print('copy: ok')
