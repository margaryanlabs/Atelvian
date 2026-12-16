"""Compare original concept references, offline. Never approves or publishes."""
import argparse
import hashlib
import json
from pathlib import Path
from PIL import Image, ImageDraw, ImageOps


def compare(paths, output):
    output = output.resolve()
    if output.suffix.lower() != '.png' or {'public', 'concept-media'} & set(output.parts):
        raise ValueError('Use a non-public PNG output')
    if not 2 <= len(paths) <= 8:
        raise ValueError('Choose two to eight references')
    sheet = Image.new('RGB', (1440, 76 + 468 * ((len(paths) + 1) // 2)), '#eee9e0')
    draw = ImageDraw.Draw(sheet)
    draw.text((24, 22), 'ATELVIAN / REFERENCE COMPARISON / NOT APPROVED', fill='#282828')
    results, seen = [], set()
    for i, path in enumerate(paths):
        with Image.open(path) as image:
            if getattr(image, 'n_frames', 1) != 1:
                raise ValueError('Animated reference')
            photo = ImageOps.exif_transpose(image).convert('RGB')
        w, h = photo.size
        pixel_hash = hashlib.sha256(str(photo.size).encode() + photo.tobytes()).hexdigest()
        duplicate = pixel_hash in seen
        seen.add(pixel_hash)
        status = 'duplicate' if duplicate else 'resolution_pass_only' if w >= 1920 and max(w, h) >= 2400 else 'reference_only'
        results.append({'file': path.name, 'width': w, 'height': h,
                        'sha256': hashlib.sha256(path.read_bytes()).hexdigest(), 'status': status})
        x, y = 24 + i % 2 * 708, 58 + i // 2 * 468
        preview = ImageOps.contain(photo, (684, 402))
        sheet.paste(preview, (x + (684-preview.width)//2, y + (402-preview.height)//2))
        draw.text((x, y+410), f'{i+1:02d} / {w} x {h} / {status.upper()}', fill='#282828')
    with output.open('xb') as f:
        sheet.save(f, format='PNG')
    return {'approved': False, 'references': results, 'contact_sheet': str(output)}


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--output', required=True, type=Path)
    parser.add_argument('paths', nargs='+', type=Path)
    args = parser.parse_args()
    print(json.dumps(compare(args.paths, args.output), indent=2))
