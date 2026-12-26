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

def call(): # the first picture: the whole app, with a game in a call, wrong guesses, everybody talking beside it
    with page(URL, 1694, 900, 3024, scheme='dark') as pg: round_of_sketch(pg, chat=True); still(pg, 'vokko/call')

def chat(): # planning the evening: a picture, replies, reactions, who is there
    with page(URL, 1280, 772, 3024, scheme='dark', init=SUMMER) as pg:
        go(pg, 'game-night'); pg.locator('.chat-msg').first.wait_for(); pg.wait_for_timeout(1500); still(pg, 'vokko/chat')

def chat_phone():
    with page(URL, 430, 720, 1290, scheme='dark', mobile=True, init=SUMMER) as pg:
        go(pg, 'cabin-weekend'); pg.wait_for_timeout(1500); pg.evaluate('document.activeElement.blur()'); still(pg, 'vokko/phone')

OPERA = 'e2e4 e7e5 g1f3 d7d6 d2d4 c8g4 d4e5 g4f3 d1f3 d6e5 f1c4 g8f6 f3b3 d8e7 b1c3 c7c6 c1g5 b7b5 c3b5 c6b5 c4b5 b8d7 e1c1 a8d8'.split() # Morphy's game at the opera, before the sacrifice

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

LINES = [(.30, 'omar', 'umbrella'), (.52, 'jonas', 'spider?'), (.72, 'theo', 'angry carrot'), (.93, 'jonas', 'spider with a hat')]

def game():
    """Maya draws, they guess wrong, Elin types the word, everybody laughs. Recorded in that order. The finished film begins with the drawing done
    (its poster is the first thing seen): last part first, then a short melt into the empty board."""
    with page(URL, 1694, 900, 2560, scheme='dark') as pg:
        join(pg, ['maya']); pg.get_by_role('button', name='Show Chat').first.click(); pg.wait_for_timeout(500); sketch(pg, 62); pg.wait_for_timeout(1500); fine(pg); hairline(pg)
        f = Film(pg, 'vokko/game'); talk = lambda *n: pg.evaluate('n=>{window.__demo.speaking=n}', list(n))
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
            while said < len(LINES) and t >= LINES[said][0]:
                guess(pg, *LINES[said][1:]); said += 1
                if said == 2: talk('jonas')
                if said == len(LINES) - 1: talk('theo')
        f.each(6.2, pen); talk('maya', 'omar'); f.rest(.35); start = f.n # everything is as in the first picture
        f.rest(.9); box = pg.frame_locator('iframe').locator('#guess'); box.focus()
        for ch in 'octopus': pg.keyboard.type(ch); f.rest(.13)
        f.rest(.35); pg.keyboard.press('Enter'); f.rest(.1); right(pg, 'elin'); f.rest(.15); talk('theo', 'jonas', 'priya'); f.rest(2.6)
        total = f.n; f.done()
    from PIL import Image
    d, melt, out = f.dir, 24, RAW / 'vokko/game-film'; shutil.rmtree(out, ignore_errors=True); out.mkdir()
    order = [*range(start, total), *range(melt, start)]; tail = total - start - melt
    for n, i in enumerate(order):
        to = out / f'{n:05d}.png'
        if 0 <= n - tail < melt: a = (n - tail + 1) / (melt + 1); Image.blend(Image.open(d / f'{i:05d}.png').convert('RGB'), Image.open(d / f'{n - tail:05d}.png').convert('RGB'), ease(a)).save(to, compress_level=1)
        else: os.link(d / f'{i:05d}.png', to)
    print(out, len(order), 'pictures')

# The parts of the app, one by one, for the page's tiles. A bot, a thread and a poll are made through the app's own routes.
def servers(): # the servers, and the channels of one of them
    with page(URL, 1280, 640, 1280 * 1720 / 374, scheme='dark', init=SUMMER) as pg:
        go(pg, 'game-night'); pg.wait_for_timeout(1200); still(pg, 'vokko/servers', (0, 32, 374, 500))

