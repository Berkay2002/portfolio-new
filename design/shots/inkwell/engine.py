"""A stand-in for Inkwell's Rust engine, so that its real interface runs in a browser on any computer. It draws pages with MuPDF, the library
the app itself uses, and answers the few commands the shots need; everything else gets null. The interface is Inkwell's own build, unchanged.
Run: uv run --with pymupdf python engine.py <port> <inkwell/dist> <file.pdf> ...   Only this computer can reach it."""
import json, mimetypes, pathlib, sys, threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import pymupdf as fitz

port, dist, files = int(sys.argv[1]), pathlib.Path(sys.argv[2]).resolve(), sys.argv[3:]
lock = threading.Lock()  # MuPDF works for one at a time
INK = (0.102, 0.110, 0.125)

class Doc:
    def __init__(self, file):
        self.file, self.name = file, pathlib.Path(file).name
        self.pdf, self.rev, self.undo, self.lists = fitz.open(file), 0, None, {}
    def sizes(self): return [[p.rect.width, p.rect.height] for p in self.pdf]
    def state(self, redacted=False):
        return dict(rev=self.rev, pageCount=len(self.pdf), sizes=self.sizes(), path=self.name, dirty=self.rev > 0, undo=self.undo, redo=None, redacted=redacted)
    def step(self, label): self.rev += 1; self.undo = label; self.lists = {}
    def drawn(self, page):
        if page not in self.lists: self.lists[page] = self.pdf[page].get_displaylist()
        return self.lists[page]

docs = {}
flat = lambda q: [v for p in (q.ul, q.ur, q.ll, q.lr) for v in (p.x, p.y)]

def marks(d):
    out = []
    for p in d.pdf:
        for a in p.annots(types=[fitz.PDF_ANNOT_REDACT]):
            r = a.rect; out.append(dict(page=p.number, xref=a.xref, quads=[flat(r.quad)], wholePage=False, label=a.info['content']))
    return out

def field(p, w):
    r, on = w.rect, w.field_type == fitz.PDF_WIDGET_TYPE_CHECKBOX; none = dict(kind='none'); value = '' if on else w.field_value or ''
    return dict(page=p.number, xref=w.xref, node=w.xref, name=w.field_name, kind='checkbox' if on else 'text', rect=[r.x0, r.y0, r.x1, r.y1], tab=0,
                value=value, values=[], defaultValue='', checked=on and w.field_value not in ('Off', False, None, ''), export='Yes', options=[], readOnly=False, required=False,
                hidden=False, multiline=False, password=False, comb=False, editable=False, multiSelect=False, noToggleOff=False, maxLen=0, fontSize=w.text_fontsize or 12, textColor=[0, 0, 0],
                align=0, borderColor=None, fillColor=None, borderWidth=0, format=none, validate=none, calculate=none, shown=value, caption='', action=None, tooltip='', script=False)

