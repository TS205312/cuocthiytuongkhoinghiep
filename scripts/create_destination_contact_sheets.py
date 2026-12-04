import json
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

root = Path(__file__).resolve().parents[1]
data = json.loads((root / "database/cham_viet_destination_profiles_102.json").read_text(encoding="utf-8"))
profiles = [p for p in data["destination_profiles"] if p.get("image_urls")]
font = ImageFont.truetype("C:/Windows/Fonts/arial.ttf", 12)
cols, thumb_w, thumb_h, label_h = 5, 200, 120, 42
for batch in range((len(profiles) + 19) // 20):
    items = profiles[batch * 20 : (batch + 1) * 20]
    rows = (len(items) + cols - 1) // cols
    sheet = Image.new("RGB", (cols * thumb_w, rows * (thumb_h + label_h)), "white")
    draw = ImageDraw.Draw(sheet)
    for i, profile in enumerate(items):
        path = root / "public" / profile["image_urls"][0].lstrip("/")
        with Image.open(path) as source:
            thumb = source.convert("RGB")
            thumb.thumbnail((thumb_w - 8, thumb_h - 8))
            x, y = (i % cols) * thumb_w, (i // cols) * (thumb_h + label_h)
            sheet.paste(thumb, (x + (thumb_w - thumb.width) // 2, y + (thumb_h - thumb.height) // 2))
        draw.text((x + 4, y + thumb_h), f"{profile['id']} · {profile['name'][:22]}", fill="black", font=font)
        attr = (profile.get("image_attributions") or [{}])[0]
        draw.text((x + 4, y + thumb_h + 16), f"{attr.get('license_name', '')} · {attr.get('author', '')[:24]}", fill="#555", font=font)
    target = root / f"destination-contact-{batch + 1}.jpg"
    sheet.save(target, quality=88)
    print(target)
