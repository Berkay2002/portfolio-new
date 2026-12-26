"""The mouse, which a screenshot leaves out: an arrow drawn where Playwright's mouse is."""
def hand(pg):
    pg.evaluate("""() => { const m = document.createElement('div'); m.style.cssText = 'position:fixed;left:0;top:0;z-index:2147483647;pointer-events:none;display:none';
      m.innerHTML = '<svg width="22" height="26" viewBox="0 0 22 26"><path d="M2 1.6v18.2l4.6-4 3 7 3.6-1.5-3-6.9h6.2Z" fill="#111" stroke="#fff" stroke-width="1.6" stroke-linejoin="round"/></svg>';
      document.body.append(m); addEventListener('mousemove', (e) => { m.style.display = 'block'; m.style.transform = `translate(${e.clientX - 2}px,${e.clientY - 1.6}px)` }, true) }""")

def middle(pg, target):
    b = (pg.locator(target) if isinstance(target, str) else target).first.bounding_box(); return b['x'] + b['width'] * .5, b['y'] + b['height'] * .6