def command(name, a):
    d = docs.get(a.get('doc'))
    match name:
        case 'open_document':
            i = len(docs) + 1; docs[i] = d = Doc(files[int(a['file'])])
            return dict(status='opened', doc=i, path=d.name, pageCount=len(d.pdf), title=d.pdf.metadata.get('title') or None, firstPage=d.sizes()[0])
        case 'page_text':
            return [dict(b=list(l['bbox']), s=l['spans'][0]['size'], t=''.join(s['text'] for s in l['spans']))
                    for b in d.pdf[a['page']].get_text('dict')['blocks'] for l in b.get('lines', [])]
        case 'outline':
            root = []; at = [root]
            for level, title, page, *_ in d.pdf.get_toc():
                item = dict(title=title, page=page - 1, uri=None, children=[]); at[level - 1].append(item); at[level:] = [item['children']]
            return root
        case 'labels_list': return dict(labels=[p.get_label() for p in d.pdf] if d.pdf.get_page_labels() else [], sections=[])
        case 'redact_list_marks': return marks(d)
        case 'stand_in_mark':  # redact_find_and_mark
            for p in d.pdf:
                for q in p.search_for(a['text'], quads=True):
                    x = p.add_redact_annot(q, fill=(0, 0, 0)); x.set_colors(stroke=INK); x.set_info(content=a['text']); x.update()
            d.step('Mark for redaction'); return d.state()
        case 'stand_in_apply':  # redact_apply
            for p in d.pdf: p.apply_redactions()
            d.step('Redact'); assert not any(p.search_for(a['text']) for p in d.pdf); return d.state(True)
        case 'forms_list': return dict(fields=[], calcOrder=[], xfa=False) if d is None else dict(fields=[field(p, w) for p in d.pdf for w in p.widgets()], calcOrder=[], xfa=False)
        case 'stand_in_fill':  # fill_form_fields
            for p in d.pdf:
                for w in p.widgets():
                    if w.field_name in a['values']: w.field_value = a['values'][w.field_name]; w.update()
            d.step('Fill fields'); return d.state()
        case 'edit_state': return d.state()
        case 'annot_list': return dict(items=[], incomplete=False)
        case 'sign_list': return dict(certify=None, refused=None, signatures=[], error=None)
        case 'fillsign_list' | 'stat_files': return []
        case 'media_list': return dict(token='', items=[])
        case 'links_list': return dict(rev=d.rev, links=[], locked=None, signed=False)
        case 'recents_load': return dict(json=None, isolated=True)
        case 'forms_scripts': return dict(hasScripts=False, enabled=False, usable=False, canEnable=False, log=[])
        case 'portfolio_info' | 'close_document' | 'history_checkpoint' | 'recents_save' | 'ai_claude_path': return None
        case 'image_blocks': return dict(rev=d.rev, images=[])
    print('null:', name, file=sys.stderr)

class Handler(BaseHTTPRequestHandler):
    protocol_version = 'HTTP/1.1'
    def log_message(self, *a): pass
    def answer(self, body, kind='application/json', code=200, **more):
        self.send_response(code); self.send_header('content-type', kind); self.send_header('content-length', str(len(body)))
        for k, v in more.items(): self.send_header(k.replace('_', '-'), str(v))
        self.end_headers(); self.wfile.write(body)
    def do_POST(self):
        a = json.loads(self.rfile.read(int(self.headers['content-length'])) or '{}')
        try:
            with lock: out = command(self.path.split('/')[-1], a)
            self.answer(json.dumps(out).encode())
        except Exception as e: print('failed:', self.path, repr(e), file=sys.stderr); self.answer(json.dumps(str(e)).encode(), code=500)
    def do_GET(self):
        path = self.path.split('?')[0]
        if path.startswith('/t/'):  # one 512 px tile, raw RGBA
            i, page, rot, scale, tx, ty = path.split('/')[2:]; s = int(scale) / 1000
            with lock:
                box = (fitz.Rect(docs[int(i)].pdf[int(page)].rect) * fitz.Matrix(s, s).prerotate(90 * int(rot)))
                m = fitz.Matrix(s, s).prerotate(90 * int(rot)); whole = box.irect; m = m * fitz.Matrix(1, 0, 0, 1, -whole.x0, -whole.y0)
                x, y = int(tx) * 512, int(ty) * 512; clip = fitz.IRect(x, y, min(x + 512, whole.width), min(y + 512, whole.height))
                pix = docs[int(i)].drawn(int(page)).get_pixmap(matrix=m, alpha=False, clip=fitz.Rect(clip) * ~m)
                assert abs(pix.width - clip.width) < 2 and abs(pix.height - clip.height) < 2, (pix, clip)
            rgba = bytearray(b'\xff' * (pix.width * pix.height * 4)); n = pix.samples
            for c in range(3): rgba[c::4] = n[c::3]
            return self.answer(bytes(rgba), 'application/octet-stream', x_tile_w=pix.width, x_tile_h=pix.height)
        f = (dist / (path.lstrip('/') or 'index.html')).resolve()
        if not f.is_relative_to(dist) or not f.is_file(): return self.answer(b'', code=404)
        self.answer(f.read_bytes(), mimetypes.guess_type(f.name)[0] or 'application/octet-stream')

ThreadingHTTPServer(('127.0.0.1', port), Handler).serve_forever()
