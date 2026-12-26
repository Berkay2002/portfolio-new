"""Vokko's pictures and films. The app's own demo mode (no server) with a made-up community: see vokko/seed.ts.txt and vokko/setup.mjs.
First: git archive of github.com/Berkay2002/vokko in .shots/vokko with its node_modules, node design/shots/vokko/setup.mjs .shots/vokko <scenes>, and
`npx vite --port 1455` in apps/desktop. Then: ... python design/shots/vokko.py [name ...]"""
import os, shutil, sys
from shots import RAW, page, still, Film, ease
sys.path.insert(0, str(__import__('pathlib').Path(__file__).parent / 'vokko'))
import octopus

URL = 'http://127.0.0.1:1455/channels/@me?as=elin&mockLatency=0'
# A Thursday in August, just before seven: the channel's own evening, and the season in the photographs.
SUMMER = "{const R=Date,o=R.UTC(2026,7,13,16,54)-R.now();globalThis.Date=class extends R{constructor(...a){a.length?super(...a):super(R.now()+o)}static now(){return R.now()+o}}}"

def show(pg, channel):
    pg.wait_for_function("window.__vokkoMock && Object.keys(window.__vokko.appStore.getState().channels).length > 4")
    pg.evaluate("""name=>{const c=Object.values(__vokko.appStore.getState().channels).find(c=>c.name===name);history.pushState({},'',`/channels/${c.guild_id??'@me'}/${c.id}`);dispatchEvent(new PopStateEvent('popstate'))}""", channel)

def go(pg, channel):
    """Opens a channel the way a click does (a reload would start the demo over)."""
    phone = pg.evaluate('innerWidth') < 768
    show(pg, 'photos' if phone else channel)
    if phone: # it shows the list first
        row = pg.locator('.app-frame.nav-open').get_by_role('button' if channel == 'Game night' else 'link', name=channel).first
        row.tap(); pg.wait_for_timeout(600)

def join(pg, speaking=()):
    go(pg, 'Game night')
    pg.evaluate('s=>{window.__demo.speaking=s}', list(speaking))
    pg.get_by_role('button', name='Join Voice', exact=True).click(); pg.wait_for_timeout(1200); pg.mouse.move(3, 3); pg.wait_for_timeout(400)

def sketch(pg, seconds=52, scores=(2, 3, 1, 2, 1, 2)):
    """Maya draws; the others' copies are played by this script over the game's own messages. Returns a function that sends as somebody."""
    pg.evaluate("""([strokes,secs,scores])=>{const m=window.__vokkoMock,ch=m.channelIdByName('Game night');
      m.requestAs('maya','PUT',`/channels/${ch}/game`,{game_id:'builtin:sketch'});
      const who=m.requestAs('maya','GET',`/channels/${ch}/game/players`),names=window.__demo.users;
      window.__app=Object.fromEntries(who.map(p=>[names[p.user_id],p.app_id]));
      window.__as=(name,data,to)=>m.requestAs(name,'POST',`/channels/${ch}/game/messages`,to?{data,to}:{data});
      m.gameRelay((from,data,to)=>{if(from!=='elin'||data.t!=='sync?')return;
        const order=['maya','jonas','priya','theo','elin','omar'],s=Object.fromEntries(order.map((n,i)=>[window.__app[n],scores[i]]));
        setTimeout(()=>window.__as('maya',{t:'snap',n:4,drawer:window.__app.maya,len:7,secs,over:false,scores:s,top:0,cleared:0,i:0,total:1,strokes:[]},window.__app.elin),30)})}""", [[], seconds, list(scores)])
    pg.get_by_role('button', name='Open Sketch').click(); pg.wait_for_timeout(700)

def fine(pg):
    """The board is 800 x 600 whatever the screen. The same strokes, painted on one pixel for each of the screen's."""
    next(f for f in pg.frames if '/games/sketch/' in f.url).evaluate("""()=>{const c=document.getElementById('canvas'),r=c.getBoundingClientRect(),k=r.width*devicePixelRatio/800,x=c.getContext('2d');
      c.width=Math.round(800*k);c.height=Math.round(600*k);x.setTransform(k,0,0,k,0,0);x.fillStyle='#fff';x.fillRect(0,0,800,600)}""")

def draw(pg, batches, first=1):
    pg.evaluate("([b,s])=>b.forEach((x,i)=>window.__as('maya',{t:'s',n:4,seq:s+i,...x}))", [batches, first])

def guess(pg, name, text): pg.evaluate("([n,t])=>window.__as(n,{t:'g',n:4,text:t})", [name, text])
def right(pg, name): pg.evaluate("n=>window.__as('maya',{t:'end',n:4,by:window.__app[n],word:'octopus'})", name)

def hairline(pg):
    """The next person's tile, scrolled out of sight but for one pixel of its edge."""
    pg.evaluate("document.querySelectorAll('.voice-tile.strip').forEach(e=>{const l=e.getBoundingClientRect().left,r=e.parentElement.getBoundingClientRect().right;if(l<r&&l>r-6)e.style.visibility='hidden'})")

