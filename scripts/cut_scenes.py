"""Cut art/scenes.jpg (Canva holding page 2) into full-bleed scene images."""
import sys
from pathlib import Path
from PIL import Image
Image.MAX_IMAGE_PIXELS = None
root = Path(sys.argv[1]); im = Image.open(root/'art/scenes.jpg').convert('RGB'); k = im.width/1080
out = root/'public/assets/backgrounds'; out.mkdir(parents=True, exist_ok=True)
B = {'interior':(0,0,540,303.5),'slicing':(540,0,1080,303.5),'rice':(0,304,540,607.5),'rolling':(540,304,1080,607.5),'plating':(540,608,1080,911.5),'tempura':(540,912.5,837.5,1080)}
for n,b in B.items():
    c = im.crop(tuple(round(v*k) for v in b)); c = c.resize((1920, round(1920*c.height/c.width)), Image.LANCZOS)
    c.save(out/f'{n}.webp', quality=80, method=5); c.resize((960, round(960*c.height/c.width)), Image.LANCZOS).save(out/f'{n}-sm.webp', quality=76, method=5); print(n, c.size)
