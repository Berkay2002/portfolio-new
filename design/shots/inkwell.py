"""Inkwell: its own interface in a browser, with design/shots/inkwell/engine.py instead of the Rust engine and a played answer instead of Claude or Codex.
The tools, labels and cards are the ones src-tauri/src/ai writes. The people and papers are made up; thesis.pdf is his own, from public/papers.
First, once: an archive of Inkwell's origin/main in .shots/inkwell, there `pnpm install --ignore-scripts && pnpm exec vite build`.
The papers, on the Mac (its letters): ../bin/heavy uv run -q --with playwright --with pymupdf python design/shots/inkwell.py papers
The rest: ../bin/lap -s .shots/inkwell/dist -s .shots/inkwell-papers -s .shots/fonts/selawik shoot design/shots/inkwell.py [look] <shot> ...   look = a few pictures, to try things."""
import json, pathlib, subprocess, sys, time, urllib.request
from contextlib import contextmanager
from shots import FOLLOW, ROOT, RAW, Film, ease, page, shoot, still
from loop import loop
from segoe import segoe

HERE = ROOT / 'design/shots/inkwell'; APP = ROOT / '.shots/inkwell'; PDF = ROOT / '.shots/inkwell-papers'
UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36 Edg/140.0.0.0'
NAME = 'Nora Lindqvist'

FORM = {'Name': NAME, 'Address': 'Flat 12, Hazel Court', 'Email': 'nora@hazelcourt.example', 'First day': '1 February 2027', 'Boat': 'Single scull', 'Can swim 200 m': 'Yes'}

def papers(_):
    """The pages of HTML as PDF files with real text, and the form with real fields."""
    import pymupdf, shutil
    (PDF / 'small').mkdir(parents=True, exist_ok=True)
    shutil.copy(next((ROOT / 'public/papers').glob('when-agentic*.pdf')), PDF / 'thesis.pdf')
    for html, to in [('Lease agreement', 'Lease agreement'), ('Lease agreement, small', 'small/Lease agreement'), ('Rowing club', 'Rowing club'), ('Rowing club, small', 'small/Rowing club')]:
        with page((HERE / f'{html}.html').as_uri()) as pg:
            pg.pdf(path=PDF / f'{to}.pdf', prefer_css_page_size=True, print_background=True)
        if 'Rowing' not in to: continue
        pdf = pymupdf.open(PDF / f'{to}.pdf')
        labels = {l['spans'][0]['text'].strip(): pymupdf.Rect(l['bbox']) for b in pdf[0].get_text('dict')['blocks'] for l in b.get('lines', [])}
        boxes = [d['rect'] for d in pdf[0].get_drawings() if d['rect'].width > 200 and 15 < d['rect'].height < 40]
        for name in FORM:
            y = (labels[name].y0 + labels[name].y1) / 2; r = next(b for b in boxes if b.y0 < y < b.y1)
            w = pymupdf.Widget(); w.field_name, w.field_type, w.rect = name, pymupdf.PDF_WIDGET_TYPE_TEXT, r + (6, 3, -4, -3)
            w.text_font, w.text_fontsize, w.border_width = 'Helv', 13, 0; pdf[0].add_widget(w)
        pdf.save(PDF / 'form.pdf'); (PDF / 'form.pdf').replace(PDF / f'{to}.pdf')

@contextmanager
def app(files, port, turn='', width=1200, height=700, px=2560, settings={}, **more):
    engine = subprocess.Popen([sys.executable, HERE / 'engine.py', str(port), APP / 'dist', *map(str, files)])
    try:
        for _ in range(50):
            try: urllib.request.urlopen(f'http://127.0.0.1:{port}/'); break
            except OSError: time.sleep(.1)
        ai = dict(consent=True, claudeConsent=True, provider='claude', permissions='auto', width=400, mode='docked') | settings
        init = (HERE / 'bridge.js').read_text() + f'''
          window.__files = {json.dumps([pathlib.Path(f).name for f in files])};
          localStorage.setItem("inkwell.ai", {json.dumps(json.dumps(ai))}); localStorage.setItem("inkwell.theme", "light");
          window.__turn = {turn or 'async()=>{}'};'''
        with page(f'http://127.0.0.1:{port}/', width, height, px, init=init, user_agent=UA, **more) as pg:
            pg.on('pageerror', lambda e: print('page error:', e))
            segoe(pg); pg.wait_for_selector('.viewer .page'); pg.evaluate("__inkwell.useStore.getState().setSidebar('none')")
            yield pg
    finally: engine.terminate(); engine.wait()