GUESSES = (('omar', 'umbrella'), ('jonas', 'spider?'), ('theo', 'angry carrot'), ('jonas', 'spider with a hat'))

def round_of_sketch(pg, guesses=GUESSES, chat=False):
    join(pg, ['maya', 'omar'])
    if chat: pg.get_by_role('button', name='Show Chat').first.click(); pg.wait_for_timeout(500); pg.evaluate('document.activeElement.blur()')
    sketch(pg); pg.wait_for_timeout(1200); fine(pg)
    draw(pg, octopus.batches()); hairline(pg)
    for g in guesses: guess(pg, *g)
    pg.wait_for_timeout(700)

CALL = (375, 81, 1540, 819) # of a window of 1915 x 900: the call and its chat, without the app's lists, so that the game, the tiles and the talk fill the picture

def call(): # the first picture: a game in a call, wrong guesses, everybody talking beside it
    with page(URL, 1915, 900, 1915 * 3024 / 1540, scheme='dark') as pg: round_of_sketch(pg, chat=True); still(pg, 'vokko/call', CALL)

def call_phone():
    with page(URL, 430, 612, 1290, scheme='dark', mobile=True) as pg: round_of_sketch(pg, GUESSES[1:]); still(pg, 'vokko/call-phone') # as high as the first screen has room for

def chat(): # planning the evening: a picture, replies, reactions, who is there
    with page(URL, 1280, 772, 3024, scheme='dark', init=SUMMER) as pg:
        go(pg, 'game-night'); pg.locator('.chat-msg').first.wait_for(); pg.wait_for_timeout(1500); still(pg, 'vokko/chat')

def chat_phone():
    with page(URL, 430, 720, 1290, scheme='dark', mobile=True, init=SUMMER) as pg:
        go(pg, 'cabin-weekend'); pg.wait_for_timeout(1500); pg.evaluate('document.activeElement.blur()'); still(pg, 'vokko/phone')

def chat_close(): # the same evening, on a phone
    with page(URL, 430, 716, 1290, scheme='dark', mobile=True, init=SUMMER) as pg:
        go(pg, 'game-night'); pg.wait_for_timeout(1500); pg.evaluate('document.activeElement.blur()'); still(pg, 'vokko/chat-close')

OPERA = 'e2e4 e7e5 g1f3 d7d6 d2d4 c8g4 d4e5 g4f3 d1f3 d6e5 f1c4 g8f6 f3b3 d8e7 b1c3 c7c6 c1g5 b7b5 c3b5 c6b5 c4b5 b8d7 e1c1 a8d8'.split() # Morphy's game at the opera, before the sacrifice

FOUR = [3, 3, 2, 4, 6, 2, 1, 0, 1, 0, 4, 3, 1, 1, 2, 3, 3, 4, 3, 1, 1, 4, 2, 2, 0, 4, 4] # red wins with the last one

def board_game(pg, game, name, seat):
    """Elin sits first and her copy hosts the match; Theo's moves come over the game's own messages, hers from clicks. Returns the game's frame and theo(i, move, args)."""
    pg.evaluate("""g=>{const m=window.__vokkoMock,ch=m.channelIdByName('Game night');m.requestAs('theo','PUT',`/channels/${ch}/game`,{game_id:'builtin:'+g});
      window.__as=(name,data)=>m.requestAs(name,'POST',`/channels/${ch}/game/messages`,{data});
      m.gameRelay((from,data)=>{if(from==='elin'&&data.t==='room')window.__match=data.room})}""", game)
    pg.get_by_role('button', name=f'Open {name}').click(); f = pg.frame_locator('iframe'); f.get_by_role('button', name=f'Sit as {seat}').click()
    pg.evaluate("window.__as('theo',{t:'seat',seat:'1'})"); f.get_by_role('button', name='Start', exact=True).click(); pg.wait_for_timeout(300)
    return f, lambda i, move, args: pg.evaluate("([type,args,s])=>window.__as('theo',{t:'a',m:String(window.__match.match),s,act:{type:'MAKE_MOVE',payload:{type,args}}})", [move, args, i])

def opera(pg):
    """Twelve moves each, 24 minutes into the call. Her rook is picked up, and the squares it can go to are marked."""
    join(pg, ['theo']); pg.evaluate('{const n=Date.now;Date.now=()=>n()+1448e3}')
    f, theo = board_game(pg, 'chess', 'Chess', 'White'); square = lambda q: f.locator(f'[data-square="{q}"]')
    for i, m in enumerate(OPERA):
        if i % 2: theo(i, 'move', [m[:2], m[2:]])
        else: square(m[:2]).click(); square(m[2:]).click()
        pg.wait_for_timeout(230)
    square('d1').click(); f.locator('body').evaluate('()=>scrollTo(0,0)'); pg.mouse.move(3, 3); pg.wait_for_timeout(1300)

