"""Dessin de la biche (copie de claude/sources/biche.py du projet claude.ai).

Usage : python3 outils/biche.py  -> écrit app/public/biche/semaine-01.svg ... semaine-25.svg
et dort-01.svg ... dort-25.svg (50 images).
"""
import math
import os
import sys

FUR='#D99A6C'; FUR2='#C2855A'; OUT='#A8704A'; CREAM='#FBEBDD'; DARK='#3A2A35'; PINK='#EDB89A'; HOOF='#6B4A3A'
def f(n): return ('%.1f'%n).rstrip('0').rstrip('.')
def leg(pts,w0,w1):
    # pts: list of centerline points; width from w0 (top) to w1 (bottom); returns closed path
    n=len(pts); L=[];R=[]
    for i,(x,y) in enumerate(pts):
        w=(w0+(w1-w0)*i/(n-1))/2
        if i<n-1: dx,dy=pts[i+1][0]-x,pts[i+1][1]-y
        else: dx,dy=x-pts[i-1][0],y-pts[i-1][1]
        l=math.hypot(dx,dy); nx,ny=-dy/l,dx/l
        L.append((x+nx*w,y+ny*w)); R.append((x-nx*w,y-ny*w))
    pts2=L+R[::-1]
    d='M'+' L'.join(f'{f(a)} {f(b)}' for a,b in pts2)+'Z'
    return d
def shapes(k):
    S={}
    S['body']=('ellipse',dict(cx=96,cy=110-5*k,rx=44,ry=20+1*k))
    S['haunch']=('circle',dict(cx=66-2*k,cy=110-4*k,r=21+12*k))
    S['shoulder']=('circle',dict(cx=124,cy=106-3*k,r=14+12*k))
    S['chest']=('ellipse',dict(cx=134+3*k,cy=118,rx=11+9*k,ry=16+9*k))
    nw=13+13*k
    S['neck']=('path',dict(d=leg([(130,108),(140,88),(148,68)],nw+4,nw)))
    # legs (near)
    fx=124
    S['fleg']=('path',dict(d=leg([(fx,112),(fx+1,140),(fx,162),(fx+1,181)],9+15*k,6+4*k)))
    S['hleg']=('path',dict(d=leg([(68,118),(62,146),(70,163),(68,181)],12+17*k,6+4*k)))
    S['fleg2']=('path',dict(d=leg([(fx+11,112),(fx+12,140),(fx+11,162),(fx+12,180)],8+13*k,5.5+4*k)))
    S['hleg2']=('path',dict(d=leg([(80,118),(75,146),(82,163),(80,180)],10+14*k,5.5+4*k)))
    return S
def el(kind,a,extra=''):
    attrs=' '.join(f'{k}="{f(v) if isinstance(v,(int,float)) else v}"' for k,v in a.items())
    return f'<{kind} {attrs} {extra}></{kind}>'