def settled(pg):
    """Every answer of the engine has come and is drawn."""
    pg.wait_for_function('__busy===0'); pg.wait_for_timeout(60); pg.wait_for_function('__busy===0')

REDACT = '''async ({ question, wait, act, card, edited, say }) => {
  const name = "%s", text = { text: name };
  await wait(700); act("1", "redact_find_and_mark", "edit", `Mark “${name}” for redaction`, "running"); await wait(350);
  await edited("stand_in_mark", text); act("1", "redact_find_and_mark", "edit", `Mark “${name}” for redaction`);
  await wait(500); act("2", "redact_list_marks", "read", "Listed the redaction marks"); await wait(500);
  const label = "Permanently redact 3 marks on p. 1, delete ALL comments and markup, strip metadata and all hidden data";
  const yes = await card("3", "redact_apply", "permanent", label, `“${name}”, “${name}”, “${name}” · pp. 1`);
  if (!yes) return;
  await wait(300); await edited("stand_in_apply", text, { marks: 3, sanitize: {}, verify: { leaks: [] } }); act("3", "redact_apply", "permanent", label);
  await wait(250);
  await say("Done. The name is gone from all three places, and none of it is left in the file. Save as a new file if you want to keep the original.");
}''' % NAME

ASK = f'Redact my name, {NAME}, and apply it'
CLOSE_ASK = f'Redact {NAME} for good'

def ready(pg):
    pg.add_style_tag(content='* { caret-color: transparent !important }')  # it blinks by the computer's clock, not the film's
    pg.evaluate('__inkwell.useAi.getState().setOpen(true)'); pg.wait_for_selector('.ax-input textarea')
    pg.evaluate('document.querySelector(".ax-input textarea").spellcheck = false'); settled(pg)

FILL = '''async ({ wait, act, card, edited, say }) => {
  const values = %s, label = "Fill 6 fields";
  await wait(700); act("1", "list_form_fields", "read", "Listed the form fields"); await wait(600);
  const yes = await card("2", "fill_form_fields", "edit", label, Object.entries(values).map(([k, v]) => `${k} = “${v}”`).join(" · "));
  if (!yes) return;
  await wait(200); await edited("stand_in_fill", { values }); act("2", "fill_form_fields", "edit", label); await wait(250);
  await say("All six fields are filled in. Look them over before you save.");
}''' % json.dumps(FORM)
FILL_ASK = f'Fill this in. {NAME}, Flat 12, Hazel Court, nora@hazelcourt.example. I start 1 February 2027 in a single scull, and I can swim.'

class Take(Film):
    """Waits for the engine before every picture, and knows where each part began."""
    def frame(self):
        ms = 1000 / self.fps; pg = self.pg
        pg.clock.run_for(round((self.n + 1) * ms) - round(self.n * ms)); pg.evaluate(FOLLOW, ms)
        while pg.evaluate('new Promise((r) => { const c = new MessageChannel(); c.port1.onmessage = () => r(__busy); c.port2.postMessage(0) })'): time.sleep(.004)
        shoot(pg, self.dir / f'{self.n:05d}.png', self.clip); self.n += 1
    def until(self, js, limit=9):
        for _ in range(round(limit * self.fps)):
            if self.pg.evaluate(js): return
            self.frame()
        raise SystemExit(f'never happened: {js}')

def play(pg, name, words, clip=None, after=2.4, speed=28):
    """One take: asked, marked, the card, Apply, done. The film begins at the card, goes on to the end, and fades into the beginning, which leads to the card."""
    box = pg.locator('.ax-input textarea').bounding_box(); x0, y0 = box['x'] + box['width'] * .5, box['y'] - 46
    pg.locator('.ax-input textarea').focus(); pg.mouse.move(x0, y0); settled(pg)
    film = Take(pg, name, clip=clip); film.rest(.5); first = film.n
    for i, c in enumerate(words):
        pg.keyboard.type(c)
        while film.n < first + (i + 1) * 60 / speed: film.frame()
    film.rest(.25); pg.keyboard.press('Enter')
    film.until('!!document.querySelector(".ax-approve")'); film.rest(.6); start = film.n; film.rest(1)
    b = pg.locator('.ax-approve button').first.bounding_box(); x, y = b['x'] + b['width'] * .6, b['y'] + b['height'] * .62
    film.glide(.8, x0, y0, x, y); film.rest(.25); pg.mouse.down(); film.rest(.1); pg.mouse.up()
    film.until('!__inkwell.useAi.getState().pending'); film.rest(after); loop(film, start)

