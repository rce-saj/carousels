#!/usr/bin/env python3
"""Contrôle d'un carrousel au style « étiquettes » (blanche + dégradée), sur les FICHIERS FINIS, sans jamais les modifier.
  python3 controle.py DOSSIER [DOSSIER...]     DOSSIER contient insta/ et/ou tiktok/, ou ig/ et/ou tt/ (ou directement les images 01, 02...)
Code 0 : tout passe. Code 1 : au moins une ERREUR, ou rien de mesurable (autre style) : le carrousel ne se montre pas tel quel. À VOIR : à regarder, ne bloque pas.
Installer : pip install numpy opencv-python-headless rapidocr-onnxruntime
Règles : coffre, « SAJ - Carrousels » et « SAJ - Règles courtes » (9 et 10). * = seuil choisi par Claude, pas par Sullivan."""
import sys,os,re,glob
import cv2,numpy as np
LARGEURS=.78      # À VOIR : la ligne courte du titre fait moins de 78 % de l'autre
TRES_COURTE=.60   # ERREUR : la 2e ligne fait moins de 60 % de la 1re (son refus de « not 1 ») *
ADMISES=((98,80),)   # marges côté / haut déjà validées par Sullivan (« Which room is a scam », 28/12)
MARGE=4           # px d'écart admis entre marge gauche et marge du haut, et d'une image à l'autre *
ICONE=(840,20,1020,200)   # coin caché par l'icône d'Insta sur la couverture
COLLE=20          # ERREUR : logo à moins de 20 px d'une étiquette *
AIR=40            # À VOIR : moins de 40 px *
RETRAIT=24        # bord blanc d'une étiquette avant son premier mot
ALIGNE=4          # px entre le haut du logo et le haut du titre *
BORD=24           # px au moins entre un texte et le bord *
ICI=os.path.dirname(os.path.abspath(__file__))
def rects(m,plein=.93):
    m=cv2.morphologyEx(m.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((5,61),np.uint8))
    n,_,s,_=cv2.connectedComponentsWithStats(m)
    return [tuple(int(v) for v in s[i][:4]) for i in range(1,n) if s[i][2]>=90 and 40<=s[i][3]<=170 and s[i][4]>plein*s[i][2]*s[i][3]]
def etiquettes(im):
    h=cv2.cvtColor(im,cv2.COLOR_BGR2HSV).astype(int)
    d=(h[...,0]>=96)&(h[...,0]<=136)&(h[...,1]>=90)&(h[...,2]>=165)
    return sorted([('blanche',)+r for r in rects(im.min(2)>=250)]+[('degrade',)+r for r in rects(d)],key=lambda r:r[2])
def titre(E):
    # une étiquette blanche et une dégradée collées l'une sous l'autre, même bord
    for a in E:
        for b in E:
            if a[0]!=b[0] and abs(a[2]+a[4]-b[2])<=8 and min(a[4],b[4])>=90 and (abs(a[1]-b[1])<=4 or abs(a[1]+a[3]-b[1]-b[3])<=4): return a,b
_L=cv2.imread(f'{ICI}/logo.png',cv2.IMREAD_UNCHANGED); ys,xs=np.where(_L[...,3]>40); _L=_L[ys.min():ys.max()+1,xs.min():xs.max()+1,3]
def contours(g): g=g.astype(np.float32); return cv2.GaussianBlur(cv2.magnitude(cv2.Sobel(g,5,1,0),cv2.Sobel(g,5,0,1)),(0,0),2)
def logo(im):
    # meilleur accord des contours du logo ; renvoie x,y,l,h ou rien
    g=np.max([contours(im[...,k]) for k in range(3)],0); g=np.minimum(g,160); r=(0,)
    for h in range(110,181,6):
        t=contours(cv2.resize(_L,(round(_L.shape[1]*h/_L.shape[0]),h),interpolation=cv2.INTER_AREA)); t=np.minimum(t,160)
        _,v,_,p=cv2.minMaxLoc(cv2.matchTemplate(g,t,cv2.TM_CCOEFF_NORMED))
        if v>r[0]: r=(v,p[0],p[1],t.shape[1],h)
    return r
def ecart(a,b):
    dx=max(a[0]-b[0]-b[2],b[0]-a[0]-a[2],0); dy=max(a[1]-b[1]-b[3],b[1]-a[1]-a[3],0); return round((dx*dx+dy*dy)**.5)
OCR=None
def texte(im):
    global OCR
    if OCR is None:
        from rapidocr_onnxruntime import RapidOCR; OCR=RapidOCR()
    r,_=OCR(im); return [(t,min(p[0] for p in q),min(p[1] for p in q),max(p[0] for p in q),max(p[1] for p in q)) for q,t,s in (r or []) if float(s)>.6]