def svg(week,size=200,asleep=False):
    k=(week-1)/24
    S=shapes(k)
    o=[]
    # far legs (behind)
    for key in (() if asleep else ('fleg2','hleg2')):
        t,a=S[key]; o.append(el(t,a,f'fill="{FUR2}" stroke="{OUT}" stroke-width="2" stroke-linejoin="round"'))
    # hooves far
    if not asleep: o.append(f'<ellipse cx="{f(136)}" cy="181" rx="{f(4+1.5*k)}" ry="3" fill="{HOOF}"></ellipse>')
    if not asleep: o.append(f'<ellipse cx="80" cy="181" rx="{f(4+1.5*k)}" ry="3" fill="{HOOF}"></ellipse>')
    main=['body','haunch','shoulder','chest','neck']+([] if asleep else ['fleg','hleg'])
    if asleep:
        for (cx,cy,rx,ry) in [(60,176,16+7*k,7+3*k),(142,177,15+5*k,6+2*k)]:
            o.append(f'<ellipse cx="{cx}" cy="{cy}" rx="{f(rx)}" ry="{f(ry)}" fill="{FUR}" stroke="{OUT}" stroke-width="2"></ellipse>')
        o.append(f'<ellipse cx="{f(157+5*k)}" cy="178" rx="4.5" ry="3" fill="{HOOF}"></ellipse>')
        o.append('<g transform="translate(0 40)">')
    # outline layer
    for key in main:
        t,a=S[key]; o.append(el(t,a,f'fill="{OUT}" stroke="{OUT}" stroke-width="4" stroke-linejoin="round"'))
    # tail
    hr0=21+12*k; tx=66-2*k-hr0*0.92; ty=110-4*k-hr0*0.45
    o.append(f'<path d="M{f(tx+3)} {f(ty+2)}Q{f(tx-10)} {f(ty-8)} {f(tx-5)} {f(ty-17)}Q{f(tx+4)} {f(ty-9)} {f(tx+7)} {f(ty-1)}Z" fill="{CREAM}" stroke="{OUT}" stroke-width="2" stroke-linejoin="round"></path>')
    for key in main:
        t,a=S[key]; o.append(el(t,a,f'fill="{FUR}"'))
    if not asleep:
        o.append(f'<ellipse cx="{f(124)}" cy="{f(134)}" rx="{f(4+5*k)}" ry="{f(8+5*k)}" fill="{FUR}" stroke="#BF8358" stroke-width="1.2" opacity="{f(min(1,k*1.6))}"></ellipse>')
    if not asleep:
        o.append(f'<ellipse cx="{f(68-1*k)}" cy="{f(134)}" rx="{f(5+6*k)}" ry="{f(9+6*k)}" fill="{FUR}" stroke="#BF8358" stroke-width="1.2" opacity="{f(min(1,k*1.6))}"></ellipse>')
    # belly cream
    o.append(f'<ellipse cx="98" cy="{f(121-4*k)}" rx="{f(26-4*k)}" ry="{f(7-1*k)}" fill="{CREAM}"></ellipse>')
    # chest cream
    o.append(f'<ellipse cx="{f(137+2*k)}" cy="{f(116)}" rx="{f(7+3*k)}" ry="{f(12+4*k)}" fill="{CREAM}"></ellipse>')
    # hooves near
    if not asleep: o.append(f'<ellipse cx="125" cy="182" rx="{f(4.5+1.5*k)}" ry="3.2" fill="{HOOF}"></ellipse>')
    if not asleep: o.append(f'<ellipse cx="68" cy="182" rx="{f(4.5+1.5*k)}" ry="3.2" fill="{HOOF}"></ellipse>')
    # spots
    sop=max(0,1-k*1.15)
    for (x,y,r) in [(80,97,2.6),(92,94,2.2),(104,96,2.6),(86,104,2),(98,103,2),(112,100,2.2),(72,100,2)]:
        o.append(f'<circle cx="{x}" cy="{f(y-3*k)}" r="{r}" fill="#FFF6EC" opacity="{f(sop)}"></circle>')
    # definition lines
    d1=min(1,max(0,(k-0.15)/0.5))
    hr=21+12*k; sr=14+12*k
    o.append(f'<path d="M{f(64-2*k-hr*0.2)} {f(106-4*k-hr*0.95)}Q{f(64-2*k+hr*1.05)} {f(106-4*k-hr*0.5)} {f(64-2*k+hr*0.7)} {f(106-4*k+hr*0.7)}" fill="none" stroke="{OUT}" stroke-width="2" stroke-linecap="round" opacity="{f(0.3+0.7*d1)}"></path>')
    o.append(f'<path d="M{f(124-sr*0.75)} {f(103-sr*0.6)}Q{f(124-sr*0.95)} {f(103+sr*0.5)} {f(124-sr*0.35)} {f(103+sr*0.95)}" fill="none" stroke="{OUT}" stroke-width="2" stroke-linecap="round" opacity="{f(0.3+0.7*d1)}"></path>')
    d2=min(1,max(0,(k-0.55)/0.35))
    for i in range(3):
        o.append(f'<path d="M{f(88+i*8)} {f(115-3*k)}q3 3 6 0" fill="none" stroke="#D9B28F" stroke-width="1.5" stroke-linecap="round" opacity="{f(d2)}"></path>')
    d3=min(1,max(0,(k-0.6)/0.3))
    o.append(f'<path d="M{f(132)} {f(106)}Q{f(140+3*k)} {f(112)} {f(136)} {f(122+4*k)}" fill="none" stroke="#D9B28F" stroke-width="1.5" stroke-linecap="round" opacity="{f(d3)}"></path>')
    HL='#E7B183'
    m=min(1,k*1.3)
    # deltoid
    o.append(f'<ellipse cx="{f(126)}" cy="{f(100-4*k)}" rx="{f(7+9*k)}" ry="{f(6+8*k)}" fill="{HL}" opacity="{f(0.25+0.6*m)}"></ellipse>')
    # glute / haunch shine
    o.append(f'<ellipse cx="{f(60-3*k)}" cy="{f(100-6*k)}" rx="{f(9+11*k)}" ry="{f(7+9*k)}" fill="{HL}" opacity="{f(0.25+0.6*m)}"></ellipse>')
    # pec
    o.append(f'<path d="M{f(130)} {f(108-2*k)}Q{f(142+6*k)} {f(110)} {f(140+4*k)} {f(124+4*k)}" fill="none" stroke="{OUT}" stroke-width="1.5" stroke-linecap="round" opacity="{f(min(1,max(0,(k-0.4)/0.4)))}"></path>')
    # triceps / forearm shine
    if not asleep:
        o.append(f'<ellipse cx="{f(122)}" cy="{f(132)}" rx="{f(1.5+2.5*k)}" ry="{f(4+3*k)}" fill="{HL}" opacity="{f(0.6*m)}"></ellipse>')
    # head
    hx,hy=150,56
    o.append(f'<g transform="translate({hx-60} {hy-58})">')
    o.append(f'<path d="M30 38c-10-8-16-20-12-24 5-3 14 6 20 16z" fill="{FUR}" stroke="{OUT}" stroke-width="2" stroke-linejoin="round"></path>')
    o.append(f'<path d="M90 38c10-8 16-20 12-24-5-3-14 6-20 16z" fill="{FUR}" stroke="{OUT}" stroke-width="2" stroke-linejoin="round"></path>')
    o.append(f'<path d="M31 34c-6-6-9-13-7-15 3-1 8 5 11 11z" fill="{PINK}"></path>')
    o.append(f'<path d="M89 34c6-6 9-13 7-15-3-1-8 5-11 11z" fill="{PINK}"></path>')
    o.append(f'<ellipse cx="60" cy="58" rx="28" ry="26" fill="{FUR}" stroke="{OUT}" stroke-width="2"></ellipse>')
    o.append(f'<path d="M36 44Q60 26 84 44" fill="none" stroke="#3E9B66" stroke-width="5" stroke-linecap="round"></path>')
    o.append(f'<ellipse cx="62" cy="72" rx="15" ry="11" fill="{CREAM}"></ellipse>')
    if asleep:
        o.append(f'<path d="M44 58q5 4 10 0M68 58q5 4 10 0" fill="none" stroke="{DARK}" stroke-width="2.4" stroke-linecap="round"></path>')
    else:
        o.append(f'<circle cx="49" cy="58" r="4.6" fill="{DARK}"></circle><circle cx="73" cy="58" r="4.6" fill="{DARK}"></circle>')
    if not asleep:
        o.append(f'<circle cx="50.6" cy="56.2" r="1.6" fill="#FFF"></circle><circle cx="74.6" cy="56.2" r="1.6" fill="#FFF"></circle>')
    o.append(f'<ellipse cx="62" cy="67" rx="4.5" ry="3.2" fill="{DARK}"></ellipse>')
    sm=(1.5 if asleep else 2+3*k)
    o.append(f'<path d="M{f(62-sm-1)} 74q{f(sm+1)} {f(2+2*k)} {f(2*sm+2)} 0" fill="none" stroke="{DARK}" stroke-width="2" stroke-linecap="round"></path>')
    o.append(f'<ellipse cx="41" cy="67" rx="4.5" ry="2.8" fill="{PINK}"></ellipse><ellipse cx="83" cy="67" rx="4.5" ry="2.8" fill="{PINK}"></ellipse>')
    o.append('</g>')
    # sparkles
    if asleep:
        o.append('</g>')
        o.append(f'<g fill="#8FB8DE" font-family="Fredoka, Nunito, Arial, sans-serif" font-weight="700"><text x="100" y="64" font-size="18">z</text><text x="88" y="46" font-size="14">z</text><text x="79" y="32" font-size="10">z</text></g>')
    if week>=19 and not asleep:
        n=2 if week<25 else 4
        sp=[(172,100,6),(180,86,4),(30,70,5),(176,128,4)][:n]
        for x,y,r in sp:
            o.append(f'<path d="M{x} {y-r}L{x+r*0.3} {y-r*0.3}L{x+r} {y}L{x+r*0.3} {y+r*0.3}L{x} {y+r}L{x-r*0.3} {y+r*0.3}L{x-r} {y}L{x-r*0.3} {y-r*0.3}Z" fill="#F7D46A"></path>')
    body='\n'.join(o)
    label = f'La biche, semaine {week} sur 25' + (', endormie' if asleep else '')
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="{size}" height="{size}" role="img" aria-label="{label}">{body}</svg>'

if __name__=='__main__':
    racine = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    dossier = sys.argv[1] if len(sys.argv) > 1 else os.path.join(racine, 'app', 'public', 'biche')
    os.makedirs(dossier, exist_ok=True)
    for w in range(1, 26):
        with open(os.path.join(dossier, f'semaine-{w:02d}.svg'), 'w') as fh: fh.write(svg(w))
        with open(os.path.join(dossier, f'dort-{w:02d}.svg'), 'w') as fh: fh.write(svg(w, asleep=True))
    print('50 images écrites dans', dossier)
