/**
 * Hold a photo, drag it, let go. The others make room while it moves.
 * On a phone it lifts after a short hold, so a normal swipe still scrolls the page. With a mouse it lifts as soon as it is dragged.
 * With a keyboard the arrow keys move the photo that has the focus.
 */
const HOLD = 260, EDGE = 110;

/** list: the element whose children can be moved. done(from, to) is called once when a child has a new place. */
export function dragOrder(list, done) {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let held = null, quiet = 0;
  const items = () => [...list.children], itemOf = (el) => items().find((li) => li.contains(el));
  const count = () => items().forEach((li, i) => { const b = li.querySelector('b'); if (b) b.textContent = i + 1; });

  function lift() {
    const { li } = held, r = li.getBoundingClientRect(), ghost = li.cloneNode(true);
    ghost.querySelectorAll('[id]').forEach((x) => x.removeAttribute('id'));
    ghost.className = 'lifted'; ghost.setAttribute('aria-hidden', 'true');
    Object.assign(ghost.style, { width: `${r.width}px`, height: `${r.height}px`, left: `${r.left}px`, top: `${r.top}px` });
    Object.assign(held, { ghost, from: items().indexOf(li), dx: held.x - r.left, dy: held.y - r.top });
    list.append(ghost); list.classList.add('moving'); li.classList.add('gap');
    getSelection()?.removeAllRanges();
    try { navigator.vibrate?.(12); } catch { /* not every phone allows it */ }
    follow(); held.frame = requestAnimationFrame(roll);
  }
  function follow() { const g = held.ghost.style; g.left = `${held.x - held.dx}px`; g.top = `${held.y - held.dy}px`; }
  /** Near the top or the bottom of the screen the page moves along, as far as there are photos. */
  function roll() {
    if (!held?.ghost) return;
    const box = list.getBoundingClientRect(), up = EDGE - held.y, down = held.y - (innerHeight - EDGE);
    const by = !held.moved ? 0 : up > 0 && box.top < EDGE ? -up : down > 0 && box.bottom > innerHeight - EDGE ? down : 0;
    if (by) { scrollBy({ top: Math.max(-16, Math.min(16, by / 5)), behavior: 'instant' }); settle(); }
    held.frame = requestAnimationFrame(roll);
  }
  /** Gives the held photo the place under the finger. Its neighbours move, never the photo itself, so the touch is not lost. */
  function settle() {
    const all = items().filter((x) => x !== held.ghost), box = list.getBoundingClientRect(), own = all[0].offsetParent === list;
    const x = held.x - box.left + (own ? 0 : list.offsetLeft), y = held.y - box.top + (own ? 0 : list.offsetTop);
    const far = (li) => { const cx = Math.max(li.offsetLeft - x, 0, x - li.offsetLeft - li.offsetWidth), cy = Math.max(li.offsetTop - y, 0, y - li.offsetTop - li.offsetHeight); return cx * cx + cy * cy; };
    const to = all.reduce((best, li, i) => (far(li) < far(all[best]) ? i : best), 0), at = all.indexOf(held.li);
    if (to === at) return;
    const was = new Map(all.map((li) => [li, [li.offsetLeft, li.offsetTop]]));
    if (to > at) held.li.before(...all.slice(at + 1, to + 1)); else held.li.after(...all.slice(to, at));
    count();
    if (!still) for (const [li, [l, t]] of was) if (li !== held.li && (li.offsetLeft !== l || li.offsetTop !== t)) li.animate([{ transform: `translate(${l - li.offsetLeft}px, ${t - li.offsetTop}px)` }, { transform: 'none' }], { duration: 170, easing: 'ease-out' });
  }
  function drop(keep) {
    const h = held; held = null;
    clearTimeout(h.timer); cancelAnimationFrame(h.frame);
    if (!h.ghost) return;
    quiet = Date.now() + 400;
    const all = items().filter((x) => x !== h.ghost), to = keep ? all.indexOf(h.li) : h.from, r = h.li.getBoundingClientRect(), g = h.ghost.getBoundingClientRect();
    const end = () => { h.ghost.remove(); h.li.classList.remove('gap'); list.classList.remove('moving'); done(h.from, to); };
    if (still || !keep) { end(); return; }
    let over = false; const once = () => { if (!over) { over = true; end(); } };
    h.ghost.animate([{ transform: 'none' }, { transform: `translate(${r.left - g.left}px, ${r.top - g.top}px)` }], { duration: 140, easing: 'ease-out' }).finished.then(once, once); setTimeout(once, 260);
  }

  list.addEventListener('pointerdown', (e) => {
    const li = itemOf(e.target);
    if (held || !li || e.button || items().length < 2) return;
    held = { li, x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, id: e.pointerId, mouse: e.pointerType === 'mouse' };
    if (!held.mouse) held.timer = setTimeout(lift, HOLD);
  });
  addEventListener('pointermove', (e) => {
    if (!held || e.pointerId !== held.id) return;
    held.x = e.clientX; held.y = e.clientY;
    const far = Math.hypot(held.x - held.sx, held.y - held.sy);
    if (held.ghost) { held.moved ||= far > 12; follow(); settle(); return; }
    if (far < (held.mouse ? 5 : 10)) return;
    if (held.mouse) lift(); else drop(false);
  });
  addEventListener('pointerup', (e) => { if (held && e.pointerId === held.id) drop(true); });
  addEventListener('pointercancel', (e) => { if (held && e.pointerId === held.id) drop(false); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && held?.ghost) drop(false); });
  /* While a photo is held, the page must not scroll and the phone must not open its own menu for the picture. */
  list.addEventListener('touchmove', (e) => { if (held?.ghost && e.cancelable) e.preventDefault(); }, { passive: false });
  list.addEventListener('contextmenu', (e) => { if (itemOf(e.target)) e.preventDefault(); });
  list.addEventListener('dragstart', (e) => e.preventDefault());
  list.addEventListener('click', (e) => { if (Date.now() < quiet) { e.preventDefault(); e.stopPropagation(); } }, true);
  list.addEventListener('keydown', (e) => {
    const by = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }[e.key], li = by && itemOf(e.target);
    if (!li) return;
    const at = items().indexOf(li), to = at + by;
    if (to < 0 || to >= items().length) return;
    e.preventDefault(); done(at, to); list.children[to]?.querySelector('button')?.focus();
  });
}
