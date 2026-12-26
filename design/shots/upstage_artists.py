"""The real artists in Upstage's pictures, and how they get into the throwaway checkout that statsforspotify.py takes its shots from.
Run in the checkout's place, before its stand-in and its build:  uv run -q --with pillow python design/shots/upstage_artists.py <the checkout>
The ids are Wikidata's (P1902). Names and pictures are what Spotify's open oEmbed address answers, without a login; it gives 320 px, and the
same address with the 640 prefix gives the size the app itself gets. The pictures stay in the checkout and are never put in this repository.
The stand-in counts its history from an artist's place in its list, so only names and pictures change: every position is as it was. The places
that are not here never reach a top ten in the shots. No song or album shows in any of them, so those are still the stand-in's own."""
import io, json, pathlib, re, sys, time, urllib.parse, urllib.request
from PIL import Image

LEAD = 7 # the same artist on the start page, on the artist's own page and in the overview
ARTISTS = { # place in scripts/stand-in/catalog.mjs: (name, id)
    0: ('Big Thief', '5QdyldG4Fl4TPiOIeMNpBZ'),
    1: ('ROSALÍA', '7ltDVBr6mKbRvohxheJ9h1'),
    2: ('ABBA', '0LcJLqbBmaGUft1e9Mm8HV'),
    3: ('Laleh', '62QZPjYQMoo5g56FP9Webq'),
    4: ('Frank Ocean', '2h93pZq0e7k5yf4dywlkpM'),
    5: ('Fever Ray', '5hE6NCoobhyEu6TRSbjOJY'),
    7: ('Adele', '4dpARuHxo51G3z768sgnrY'),
    8: ('Phoebe Bridgers', '1r1uxoy19fzMxunt3ONAkG'),
    10: ('Robyn', '6UE7nl9mha6s8z0wFQFIZ2'),
    11: ('Sampha', '2WoVwexZuODvclzULjPQtm'),
    12: ('Daft Punk', '4tZwfgrHOc3mvqYlEYSvVi'),
    14: ('RAYE', '5KKpBU5eC2tJDzf0wmlRp2'),
    15: ('Fontaines D.C.', '3SXwqSqAoBz9WCI9PDQzY6'),
    16: ('Peggy Gou', '2mLA48B366zkELXYx7hcDN'),
    21: ('Natalia Lafourcade', '1hcdI2N1023RvSwLzTtdsp'),
    23: ('HAIM', '4Ui2kfOqGujY81UcPrb5KE'),
    25: ('Burna Boy', '3wcj11K77LjEY1PkEazffa'),
    26: ('Nina Simone', '7G1GBhoKtEPnP86X2PvEYO'),
    27: ('Kraftwerk', '0dmPX6ovclgOy8WWJaFEUU'),
    30: ('Hozier', '2FXC3k01G6Gw61bmprjgqS'),
    32: ('Stromae', '5j4HeCoUlzhfWtjAfM1acR'),
    33: ('First Aid Kit', '21egYD1eInY6bGFcniCRT1'),
    35: ('PJ Harvey', '12VaqyEhgwDRuFfEqbnrpz'),
    39: ('James Blake', '53KwLdlmrlCelAZMaLVZqU'),
    40: ('Khruangbin', '2mVVjNmdjXZZDvhgQWiakk'),
    42: ('David Bowie', '0oSGxfWSnnOXhD2fKuz2Gy'),
    48: ('Janelle Monáe', '6ueGR6SWhUJfvEhqkvMsVs'),
    49: ('Bad Bunny', '4q3ewBCX7sLwd24euuV69X'),
    51: ('Little Dragon', '6Tyzp9KzpiZ04DABQoedps'),
    52: ('Mitski', '2uYWxilOVlUdk4oV9DvwqK'),
    57: ('Fleetwood Mac', '08GQAI4eElDnROBrJRGE0X'),
    58: ('Zara Larsson', '1Xylc3o4UrD53lo9CvFvVg'),
    61: ('Beyoncé', '6vWDO969PvNqNYHIOW5v0m'),
}
# The example on the app's own start page (lib/example.ts): its keys, and the place above.
EXAMPLE = dict(marta=LEAD, ferro=1, paper=2, oda=3, juno=10, teo=11, ines=14, etta=26, sixfold=27, baptiste=32, harbor=33, wren=52)

def get(url): # it answers 504 now and then
    for wait in (2, 5, 10, 0):
        try: return urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'}), timeout=30).read()
        except OSError:
            if not wait: raise
            time.sleep(wait)
def swap(file, *pairs):
    s = file.read_text()
    for a, b in pairs: assert a in s, f'{file.name}: {a}'; s = s.replace(a, b)
    file.write_text(s)

if __name__ == '__main__':
    app = pathlib.Path(sys.argv[1]); assert (app / 'scripts/stand-in/catalog.mjs').exists(), 'not a checkout of the app'
    catalog, example = app / 'scripts/stand-in/catalog.mjs', app / 'lib/example.ts'
    lines = re.search(r'ARTISTS = `(.*?)`', catalog.read_text(), re.S)[1].split('\n')
    for n, (name, id) in ARTISTS.items():
        said = json.loads(get('https://open.spotify.com/oembed?url=' + urllib.parse.quote(f'https://open.spotify.com/artist/{id}')))
        assert said['title'] == name, f"{id} is {said['title']}, not {name}"
        im = Image.open(io.BytesIO(get(said['thumbnail_url'].replace('ab67616100005174', 'ab6761610000e5eb')))).convert('RGB'); assert im.size == (640, 640), (name, im.size)
        lap = f'-{n // 28}' if n >= 28 else '' # the file server.mjs answers with for this place
        for f in [app / f'scripts/stand-in/art/a{n % 28 + 1:02d}{lap}.webp'] + [app / f'public/example/{k}.webp' for k, at in EXAMPLE.items() if at == n]: im.save(f, quality=95, method=6)
        swap(catalog, (lines[n] + ('\n' if n < len(lines) - 1 else '`'), name + lines[n][lines[n].index('|'):] + ('\n' if n < len(lines) - 1 else '`')))
    s = example.read_text()
    for k, n in EXAMPLE.items(): s, one = re.subn(rf'\b{k}: "[^"]*"', f'{k}: "{ARTISTS[n][0]}"', s); assert one == 1, k
    example.write_text(s)
    # An invented friend must not wear a real artist's face, and the start page may not call real artists made up.
    swap(app / 'scripts/stand-in/history.mjs', ('avatar: "a11"', 'avatar: "a45"'), ('avatar: "a3"', 'avatar: "a46"'))
    swap(app / 'app/(public)/page.tsx', ('The artists shown here are made up.', 'The list shown here is an example.'))
    print(len(ARTISTS), 'artists in', app)
