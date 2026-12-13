"""Turn preview screenshots into one contact sheet per context; IG shots get an Instagram-style frame."""
import sys, glob, os
from PIL import Image, ImageDraw, ImageFont
out = sys.argv[1] if len(sys.argv) > 1 else 'preview'
F = lambda s: ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', s)

def ig_frame(im):
    # im is 1170x1992 (390x664 @3x). Phone screen 1170x2532.
    W, H = 1170, 2532
    fr = Image.new('RGB', (W, H), (255, 255, 255))
    d = ImageDraw.Draw(fr)
    d.text((90, 50), '9:41', fill=(0, 0, 0), font=F(46))
    d.rounded_rectangle((W - 200, 58, W - 90, 102), 12, outline=(0, 0, 0), width=4)
    top = 141; bar = 132
    d.line((70, top + 40, 120, top + 90), fill=(0, 0, 0), width=8); d.line((120, top + 40, 70, top + 90), fill=(0, 0, 0), width=8)
    d.text((W // 2, top + 40), 'achuza.glilit', fill=(0, 0, 0), font=F(44), anchor='mt')
    d.text((W // 2, top + 92), 'Instagram', fill=(140, 140, 140), font=F(30), anchor='mt')
    for k in range(3): d.ellipse((W - 130 + k * 28, top + 60, W - 114 + k * 28, top + 76), fill=(0, 0, 0))
    y0 = top + bar
    fr.paste(im.resize((W, im.height * W // im.width)), (0, y0))
    yb = y0 + 1992
    d.rectangle((0, yb, W, H), fill=(250, 250, 250)); d.line((0, yb, W, yb), fill=(220, 220, 220), width=3)
    for k, x in enumerate((200, 430, 740, 970)):
        d.polygon([(x, yb + 75), (x + 40, yb + 45), (x + 40, yb + 105)] if k == 0 else [(x, yb + 45), (x + 40, yb + 75), (x, yb + 105)] if k == 1 else [(x, yb + 45), (x + 50, yb + 45), (x + 50, yb + 105), (x, yb + 105)], outline=(60, 60, 60), width=5) if k < 3 else d.ellipse((x, yb + 50, x + 50, yb + 100), outline=(60, 60, 60), width=5)
    d.rounded_rectangle((W // 2 - 200, H - 40, W // 2 + 200, H - 26), 7, fill=(0, 0, 0))
    return fr

for name, cols, tw in (('desktop', 2, 900), ('phone', 4, 390), ('instagram', 4, 390)):
    files = sorted(glob.glob(os.path.join(out, f'{name}-[0-9]*.png')))
    if not files: continue
    ims = [Image.open(f).convert('RGB') for f in files]
    if name == 'instagram': ims = [ig_frame(i) for i in ims]
    ims = [i.resize((tw, i.height * tw // i.width)) for i in ims]
    th = max(i.height for i in ims); gap = 16
    rows = (len(ims) + cols - 1) // cols
    sheet = Image.new('RGB', (cols * tw + (cols + 1) * gap, rows * th + (rows + 1) * gap), (40, 40, 40))
    for k, i in enumerate(ims):
        sheet.paste(i, (gap + (cols - 1 - k % cols) * (tw + gap), gap + (k // cols) * (th + gap)))  # RTL order
    sheet.save(os.path.join(out, f'sheet-{name}.jpg'), quality=82)
    print(name, len(ims), sheet.size)
