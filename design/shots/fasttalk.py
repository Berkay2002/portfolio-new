"""FastTalk version 2 in its own demo mode (app/src/devMock.ts), with a conversation of our own in place of its one line. No model, microphone or speaker is used.
First, once: fasttalk-v2@ab77d37, in app/: npm ci --ignore-scripts && NODE_ENV=development npx vite build --mode development, and the dist to .shots/fasttalk-dist.
Run: ../bin/lap -s .shots/fasttalk-dist -s .shots/fonts/selawik shoot design/shots/fasttalk.py [look] conversation conversation_close"""
import functools, http.server, sys, threading
from contextlib import contextmanager
from loop import loop
from segoe import segoe
from shots import ROOT, RAW, Film, page, shoot

FIRST = [dict(role='user', text='I have eggs, cold rice and half a cabbage. What can I make?'), dict(role='assistant', text='Fried rice. Slice the cabbage thin and let it brown first.')]
TURNS = [('How hot should the pan be?', 'As hot as it goes. Fry the rice until it crackles, then push it aside and crack in the eggs.'),
         ('And the soy sauce?', 'Last, around the edge of the pan. It browns in a second.')]
# What the app hears from its engine: the same snapshots, in the same order, as devMock.ts sends.
SAY = '''(next) => { const w = window; w.__snap = { ...(w.__snap ?? { turnId: 1, revision: 1000, cancellationEpoch: 0, partialTranscript: "", committedTranscript: "", assistantTranscript: "", transcript: [], pendingClause: null, lastError: null, state: "listening" }), ...next };
  w.__snap.revision++; w.__TAURI_INTERNALS__.invoke("plugin:event|emit", { event: "conversation-snapshot", payload: structuredClone(w.__snap) }) }'''
HEARD = '''(() => { const i = window.__TAURI_INTERNALS__, was = i.invoke; i.invoke = async (c, ...a) => { const r = await was(c, ...a); return c === "audio_status" && r ? { ...r, speechActive: !!window.__voice } : r } })()'''

@contextmanager
def app(width, height, px):
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    server = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=ROOT / '.shots/fasttalk-dist')); threading.Thread(target=server.serve_forever, daemon=True).start()
    with page(f'http://127.0.0.1:{server.server_port}/?mock', width, height, px, scheme='dark') as pg:
        segoe(pg); pg.get_by_role('button', name='Prepare FastTalk').click(); pg.wait_for_timeout(1800)
        pg.evaluate(HEARD); pg.get_by_role('button', name='Start conversation').click(); pg.wait_for_timeout(100)
        pg.evaluate(SAY, dict(state='listening', transcript=FIRST if width > 600 else [])); pg.wait_for_timeout(300); pg.mouse.move(5, 5)
        if width < 600: pg.evaluate('scrollTo(0, document.querySelector(".conversation-pane").offsetTop - 12)')
        yield pg
    server.shutdown()

def talk(pg, name, clip=None):
    film = Film(pg, name, clip=clip); said = list(FIRST) if not clip else []; say = lambda **k: pg.evaluate(SAY, k); start = None
    film.rest(.5)
    for user, answer in TURNS:
        pg.evaluate('window.__voice = true'); words = user.split()
        for i in range(len(words)): say(state='listening', partialTranscript=' '.join(words[:i + 1])); film.rest(.24)
        film.rest(.35); pg.evaluate('window.__voice = false')
        say(state='thinking', partialTranscript='', committedTranscript=user); film.rest(.45)  # his own measurement: within 0.49 s
        say(state='speaking', assistantTranscript=answer, pendingClause=answer); start = start or film.n + 6
        film.rest(len(answer) / 24)
        said += [dict(role='user', text=user), dict(role='assistant', text=answer)]
        say(state='listening', transcript=said, committedTranscript='', assistantTranscript='', pendingClause=None); film.rest(.5)
    film.rest(.6); loop(film, start)

def look(pg, name, clip=None):
    pg.evaluate(SAY, dict(state='speaking', committedTranscript=TURNS[0][0], assistantTranscript=TURNS[0][1])); pg.wait_for_timeout(700); shoot(pg, RAW / f'{name}-look.png', clip)

SHOTS = dict(conversation=((1200, 750, 2400), None), conversation_close=((430, 556, 1290), (0, 10, 430, 430)))
if __name__ == '__main__':
    for n in [a for a in sys.argv[1:] if a != 'look'] or SHOTS:
        size, clip = SHOTS[n]
        with app(*size) as pg: (look if 'look' in sys.argv else talk)(pg, f'fasttalk/{n.replace("_", "-")}', clip)