def stills(pg, name, words, clip=None, speed=0):
    name = name.split('/')[1]; at = lambda i: shoot(pg, RAW / f'inkwell/{name}-look-{i}.png', clip)
    pg.fill('.ax-input textarea', words); at(0); pg.keyboard.press('Enter')
    pg.wait_for_selector('.ax-approve'); pg.wait_for_timeout(500); settled(pg); at(1)
    pg.locator('.ax-approve button').first.click(); pg.wait_for_function('!__inkwell.useAi.getState().pending'); pg.wait_for_timeout(500); settled(pg); at(2)

def assistant(look):
    with app([PDF / 'Lease agreement.pdf'], 8641, REDACT, 1200, 700, 2400, settings=dict(width=420)) as pg:
        ready(pg); (stills if look else play)(pg, 'inkwell/assistant', ASK)

def narrow(pg, zoom, top):
    pg.add_style_tag(content='.app { grid-template-columns: minmax(0, 1fr) }')  # the toolbar, outside the picture, is wider than this window and would push the page aside
    pg.wait_for_timeout(300); pg.evaluate(f'__inkwell.useStore.getState().setZoom(__inkwell.useStore.getState().active, {zoom})'); pg.wait_for_timeout(300)
    pg.evaluate(f'document.querySelector(".viewer").scrollTop = {top}'); settled(pg)

def assistant_close(look):
    """The page of a window with the Redact panel open beside it, and over the page the bar with the whole card. What is typed is below the picture."""
    with app([PDF / 'small/Lease agreement.pdf'], 8642, REDACT, 1136, 581, 3105, settings=dict(mode='bar')) as pg:
        pg.locator('button[aria-label="Redact"]').click(); ready(pg); narrow(pg, .92, 72)
        clip = (132, 82, 472, 439)
        if look: return stills(pg, 'inkwell/assistant-close', CLOSE_ASK, clip)
        pg.keyboard.type(CLOSE_ASK); settled(pg); play(pg, 'inkwell/assistant-close', '', clip)

def fill(look):
    with app([PDF / 'Rowing club.pdf'], 8643, FILL, 1200, 550, 2560, settings=dict(width=420, provider='codex', permissions='ask')) as pg:
        ready(pg); (stills if look else play)(pg, 'inkwell/fill', FILL_ASK, speed=45)

def fill_close(look):
    with app([PDF / 'small/Rowing club.pdf'], 8645, FILL, 720, 850, 1968, settings=dict(mode='bar', provider='codex', permissions='ask')) as pg:
        ready(pg); narrow(pg, .92, 0); (stills if look else play)(pg, 'inkwell/fill-close', FILL_ASK, (124, 82, 472, 760), speed=45)

def viewer(look):
    with app([PDF / 'thesis.pdf'], 8644, '', 1200, 750, 3024) as pg:
        pg.evaluate("__inkwell.useStore.getState().setSidebar('outline')"); pg.wait_for_timeout(500)
        pg.evaluate('__inkwell.useStore.getState().goTo(__inkwell.useStore.getState().active, 26)'); pg.wait_for_timeout(500); settled(pg); still(pg, 'inkwell/viewer')

def tools(look):
    """The panel with all the tools, as long as the list is."""
    with app([PDF / 'Rowing club.pdf'], 8646, '', 1200, 2700, 1200 * 1290 / 298) as pg:
        pg.get_by_role('button', name='Tools', exact=True).first.click(); pg.mouse.move(700, 900); pg.wait_for_timeout(700); pg.evaluate('document.activeElement.blur()'); settled(pg)
        end = pg.evaluate("Math.max(...[...document.querySelectorAll('.sidebar *, aside *, [class*=tools] *')].filter(e => e.children.length === 0 && e.getBoundingClientRect().right < 300).map(e => e.getBoundingClientRect().bottom).filter(y => y < 2690))"); print(end)
        still(pg, 'inkwell/tools', (0, 84, 298, round(end) + 14 - 84))

if __name__ == '__main__':
    names = [a for a in sys.argv[1:] if a != 'look'] or ['assistant', 'assistant_close', 'fill', 'viewer']
    for n in names: globals()[n]('look' in sys.argv)
