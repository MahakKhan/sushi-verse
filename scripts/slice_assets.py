"""Slice art/sheet.png (4x4 grid) into plates, ingredient sprites, props and sauce.
Usage: python scripts/slice_assets.py . contact.png"""
import json, sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage as nd
Image.MAX_IMAGE_PIXELS = None
root = Path(sys.argv[1]); pub = root/'public/assets'; C = 1400
for d in ['dishes','ingredients','particles','sauces','chopsticks','backgrounds','videos']: (pub/d).mkdir(parents=True, exist_ok=True)
sheet = Image.open(root/'art/sheet.png').convert('RGBA')
cell = lambda i: np.array(sheet.crop(((i%4)*C, (i//4)*C, (i%4+1)*C, (i//4+1)*C)))

def clean(a, erode=1):
    """Pull the matte in and recolour edge pixels from the solid interior, which removes halos."""
    al = nd.gaussian_filter(nd.minimum_filter(a[...,3].astype(float), 2*erode+1), .7)
    al[al < 10] = 0
    solid = al > 235; a = a.copy()
    if solid.any():
        d, idx = nd.distance_transform_edt(~solid, return_indices=True)
        near = (al > 0) & ~solid & (d < 5); a[near,:3] = a[idx[0][near], idx[1][near], :3]
    a[...,3] = al.clip(0,255).astype('uint8'); a[al == 0] = 0
    return a
def bbox(al, t=12):
    ys, xs = np.where(al > t); return int(xs.min()), int(ys.min()), int(xs.max()+1), int(ys.max()+1)
def save(im, p, q=84): im.save(pub/p, quality=q, method=5, alpha_quality=95)

D = ['salmon','tuna','dragon','tempura','midnight','tokyo','salmon-lifted','empty']
with ThreadPoolExecutor(6) as ex: P = list(ex.map(lambda i: clean(cell(i)), range(8)))
for n, p in zip(D, P): print(n, bbox(p[...,3]))
bs = np.array([bbox(p[...,3]) for p in P]); box = (*bs[:,:2].min(0), *bs[:,2:].max(0))
print('common box', box)

# liftable nigiri = what differs between the 5 piece and the 4 piece plate
full, four = P[0].astype(int), P[6].astype(int)
diff = np.abs(full[...,:3]-four[...,:3]).max(-1)
m = nd.binary_opening(nd.gaussian_filter(diff.astype(float), 1.2) > 34, iterations=3)
lit = full[...,:3].max(-1) > 88            # food only: drops the plate and the cast shadow
m = nd.binary_opening(m & nd.binary_closing(lit, iterations=3), iterations=13)
lab, n = nd.label(m); sz = nd.sum(m, lab, range(1, n+1)); print('diff parts', sorted(sz.astype(int))[-6:])
m = nd.binary_fill_holes(nd.binary_closing(lab == 1+np.argmax(sz), iterations=8))
piece = P[0].copy(); piece[...,3] = (nd.gaussian_filter(m.astype(float), 1.4)*255).clip(0,255).astype('uint8'); piece[~nd.binary_dilation(m, iterations=4)] = 0
pb = bbox(piece[...,3]); print('piece', pb)
pim = np.array(Image.fromarray(piece).crop(pb)); from PIL import ImageDraw
sl = Image.new('L', (pim.shape[1], pim.shape[0]), 255)   # sliver of the neighbouring nigiri
ImageDraw.Draw(sl).polygon([(0,100),(98,100),(74,138),(44,176),(34,204),(0,204)], fill=0)
pim[...,3] = np.minimum(pim[...,3], nd.gaussian_filter(np.array(sl), 1)); save(Image.fromarray(pim), 'dishes/salmon-piece.webp', 90)
W, H = box[2]-box[0], box[3]-box[1]
meta = {'plate': [int(W), int(H)], 'piece': [round((pb[0]-box[0])/W,4), round((pb[1]-box[1])/H,4), round((pb[2]-pb[0])/W,4), round((pb[3]-pb[1])/H,4)]}
for n, p in zip(D, P):
    im = Image.fromarray(p).crop(box); save(im, f'dishes/{n}.webp', 88)
    save(im.resize((420, round(420*H/W)), Image.LANCZOS), f'dishes/{n}-sm.webp')

def split(arr, cols, rows, name, folder, maxpx):
    lab, n = nd.label(arr[...,3] > 12, structure=np.ones((3,3)))
    ar = nd.sum(np.ones_like(lab), lab, range(1,n+1)); cm = nd.center_of_mass(lab>0, lab, range(1,n+1))
    h, w = arr.shape[:2]; k = np.full(n+1, -1)
    for i,(a,c) in enumerate(zip(ar,cm)):
        if a >= 30: k[i+1] = min(rows-1,int(c[0]*rows/h))*cols + min(cols-1,int(c[1]*cols/w))
    mm = k[lab]; out = {}
    for c in range(cols*rows):
        b = arr.copy(); b[mm != c] = 0; b = clean(b)
        im = Image.fromarray(b).crop(bbox(b[...,3])); im.thumbnail((maxpx,maxpx), Image.LANCZOS)
        nm = name[c] if isinstance(name, list) else f'{name}-{c+1}'
        save(im, f'{folder}/{nm}.webp'); out[nm] = im.size
    return out
jobs = [(cell(8+i), 3, 3, D[i], 'ingredients', 460) for i in range(6)] + [(cell(14), 2, 2, ['stick','nigiri','rice','salmon'], 'chopsticks', 900)]
sizes = {}
with ThreadPoolExecutor(6) as ex:
    for o in ex.map(lambda j: split(*j), jobs): sizes.update(o)
s = clean(cell(15)); im = Image.fromarray(s).crop(bbox(s[...,3])); save(im, 'sauces/ribbon.webp', 88); sizes['ribbon'] = im.size
sizes['stick'] = (104, 1900)  # run draw_stick.py afterwards: it replaces the low-resolution chopstick
meta['sizes'] = sizes; (root/'lib/sprite-meta.json').write_text(json.dumps(meta)); print(meta)

# contact sheet on loud colours: halos show up here
cs = Image.new('RGBA', (1800, 1500), '#C5304A'); x = y = 0
for i, n in enumerate(D+['salmon-piece']):
    t = Image.open(pub/f'dishes/{n}.webp'); t.thumbnail((340,300)); cs.alpha_composite(t, ((i%5)*355, (i//5)*280))
for i, n in enumerate(sizes):
    f = next(p for p in pub.rglob(f'{n}.webp') if p.parent.name != 'dishes'); t = Image.open(f).convert('RGBA'); t.thumbnail((130,140)); cs.alpha_composite(t, ((i%13)*137, 580+(i//13)*160))
cs.convert('RGB').save(sys.argv[2])