def controle(d):
    F=sorted(f for f in glob.glob(d+'/*') if re.search(r'/\d+\.(png|jpe?g)$',f)); err=[];voir=[];ref=None;vus=0;insta=not('tiktok' in d or d.endswith('/tt'))
    I=[cv2.imread(f) for f in F]
    for k,(f,im) in enumerate(zip(F,I)):
        n=os.path.basename(f)[:2]; H,W=im.shape[:2]; E=etiquettes(im); T=titre(E); X=texte(im); prem,der=k==0,k==len(F)-1
        if (W,H)!=(1080,1350): err.append(f'{n} taille {W}x{H} au lieu de 1080x1350')
        for t,x0,y0,x1,y1 in X:
            if min(x0,y0,W-x1,H-y1)<BORD: voir.append(f'{n} « {t} » est à {max(0,round(min(x0,y0,W-x1,H-y1)))} px du bord')
        if not T: voir.append(f'{n} titre en deux étiquettes non trouvé : rien mesuré ici'); 
        else:
            vus+=1; a,b=T; c,l=sorted((a[3],b[3])); haut,bas,g,dr=a[2],H-b[2]-b[4],a[1],W-max(a[1]+a[3],b[1]+b[3])
            if b[3]<TRES_COURTE*a[3]: err.append(f'{n} titre : la 2e ligne est très courte sous la 1re ({100*c/l:.0f} %)')
            elif c<LARGEURS*l: voir.append(f'{n} titre : lignes de largeurs différentes, la courte fait {100*c/l:.0f} % de la longue')
            cote=g if abs(a[1]-b[1])<=4 else dr; bout=min(haut,bas)
            if abs(cote-bout)>MARGE and not any(abs(cote-p)<=2 and abs(bout-q)<=2 for p,q in ADMISES): (err if haut<bas else voir).append(f'{n} marges du titre inégales : {cote} px sur le côté, {bout} px en {"haut" if haut<bas else "bas"}')
            if prem and insta and abs(cote-34-bout)>MARGE: voir.append(f'{n} dans la grille Insta, qui coupe 34 px de chaque côté, le titre est à {cote-34} px du côté et {bout} px du {"haut" if haut<bas else "bas"}')
            if ref is None: ref=(n,cote,haut,a[1])
            elif abs(a[1]-ref[3])>MARGE: err.append(f'{n} le titre saute : bord gauche à {a[1]} px au lieu de {ref[3]} (image {ref[0]})')
        if prem and insta:
            for e in E:
                if e[1]+RETRAIT<ICONE[2] and e[1]+e[3]-RETRAIT>ICONE[0] and e[2]<ICONE[3] and e[2]+e[4]>ICONE[1]: err.append(f"{n} un mot du titre passe sous l'icône d'Insta (en haut à droite)")
        if prem or der:
            s,*q=logo(im)
            if s<.45: voir.append(f'{n} logo non trouvé (accord {s:.2f})')
            else:
                x,y,w,h=q
                if prem and insta and x<ICONE[2] and x+w>ICONE[0] and y<ICONE[3] and y+h>ICONE[1]: err.append(f"{n} le logo passe sous l'icône d'Insta (en haut à droite)")
                if T:
                    p=min(ecart(q,e[1:]) for e in E)
                    if p<AIR: (err if p<COLLE else voir).append(f'{n} logo {"collé au" if p<COLLE else "assez près du"} titre : {p} px')
                    dy=y-T[0][2]
                    if y<270 and T[0][2]<270 and abs(dy)>ALIGNE: (err if prem and insta else voir).append(f'{n} haut du logo {abs(dy)} px plus {"bas" if dy>0 else "haut"} que le haut du titre')
                if der and not(x+w/2>W/2 and y<H/2): (err if T else voir).append(f"{n} dernière image : le logo n'est pas en haut à droite")
        dedans=[t for t,x0,y0,x1,y1 in X if any(e[1]-5<=(x0+x1)/2<=e[1]+e[3]+5 and e[2]-5<=(y0+y1)/2<=e[2]+e[4]+5 for e in E)]
        if any(re.match(r'0\d\b(?!\s*is)',t.strip()) for t in dedans[:1]): err.append(f'{n} titre numéroté (« {dedans[0]} »)')
        if der and not re.search(r'save|comment|send|link\s*in\s*bio',' '.join(t for t,*_ in X),re.I): err.append(f"{n} pas d'appel à l'action sur la dernière image")
    return len(F),vus,err,voir
if __name__=='__main__':
    if len(sys.argv)<2: sys.exit(__doc__)
    mal=0
    for d in sys.argv[1:]:
        d=d.rstrip('/'); S=[x for x in (d+'/insta',d+'/tiktok',d+'/ig',d+'/tt') if os.path.isdir(x)] or [d]
        for s in S:
            n,m,e,v=controle(s); mal|=bool(e) or not m
            print(f'\n{s} (titre mesuré sur {m} images sur {n}) : '+('REFUSÉ' if e else 'PASSE' if m else 'NON MESURÉ, à contrôler à la main'))
            for t in e: print('  ERREUR ',t)
            for t in v: print('  À VOIR ',t)
    sys.exit(1 if mal else 0)
