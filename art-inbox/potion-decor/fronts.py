"""Potion Shop shop fronts: img2img from the workshop painting so the layout (floor, back wall, shelves) lines up.

python fronts.py [names...] [--denoise 0.75] [--tries 2]
Writes out/<name>-d<denoise>-<try>.png
"""
import json, sys, time, urllib.parse, urllib.request
from pathlib import Path

COMFY = 'http://127.0.0.1:8188'
HERE = Path(__file__).parent
SRC = Path(r'C:\Users\Giant\AppData\Local\Temp\claude\4fad24db9753203a\c3717c12-a672-48dc-aaa7-de46828d206b\scratchpad\potion-plan-wt\src\games\potion\art\paint\back\workshop.webp')
STYLE = ("Warm storybook digital painting, soft painterly brushwork, rich jewel colours with gentle glowing magical light, "
         "rounded friendly shapes, cosy whimsical fantasy, children's picture book look, no text. ")
LAYOUT = (" Wide view seen from the front like a stage: a big open empty floor across the whole front and middle, a centre-piece at "
          "the back middle, shelves of glowing potion bottles on the left and right walls, the ceiling at the top. The floor is clear, "
          "with no furniture or objects in the middle. Empty background scenery for a children's game. Wide landscape. "
          "Suitable for children aged 7 to 12.")
FRONTS = {
    'plain': "The inside of a small simple plain potion shop, just starting out: bare wooden plank walls, a small plain stone hearth with a little fire at the back centre, two simple plain wooden shelves left and right with only a few dusty potion bottles, one small window, a single candle lantern, a plain wooden floor, humble and modest, soft dim evening light.",
    'cottage': "The inside of a cosy magical potion shop inside a giant red-and-white toadstool in an enchanted forest: curved "
               "mushroom-stem walls, round little windows showing a misty green forest, glowing blue mushrooms growing on the walls, "
               "a round mossy stone hearth at the back, wooden shelves of potions, moss and ferns, fairy lights.",
    'lighthouse': "The inside of a potion shop at the top of a seaside lighthouse: a round room with whitewashed stone walls and big "
                  "windows all round showing a bright blue sea, waves and seagulls, the great golden lighthouse lamp glowing at the "
                  "back centre, ropes, shells and brass telescopes, shelves of sea-green potions, polished wooden floor.",
    'lodge': "The inside of a grand log lodge potion shop high in snowy mountains: thick log walls, a huge roaring stone fireplace at "
             "the back centre, tall windows showing snowy peaks and falling snow, fur rugs on the walls, antler-free wooden beams with "
             "warm lanterns, shelves of icy blue and amber potions, a wide wooden floor.",
    'bazaar': "The inside of a magnificent desert crystal bazaar potion shop: sandstone arches with a golden sunset sky and dunes beyond, "
              "huge glowing purple and turquoise crystals growing from the walls, silk awnings in rich colours, brass lamps, a "
              "crystal fountain at the back centre, carved shelves of jewel-bright potions, a patterned tiled floor.",
    'reef': "The inside of a magical glass dome potion shop on the sea floor: a huge curved glass wall showing a bright coral reef, "
            "colourful fish, sea turtles and a gentle whale swimming past, shafts of sunlight from above, a giant glowing pearl in an "
            "open clam shell at the back centre, coral shelves of glowing potions, a smooth sand-coloured floor.",
    'castle': "The inside of a magnificent grand hall in a castle on the clouds: tall golden pillars, huge arched windows showing "
              "fluffy clouds and a rainbow, white marble walls with gold trim, crystal chandeliers, a grand golden fireplace at the "
              "back centre, tall gilded shelves of shining potions, a polished marble floor, very grand and royal.",
    'observatory': "The inside of a breathtaking crystal-domed potion shop floating in outer space: a huge glass dome showing a swirling "
                   "purple and blue galaxy, ringed planets, moons and shooting stars, a giant glowing golden star globe on a pedestal "
                   "at the back centre, floating shelves of potions glowing like stars, a polished dark floor reflecting starlight, "
                   "the most magical and impressive room of all.",
}


def call(path, body=None):
    req = urllib.request.Request(COMFY + path, data=json.dumps(body).encode() if body else None, headers={'Content-Type': 'application/json'})
    with urllib.request.urlopen(req, timeout=60) as r:
        return json.loads(r.read())