def thread(): # a thread of its own under a message, with a poll in it, on a phone
    with page(URL, 430, 600, 1720, scheme='dark', mobile=True, init=SUMMER) as pg:
        go(pg, 'game-night'); pg.locator('.chat-msg').first.wait_for()
        pg.evaluate("""()=>{const m=window.__vokkoMock,ch=m.channelIdByName('game-night'),as=(n,v,p,b)=>m.requestAs(n,v,p,b),soup=as('maya','GET',`/channels/${ch}/messages?limit=50`).find(x=>x.content.startsWith("I'm cooking"));
          const t=as('theo','POST',`/channels/${ch}/messages/${soup.id}/threads`,{name:'What goes with the soup?'}).id,say=(n,content)=>as(n,'POST',`/channels/${t}/messages`,{content});
          say('omar','I bake. The only question is what.');
          const q=as('omar','POST',`/channels/${t}/messages`,{poll:{question:{text:'Which bread?'},answers:['Sourdough','Focaccia','Rye with seeds'].map(text=>({poll_media:{text}})),duration:24,allow_multiselect:false}});
          for(const [n,a] of [['maya',2],['jonas',2],['priya',1],['elin',2]])as(n,'PUT',`/channels/${t}/polls/${q.id}/answers/${a}/@me`);
          say('priya','Focaccia travels badly on a bike'); say('jonas','Then I will fetch it with the car')}""")
        pg.get_by_text('What goes with').first.click(); pg.wait_for_timeout(1800); pg.evaluate('document.activeElement.blur()'); still(pg, 'vokko/thread')

def roles(): # the member list: every role has its heading and its colour
    with page(URL, 1280, 772, 1280 * 1290 / 236, scheme='dark', init=SUMMER) as pg: go(pg, 'game-night'); pg.wait_for_timeout(1500); still(pg, 'vokko/roles', (1024, 98, 236, 372))

def people(): # a call with everybody in it, and nothing else
    with page(URL, 430, 600, 1720, scheme='dark', mobile=True) as pg: join(pg, ['maya', 'theo']); still(pg, 'vokko/people')

def people_wide():
    with page(URL, 1440, 520, 1440 * 2560 / 1064, scheme='dark') as pg: join(pg, ['maya', 'theo']); still(pg, 'vokko/people-wide', (376, 82, 1064, 434))

def bot(): # the commands of a bot
    with page(URL, 430, 600, 1720, scheme='dark', mobile=True, init=SUMMER) as pg:
        pg.set_default_timeout(9000); pg.wait_for_function("window.__vokkoMock && Object.keys(window.__vokko.appStore.getState().channels).length > 4")
        pg.evaluate("""()=>{const m=window.__vokkoMock,g=Object.values(__vokko.appStore.getState().guilds).find(g=>g.name==='The Long Table').id,app=m.requestAs('maya','POST','/applications',{name:'Dice'});
          m.requestAs('maya','POST',`/oauth2/authorize?client_id=${app.id}`,{guild_id:g,permissions:'3072'});
          m.requestAs('maya','PUT',`/applications/${app.id}/commands`,[['roll','Throw the dice'],['teams','Split us into two teams'],['whose-turn','Who begins?'],['score','Show the score so far']].map(([name,description])=>({name,description})));const e=m.requestAs('maya','GET',`/guilds/${g}`).roles.find(r=>r.id===g);m.requestAs('maya','PATCH',`/guilds/${g}/roles/${g}`,{permissions:String(BigInt(e.permissions)|1n<<31n)})}"""); go(pg, 'game-night'); pg.wait_for_timeout(800)
        pg.get_by_role('textbox').last.click(); pg.keyboard.type('/'); pg.wait_for_timeout(2000)
        still(pg, 'vokko/bot')

SHOTS = dict(call=call, chat=chat, chat_phone=chat_phone, chess=chess, chess_phone=chess_phone, game=game, servers=servers, thread=thread, roles=roles, people=people, people_wide=people_wide, bot=bot)
if __name__ == '__main__':
    for n in sys.argv[1:] or SHOTS: SHOTS[n]()
