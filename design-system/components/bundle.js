/* @ds-bundle: {"format":4,"namespace":"FiveWins","components":[{"name":"Today"},{"name":"Ascent"},{"name":"WinDock"},{"name":"DeedSheet"},{"name":"Sigil"},{"name":"DayMark"},{"name":"Month"},{"name":"Pillars"},{"name":"Button"},{"name":"Field"}]} */
(function () {
  var R = window.React, h = R.createElement;
  var SIGILS = {"physical": "M24 2.5C36 2.5 41.5 11 41.5 22C41.5 31.5 39.5 39 35.5 46L27.4 43.5V31.5C31.5 30.5 35.4 27.5 36.8 22.2C32.6 20.6 28 22 25.8 26L24 36L22.2 26C20 22 15.4 20.6 11.2 22.2C12.6 27.5 16.5 30.5 20.6 31.5V43.5L12.5 46C8.5 39 6.5 31.5 6.5 22C6.5 11 12 2.5 24 2.5ZM22.9 6V17H25.1V6Z", "mental": "M8 3.5C12 8 18 10 24 10C30 10 36 8 40 3.5C41.5 10 41 20 40.5 27C39.8 38 33 45.5 24 45.5C15 45.5 8.2 38 7.5 27C7 20 6.5 10 8 3.5ZM10.4 20.5C10.4 23.8 13.1 26.5 16.4 26.5C19.7 26.5 22.4 23.8 22.4 20.5C22.4 17.2 19.7 14.5 16.4 14.5C13.1 14.5 10.4 17.2 10.4 20.5ZM25.6 20.5C25.6 23.8 28.3 26.5 31.6 26.5C34.9 26.5 37.6 23.8 37.6 20.5C37.6 17.2 34.9 14.5 31.6 14.5C28.3 14.5 25.6 17.2 25.6 20.5ZM24 24.5 20.8 29 24 35.5 27.2 29ZM14.7 20.5C14.7 19 15.9 17.8 17.4 17.8C18.9 17.8 20.1 19 20.1 20.5C20.1 22 18.9 23.2 17.4 23.2C15.9 23.2 14.7 22 14.7 20.5ZM27.9 20.5C27.9 19 29.1 17.8 30.6 17.8C32.1 17.8 33.3 19 33.3 20.5C33.3 22 32.1 23.2 30.6 23.2C29.1 23.2 27.9 22 27.9 20.5Z", "spiritual": "M25.5 1.5C26.5 9.5 36 13 36 22.5C36 28.3 32 32.1 26.2 32.9C27.9 31.8 29 29.7 29 27.5C29 23.8 25 22.5 24.3 19C23 23 19 24.5 19 27.8C19 29.8 20.1 31.9 21.8 32.9C16 32.1 12 28.3 12 22.8C12 17 16 14.5 16.5 8.5C19.5 10.3 21 12.6 21.2 15.2C24.3 11.8 26 7 25.5 1.5ZM5 35.5H43C42 40 37 42.2 29.5 42.5L32 46.5H16L18.5 42.5C11 42.2 6 40 5 35.5Z", "financial": "M2.5 26H45.5V31.5C38 31.5 31.5 33.5 31.5 38C31.5 40.6 34 42 38 42V46.5H12V42C16 42 18.5 40.6 18.5 38C18.5 34 10 33.5 2.5 26ZM8.1 5.2 19.8 2.3 21 7.2 43.7 1.2 45.1 6.8 22.2 12.1 23.8 18.3 12.1 21.2Z", "heart": "M7.4 28.8 6.8 28.2C0 21 4 7 13.5 7C17.8 7 20.8 9.4 22.5 12.8C24.2 9.4 27.2 7 31.5 7C37.4 7 41.2 12.5 41.6 18.3L40.4 18.7L48 20L40.9 28L39.8 24L1.2 35.8L0.4 33.2L39 21.4L38.4 19.3ZM22.5 45 12.7 34.5 39.7 26.2C39.3 26.9 38.8 27.6 38.2 28.2Z"};
  var WINS = [
    { id: 'physical', name: 'Physical', deeds: ['Lift', 'Run', 'Boxing', '10k steps'] },
    { id: 'mental', name: 'Mental', deeds: ['Read', 'Language lesson', 'Take a class'] },
    { id: 'spiritual', name: 'Spiritual', deeds: ['Pray', 'Journal'] },
    { id: 'financial', name: 'Financial', deeds: ['Build a skill', 'Work on the business', 'Side hustle'] },
    { id: 'heart', name: 'Heart', deeds: ['Call grandma', 'Time with my girlfriend', 'Talk to a stranger', 'Give a compliment'] }
  ];
  function winOf(id) { for (var i = 0; i < 5; i++) if (WINS[i].id === id) return WINS[i]; return WINS[0]; }
  function cx() { return [].slice.call(arguments).filter(Boolean).join(' '); }
  function fill(id) { return { '--w': 'var(--win-' + id + ')' }; }

  function Sigil(p) {
    return h('svg', { className: 'fw-sigil', viewBox: '0 0 48 48', width: p.size || 44, height: p.size || 44,
      role: p.title ? 'img' : undefined, 'aria-label': p.title, 'aria-hidden': p.title ? undefined : true,
      style: p.color ? { color: p.color } : undefined },
      h('path', { d: SIGILS[p.win], fill: 'currentColor' }));
  }

  /* The stair. Each step is a riser and a tread; every step is the same stone seen from further away. */
  var W = [344, 262, 200, 153, 117], H = [86, 65, 50, 38, 29], T = [20, 15, 11, 9, 7], BASE = 520, CX = 180;
  var STEPS = [], y = BASE;
  for (var i = 0; i < 5; i++) {
    var top = y - H[i], back = top - T[i], nw = i < 4 ? W[i + 1] : 98;
    STEPS.push({ y: top, w: W[i], h: H[i], t: T[i], back: back, nw: nw });
    y = back;
  }
  var TOP = y;
  var STARS = [[.06,.3,1],[.13,.72,1.6],[.21,.2,.9],[.29,.55,1],[.36,.84,.8],[.44,.28,2.4],[.52,.66,.9],[.6,.16,1.1],[.68,.48,.8],[.75,.8,1.5],[.83,.32,1],[.9,.62,2],[.95,.18,.8]];
  function stars(s, n) {
    return STARS.map(function (a, k) {
      if ((k + n) % (n > 2 ? 3 : 2) === 1 && n > 0) return null;
      var u = (a[0] + n * .37) % 1, x = CX - s.w / 2 + 6 + u * (s.w - 12), yy = s.y + 4 + ((a[1] + n * .23) % 1) * (s.h - 8), r = a[2] * (1 - n * .12);
      if (r > 1.4) return h('path', { key: k, className: 'fw-star', d: 'M' + x + ' ' + (yy - r * 2) + 'L' + (x + r * .45) + ' ' + (yy - r * .45) + 'L' + (x + r * 2) + ' ' + yy + 'L' + (x + r * .45) + ' ' + (yy + r * .45) + 'L' + x + ' ' + (yy + r * 2) + 'L' + (x - r * .45) + ' ' + (yy + r * .45) + 'L' + (x - r * 2) + ' ' + yy + 'L' + (x - r * .45) + ' ' + (yy - r * .45) + 'Z' });
      return h('circle', { key: k, className: 'fw-star', cx: x, cy: yy, r: r * .8 });
    });
  }
  var LIGHT = [3, 9, 20, 36, 58, 98];
  var FIG = [[562, 1], [0, .84], [0, .66], [0, .51], [0, .4], [0, .5]];
  function figureAt(n) {
    if (n === 0) return 'translate(180px,' + FIG[0][0] + 'px) scale(1)';
    var s = STEPS[n - 1];
    return 'translate(180px,' + (s.y - s.t * .35) + 'px) scale(' + FIG[n][1] + ')';
  }
  function Ascent(p) {
    var order = (p.order || []).slice(0, 5), n = order.length, gid = 'fw' + R.useId().replace(/:/g, '');
    return h('svg', { className: cx('fw-ascent', n === 5 && 'is-gold', p.className), viewBox: '0 0 360 580', preserveAspectRatio: p.fit || 'xMidYMax meet',
      role: 'img', 'aria-label': n + ' of 5 wins' + (n ? ': ' + order.map(function (o) { return winOf(o).name; }).join(', ') : '') },
      h('defs', null,
        h('linearGradient', { id: gid + 's', x1: 0, y1: 0, x2: 0, y2: 1 }, h('stop', { className: 'fw-stop-a', offset: 0 }), h('stop', { className: 'fw-stop-b', offset: 1 })),
        h('linearGradient', { id: gid + 'h', x1: 0, y1: 0, x2: 1, y2: 0 }, h('stop', { className: 'fw-halo-0', offset: 0 }), h('stop', { className: 'fw-halo-1', offset: .5 }), h('stop', { className: 'fw-halo-0', offset: 1 })),
        h('linearGradient', { id: gid + 'v', gradientUnits: 'userSpaceOnUse', x1: 0, y1: TOP - 150, x2: 0, y2: TOP }, h('stop', { offset: 0, stopColor: '#fff' }), h('stop', { offset: 1, stopColor: '#fff', stopOpacity: 0 })),
        h('mask', { id: gid + 'm', maskUnits: 'userSpaceOnUse', x: CX - 150, y: -3000, width: 300, height: TOP + 3000 }, h('rect', { x: CX - 150, y: -3000, width: 300, height: TOP + 3000, fill: 'url(#' + gid + 'v)' }))),
      h('g', { className: 'fw-slab', style: { transform: 'scaleX(' + LIGHT[n] / 98 + ')' } },
        h('rect', { x: CX - 150, y: -3000, width: 300, height: TOP + 3000, fill: 'url(#' + gid + 'h)', mask: 'url(#' + gid + 'm)' }),
        h('rect', { className: 'fw-slab-core', x: CX - 49, y: -3000, width: 98, height: TOP + 3000 })),
      STEPS.map(function (s, k) {
        var lit = k < n, l = CX - s.w / 2, r = CX + s.w / 2, bl = CX - s.nw / 2, br = CX + s.nw / 2;
        return h('g', { key: k, className: cx('fw-step', lit && 'is-lit'), style: lit ? fill(order[k]) : undefined },
          h('path', { className: 'fw-tread', d: 'M' + l + ' ' + s.y + 'L' + bl + ' ' + s.back + 'H' + br + 'L' + r + ' ' + s.y + 'Z' }),
          h('rect', { className: 'fw-riser', x: l, y: s.y, width: s.w, height: s.h }),
          h('rect', { className: 'fw-rise', x: l, y: s.y, width: s.w, height: s.h }),
          h('rect', { className: 'fw-shade', x: l, y: s.y, width: s.w, height: s.h, fill: 'url(#' + gid + 's)' }),
          h('g', { className: 'fw-stars' }, stars(s, k)),
          h('path', { className: 'fw-tread-lit', d: 'M' + l + ' ' + s.y + 'L' + bl + ' ' + s.back + 'H' + br + 'L' + r + ' ' + s.y + 'Z' }),
          h('path', { className: 'fw-tread-sheen', d: 'M' + l + ' ' + s.y + 'L' + bl + ' ' + s.back + 'H' + br + 'L' + r + ' ' + s.y + 'Z' }));
      }),
      p.figure === false ? null : h('g', { className: 'fw-figure', style: { transform: figureAt(n) } },
        h('path', { d: 'M-3.6 -14L-4.4 0H-.9L-.5 -14ZM.5 -14L1.4 0H4.9L4 -14Z' }),
        h('path', { d: 'M0 -51C-5.5 -51 -8.6 -49 -9.4 -44L-13 -13.5L-8.6 -15.5L-6.4 -10.5L-2.6 -13.5L.6 -9L4.6 -13L8 -10L12.8 -14.5L9.4 -44C8.6 -49 5.5 -51 0 -51Z' }),
        h('path', { d: 'M0 -63C-3.4 -63 -5 -60.4 -4.8 -57.2C-4.7 -54.8 -3.4 -52.6 -2.6 -51.6V-49H2.6V-51.6C3.4 -52.6 4.7 -54.8 4.8 -57.2C5 -60.4 3.4 -63 0 -63Z' }),
        h('path', { className: 'fw-fold', d: 'M6.5 -49C3 -38 -3 -27 -10.6 -20.5M8.6 -42C6.5 -33 2.5 -22 -3 -14.5' })));
  }

  function WinDock(p) {
    var done = p.done || [];
    return h('div', { className: 'fw-dock', role: 'group', 'aria-label': p.label || 'Today\u2019s wins' },
      WINS.map(function (w) {
        var on = done.indexOf(w.id) >= 0;
        return h('button', { key: w.id, type: 'button', className: cx('fw-slabbtn', on && 'is-done'), style: fill(w.id), 'aria-pressed': on, 'aria-label': w.name,
          onClick: function () { p.onPress && p.onPress(w.id); } },
          h(Sigil, { win: w.id }), p.names ? h('span', { className: 'small' }, w.name) : null);
      }));
  }

  function DayMark(p) {
    var o = p.order || [], s = p.size || 32, gold = o.length >= 5, bars = [26, 21.5, 17, 12.5, 8];
    return h('svg', { className: cx('fw-mark', gold && 'is-gold', p.future && 'is-future'), width: s, height: s, viewBox: '0 0 28 28', role: p.title ? 'img' : undefined, 'aria-label': p.title, 'aria-hidden': p.title ? undefined : true },
      p.future ? h('circle', { className: 'fw-mark-dot', cx: 14, cy: 14, r: 1.6 }) :
      bars.map(function (w, k) {
        return h('rect', { key: k, x: 14 - w / 2, y: 21.6 - k * 5, width: w, height: 4.2, style: gold || k >= o.length ? undefined : { fill: 'var(--win-' + o[k] + ')' } });
      }));
  }

  function Month(p) {
    var days = p.days || [], total = p.length || 31, cells = [], gold = days.filter(function (d) { return d.length >= 5; }).length;
    for (var b = 0; b < (p.offset || 0); b++) cells.push(h('span', { key: 'b' + b }));
    for (var d = 1; d <= total; d++) (function (d) {
      var o = days[d - 1], fut = !o, label = d + ' ' + p.name + (fut ? '' : ', ' + o.length + ' of 5');
      cells.push(h('button', { key: d, type: 'button', disabled: fut, className: cx('fw-day', d === p.today && 'is-today'), 'aria-label': label, 'aria-current': d === p.today ? 'date' : undefined,
        onClick: function () { p.onDay && p.onDay(d); } }, h(DayMark, { order: o || [], future: fut })));
    })(d);
    return h('section', { className: 'fw-month' },
      h('header', null, h('h2', { className: 'title' }, p.name),
        h('p', { className: 'fw-goldcount', 'aria-label': gold + ' gold days' }, h(DayMark, { order: [1, 2, 3, 4, 5], size: 28 }), h('span', { className: 'title', 'aria-hidden': true }, gold))),
      h('div', { className: 'fw-days' }, cells));
  }

  function Pillars(p) {
    var c = p.counts || {}, days = p.days || 30;
    return h('ul', { className: 'fw-pillars', style: p.height ? { '--ph': p.height + 'px' } : undefined, 'aria-label': p.label || 'Wins in the last ' + days + ' days' },
      WINS.map(function (w) {
        var n = c[w.id] || 0;
        return h('li', { key: w.id, style: fill(w.id), 'aria-label': w.name + ', ' + n + ' of ' + days },
          h('div', { className: 'fw-shaft' }, h('div', { className: 'fw-blood', style: { height: n / days * 100 + '%' } })),
          h('span', { className: 'heading', 'aria-hidden': true }, n),
          h(Sigil, { win: w.id, size: 24 }));
      }));
  }

  function Button(p) {
    return h('button', { type: p.type || 'button', className: cx('fw-btn label', p.quiet && 'is-quiet'), disabled: p.disabled, onClick: p.onClick }, p.children);
  }
  function Field(p) {
    var id = R.useId();
    return h('div', { className: 'fw-field' }, h('label', { className: 'label', htmlFor: id }, p.label),
      h('input', { id: id, className: 'heading', type: 'text', value: p.value, defaultValue: p.defaultValue, placeholder: p.placeholder, onChange: p.onChange && function (e) { p.onChange(e.target.value); } }));
  }

  function DeedSheet(p) {
    var w = winOf(p.win), deeds = p.deeds || w.deeds, s = R.useState(''), own = s[0];
    if (typeof p.logged === 'string' && deeds.indexOf(p.logged) < 0) deeds = deeds.concat(p.logged);
    function log(d) { p.onLog && p.onLog(w.id, d); }
    return h('section', { className: 'fw-sheet', style: fill(w.id), role: 'dialog', 'aria-modal': true, 'aria-label': w.name + ' win' },
      h('header', null, h(Sigil, { win: w.id, size: 88 }), h('h2', { className: 'title' }, w.name)),
      h('ul', null, deeds.map(function (d) {
        var on = p.logged === d;
        return h('li', { key: d }, h('button', { type: 'button', className: cx('fw-deed heading', on && 'is-done'), 'aria-pressed': on, onClick: function () { log(d); } }, d));
      })),
      h('form', { onSubmit: function (e) { e.preventDefault(); if (own.trim()) log(own.trim()); } },
        h(Field, { label: 'Something else', value: own, onChange: s[1] }),
        own.trim() ? h(Button, { type: 'submit' }, 'Log win') : null),
      p.logged ? h(Button, { quiet: true, onClick: function () { p.onUndo && p.onUndo(w.id); } }, 'Undo win') : null);
  }

  function Today(p) {
    var a = R.useState(p.initial || []), order = a[0], set = a[1], b = R.useState(null), open = b[0], setOpen = b[1], c = R.useState({}), log = c[0], setLog = c[1];
    var gold = order.length === 5, root = R.useRef(null), was = R.useRef(null);
    R.useEffect(function () {
      if (open) { was.current = open; var f = root.current.querySelector('.fw-deed'); f && f.focus({ preventScroll: true }); }
      else if (was.current) { var i = WINS.indexOf(winOf(was.current)), s = root.current.querySelectorAll('.fw-slabbtn')[i]; was.current = null; s && s.focus({ preventScroll: true }); }
    }, [open]);
    function change(next) { set(next); p.onChange && p.onChange(next); }
    return h('div', { ref: root, className: 'fw-today', 'data-theme': gold ? 'gold' : 'climb' },
      h('header', null, h('time', { className: 'heading' }, p.date || 'Sat 19'),
        h('button', { type: 'button', className: 'fw-iconbtn', 'aria-label': 'History', onClick: p.onHistory }, h(DayMark, { order: p.yesterday || ['mental', 'physical', 'heart'], size: 32 }))),
      h(Ascent, { order: order }),
      h(WinDock, { done: order, onPress: setOpen }),
      h('p', { className: 'fw-live', 'aria-live': 'polite' }, gold ? 'Five wins. Gold day.' : order.length + ' of 5 wins'),
      open ? h('div', { className: 'fw-scrim', onClick: function (e) { if (e.target === e.currentTarget) setOpen(null); }, onKeyDown: function (e) { if (e.key === 'Escape') setOpen(null); } },
        h(DeedSheet, { win: open, logged: order.indexOf(open) >= 0 ? (log[open] || true) : null,
          onLog: function (id, d) { var m = Object.assign({}, log); m[id] = d; setLog(m); if (order.indexOf(id) < 0) change(order.concat(id)); setOpen(null); },
          onUndo: function (id) { change(order.filter(function (x) { return x !== id; })); setOpen(null); } })) : null);
  }

  window.FiveWins = { WINS: WINS, SIGILS: SIGILS, Today: Today, Ascent: Ascent, WinDock: WinDock, DeedSheet: DeedSheet, Sigil: Sigil, DayMark: DayMark, Month: Month, Pillars: Pillars, Button: Button, Field: Field };
})();