def chess():
    with page(URL, 1435, 900, 1435 * 3024 / 1432, scheme='dark') as pg: opera(pg); still(pg, 'vokko/chess', (0, 0, 1432, 900)) # without the edge of what waits outside the window

def chess_phone():
    with page(URL, 430, 900, 1290, scheme='dark', mobile=True) as pg: opera(pg); still(pg, 'vokko/chess-phone')

def four(): # won, on a phone
    with page(URL, 430, 900, 1290, scheme='dark', mobile=True) as pg:
        join(pg, ['theo']); f, theo = board_game(pg, 'four-in-a-row', 'Four in a Row', 'Red')
        for i, c in enumerate(FOUR):
            if i % 2: theo(i, 'drop', [c])
            else: f.get_by_role('button', name=f'Drop in column {c + 1}').click()
            pg.wait_for_timeout(120)
        f.locator('body').evaluate('()=>scrollTo(0,0)'); pg.wait_for_timeout(400); still(pg, 'vokko/four')

LINES = [(.30, 'omar', 'umbrella'), (.52, 'jonas', 'spider?'), (.72, 'theo', 'angry carrot'), (.93, 'jonas', 'spider with a hat')]

def film(name, width, height, px, mobile, lines, clip=None):
    """Maya draws, they guess wrong, Elin types the word, everybody laughs. Recorded in that order. The finished film begins with the drawing done
    (its poster is the first thing seen): last part first, then a short melt into the empty board."""
    with page(URL, width, height, px, scheme='dark', mobile=mobile) as pg:
        join(pg, ['maya']); clip and (pg.get_by_role('button', name='Show Chat').first.click(), pg.wait_for_timeout(500)); sketch(pg, 62); pg.wait_for_timeout(1500); fine(pg); hairline(pg)
        f = Film(pg, f'vokko/{name}', clip=clip); talk = lambda *n: pg.evaluate('n=>{window.__demo.speaking=n}', list(n))
        # one pen, evenly fast, a short lift between the strokes
        todo, step = [], 0
        for i, (c, w, p) in enumerate(octopus.strokes(), 1):
            for k, q in enumerate(p):
                step += 6 if k == 0 else min(60, ((q[0] - p[k - 1][0]) ** 2 + (q[1] - p[k - 1][1]) ** 2) ** .5) * (.45 if w == 2 else .8)
                todo.append((step, i, c, w, p[max(0, k - 1)], q))
        said, seq, at = 0, 0, 0
        f.rest(.4)
        def pen(t):
            nonlocal said, seq, at
            groups = {}
            while at < len(todo) and todo[at][0] <= t * step + 1e-6:
                _, i, c, w, a, q = todo[at]; groups.setdefault((i, c, w), list(a)).extend(q); at += 1
            for (i, c, w), p in groups.items(): seq += 1; draw(pg, [dict(id=i, c=c, w=w, p=p)], seq)
            while said < len(lines) and t >= lines[said][0]:
                guess(pg, *lines[said][1:]); said += 1
                if said == 2: talk('jonas')
                if said == len(lines) - 1: talk('theo')
        f.each(6.2, pen); talk('maya', 'omar'); f.rest(.35); start = f.n # everything is as in the first picture
        f.rest(.9); box = pg.frame_locator('iframe').locator('#guess'); box.focus()
        for ch in 'octopus': pg.keyboard.type(ch); f.rest(.13)
        f.rest(.35); pg.keyboard.press('Enter'); f.rest(.1); right(pg, 'elin'); f.rest(.15); talk('theo', 'jonas', 'priya'); f.rest(2.6)
        total = f.n; f.done()
    from PIL import Image
    d, melt, out = f.dir, 24, RAW / f'vokko/{name}-film'; shutil.rmtree(out, ignore_errors=True); out.mkdir()
    order = [*range(start, total), *range(melt, start)]; tail = total - start - melt
    for n, i in enumerate(order):
        to = out / f'{n:05d}.png'
        if 0 <= n - tail < melt: a = (n - tail + 1) / (melt + 1); Image.blend(Image.open(d / f'{i:05d}.png').convert('RGB'), Image.open(d / f'{n - tail:05d}.png').convert('RGB'), ease(a)).save(to, compress_level=1)
        else: os.link(d / f'{i:05d}.png', to)
    print(out, len(order), 'pictures')

def game(): film('game', 1915, 900, 1915 * 2560 / 1540, False, LINES, CALL)
def game_phone(): film('game-phone', 430, 612, 1290, True, LINES[1:])

SHOTS = dict(call=call, call_phone=call_phone, chat=chat, chat_phone=chat_phone, chat_close=chat_close, chess=chess, chess_phone=chess_phone, four=four, game=game, game_phone=game_phone)
if __name__ == '__main__':
    for n in sys.argv[1:] or SHOTS: SHOTS[n]()
