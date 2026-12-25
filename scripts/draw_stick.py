"""Draws the lacquered chopstick at high resolution (the generated one was too small to enlarge). Tip points down."""
import sys
from pathlib import Path
import numpy as np
from PIL import Image
S=2; H=1900*S; W=104*S
y=np.arange(H)[:,None]/H; x=(np.arange(W)[None,:]-W/2+.5)/S
half=48-(48-13)*y**.92; half=np.where(y>.988, half*np.sqrt(np.clip(1-((y-.988)/.012)**2,0,1)), half); half=np.where(y<.006, half*np.sqrt(np.clip(1-((.006-y)/.006)**2*.4,0,1)), half)
u=x/np.maximum(half,.01); a=np.clip((half-np.abs(x))*S*.5+.5,0,1)
sh=.5+.5*np.cos(u*1.45); hl=np.exp(-((u+.42)/.13)**2); hl2=np.exp(-((u-.66)/.16)**2)
base=np.array([30,20,18])[None,None]*(.35+.8*sh[...,None])+hl[...,None]*np.array([150,132,122])*.8+hl2[...,None]*np.array([96,44,38])*.55
gold=np.array([197,164,109])[None,None]*(.45+.7*sh[...,None])+hl[...,None]*np.array([70,68,60])
band=((y>.10)&(y<.128))|((y>.137)&(y<.143)); band=np.broadcast_to(band,(H,W))
rgb=np.where(band[...,None],gold,base).clip(0,255)
im=Image.fromarray(np.dstack([rgb,a*255]).astype('uint8'),'RGBA').resize((W//S,H//S),Image.LANCZOS)
im.save(Path(sys.argv[1])/'public/assets/chopsticks/stick.webp',quality=92,method=5); print(im.size)