def upload(path: Path) -> str:
    from PIL import Image
    import io, uuid
    buf = io.BytesIO()
    Image.open(path).convert('RGB').resize((1536, 864)).save(buf, 'PNG')
    boundary = uuid.uuid4().hex
    body = (f'--{boundary}\r\nContent-Disposition: form-data; name="image"; filename="potion-workshop-src.png"\r\n'
            f'Content-Type: image/png\r\n\r\n').encode() + buf.getvalue() + f'\r\n--{boundary}\r\nContent-Disposition: form-data; name="overwrite"\r\n\r\ntrue\r\n--{boundary}--\r\n'.encode()
    req = urllib.request.Request(COMFY + '/upload/image', data=body, headers={'Content-Type': f'multipart/form-data; boundary={boundary}'})
    with urllib.request.urlopen(req, timeout=60) as r:
        return json.loads(r.read())['name']


def graph(img: str, text: str, seed: int, denoise: float) -> dict:
    sample = lambda latent, d: {'class_type': 'KSampler', 'inputs': {
        'model': ['4', 0], 'positive': ['5', 0], 'negative': ['6', 0], 'latent_image': latent, 'seed': seed, 'steps': 8,
        'cfg': 1.0, 'sampler_name': 'res_multistep', 'scheduler': 'simple', 'denoise': d}}
    return {
        '1': {'class_type': 'UNETLoader', 'inputs': {'unet_name': 'z_image_turbo_int8_convrot.safetensors', 'weight_dtype': 'default'}},
        '2': {'class_type': 'CLIPLoader', 'inputs': {'clip_name': 'qwen_3_4b_fp8_mixed.safetensors', 'type': 'lumina2', 'device': 'default'}},
        '3': {'class_type': 'VAELoader', 'inputs': {'vae_name': 'ae.safetensors'}},
        '4': {'class_type': 'ModelSamplingAuraFlow', 'inputs': {'model': ['1', 0], 'shift': 3.0}},
        '5': {'class_type': 'CLIPTextEncode', 'inputs': {'clip': ['2', 0], 'text': text}},
        '6': {'class_type': 'ConditioningZeroOut', 'inputs': {'conditioning': ['5', 0]}},
        '20': {'class_type': 'LoadImage', 'inputs': {'image': img}},
        '21': {'class_type': 'VAEEncode', 'inputs': {'pixels': ['20', 0], 'vae': ['3', 0]}},
        '8': sample(['21', 0], denoise),
        '9': {'class_type': 'VAEDecode', 'inputs': {'samples': ['8', 0], 'vae': ['3', 0]}},
        '11': {'class_type': 'ImageScaleBy', 'inputs': {'image': ['9', 0], 'upscale_method': 'lanczos', 'scale_by': 1.5}},
        '12': {'class_type': 'VAEEncode', 'inputs': {'pixels': ['11', 0], 'vae': ['3', 0]}},
        '13': sample(['12', 0], 0.4),
        '14': {'class_type': 'VAEDecode', 'inputs': {'samples': ['13', 0], 'vae': ['3', 0]}},
        '10': {'class_type': 'SaveImage', 'inputs': {'images': ['14', 0], 'filename_prefix': 'potion/front'}},
    }


def main():
    args = sys.argv[1:]
    denoise, tries = 0.75, 2
    if '--denoise' in args:
        i = args.index('--denoise'); denoise = float(args[i + 1]); del args[i:i + 2]
    if '--tries' in args:
        i = args.index('--tries'); tries = int(args[i + 1]); del args[i:i + 2]
    names = args or list(FRONTS)
    out = HERE / 'out'
    out.mkdir(exist_ok=True)
    img = upload(SRC)
    for name in names:
        for n in range(1, tries + 1):
            dest = out / f'{name}-d{int(denoise * 100)}-{n}.png'
            if dest.exists():
                continue
            seed = (sum(map(ord, name)) * 7919 + n * 104729) % 2**32
            job = call('/prompt', {'prompt': graph(img, STYLE + FRONTS[name] + LAYOUT, seed, denoise)})['prompt_id']
            for _ in range(300):
                time.sleep(2)
                done = call(f'/history/{job}').get(job)
                if done:
                    break
            else:
                sys.exit(f'{dest.name}: too slow')
            im = next(i for o in done['outputs'].values() for i in o.get('images', []))
            q = urllib.parse.urlencode({'filename': im['filename'], 'subfolder': im['subfolder'], 'type': im['type']})
            with urllib.request.urlopen(f'{COMFY}/view?{q}', timeout=60) as r:
                dest.write_bytes(r.read())
            print(dest.name, flush=True)


if __name__ == '__main__':
    main()
