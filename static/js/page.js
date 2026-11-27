// PREP project page. Everything shown is a recording of the paper's week build (static/data/*.js);
// nothing runs live.
(function () {
  'use strict';
  var D = window.PREP;

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
  }
  function $(id) { return document.getElementById(id); }
  function picks(host, labels, onPick) {
    var buttons = labels.map(function (label, i) {
      var b = el('button', 'pick', label);
      b.type = 'button';
      b.addEventListener('click', function () { choose(i); });
      host.appendChild(b);
      return b;
    });
    function choose(i) {
      buttons.forEach(function (b, j) { b.setAttribute('aria-pressed', String(i === j)); });
      onPick(i);
    }
    choose(0);
  }

  // ------------------------------------------------------------------ one window of the loop
  (function () {
    var root = $('loop'), W = D.windows, w, step;
    var STEPS = ['The Challenger asks about the next clip', 'The Predictor answers from the memory', 'The clip is checked', 'The memory is updated'];
    var tabs = el('div', 'bar'), list = el('ol', 'loop-steps'), stage = el('div', 'loop-stage');
    var clip = el('div', 'loop-clip'), img = el('img'), veil = el('p'), side = el('div');
    var ctl = el('div', 'bar'), back = el('button', 'btn', 'Back'), next = el('button', 'btn main', 'Next step'), reset = el('button', 'btn reset', '↺ Reset'), count = el('span', 'count');
    back.type = next.type = reset.type = 'button';
    img.alt = 'A frame of the 30-second clip';
    STEPS.forEach(function (s) { list.appendChild(el('li', '', s)); });
    clip.append(img, veil);
    stage.append(clip, side);
    ctl.append(back, next, reset, count);
    root.append(tabs, stage, ctl);
    stage.before(list);

    function draw() {
      var hidden = step < 2;
      clip.classList.toggle('hidden', hidden);
      veil.textContent = hidden ? 'The next 30 seconds. The Predictor cannot see them.' : 'The clip arrives.';
      Array.prototype.forEach.call(list.children, function (li, i) { li.classList.toggle('on', i === step); });
      side.textContent = '';
      w.rows.forEach(function (r) {
        var q = el('div', 'loop-q');
        q.appendChild(el('p', '', r.q));
        if (step >= 1) {
          var g = el('p', 'guess', /^unknown/i.test(r.guess) ? 'Not in the memory.' : r.guess);
          g.prepend(el('span', 'who', 'Predictor: '));
          q.appendChild(g);
        }
        if (step >= 2) {
          var t = el('p', 'truth', r.truth);
          t.prepend(el('span', 'who', 'In the clip: '));
          t.appendChild(el('span', 'tag ' + r.verdict, r.verdict === 'partial' ? 'partly right' : r.verdict));
          q.appendChild(t);
        }
        side.appendChild(q);
      });
      if (step >= 3) {
        var right = w.rows.filter(function (r) { return r.verdict === 'correct'; }).length;
        var end = el('div', 'loop-end');
        end.appendChild(el('p', 'who', (right ? right + ' of ' + w.rows.length + ' was already known, so it is not written again. ' : 'Every guess was wrong. ') +
          'What the memory missed is written down:'));
        end.appendChild(el('p', '', w.wrote));
        side.appendChild(end);
      }
      back.disabled = step === 0;
      next.disabled = step === 3;
      count.textContent = 'Step ' + (step + 1) + ' of 4';
    }
    back.addEventListener('click', function () { step--; draw(); });
    next.addEventListener('click', function () { step++; draw(); });
    reset.addEventListener('click', function () { step = 0; draw(); });
    picks(tabs, W.map(function (x) { return x.when.replace(/:\d\d$/, ''); }), function (i) {
      w = W[i]; step = 0; img.src = w.img; draw();
    });
  })();

  // ------------------------------------------------------------------ how it works: the animated diagram
  (function () {
    var root = $('how'), cap = $('how-cap'), dots = $('how-dots'), play = $('how-play'), step = 0, timer = null;
    var CAPS = ['1. A new clip arrives', '2. The Challenger asks about it', '3. The Predictor answers from the memory alone',
      '4. The clip is read once and the answers are checked', '5. The Updater writes only what was missed',
      '6. The Reorganizer finds what repeats', '7. Any question is answered from the notes'];
    CAPS.forEach(function () { dots.appendChild(el('i')); });
    function show(v) {
      step = (v + CAPS.length) % CAPS.length;
      root.querySelectorAll('[data-a]').forEach(function (e) {
        e.classList.toggle('show', step >= Number(e.dataset.a) && step <= Number(e.dataset.b || 99));
      });
      root.querySelectorAll('[data-hi]').forEach(function (e) {
        e.classList.toggle('hi', e.dataset.hi.split(',').indexOf(String(step)) >= 0);
      });
      root.querySelectorAll('[data-cls]').forEach(function (e) {
        var on = e.dataset.cls.split(',').filter(function (pair) { return Number(pair.split(':')[0]) === step; })[0];
        e.setAttribute('class', 'h-clip' + (on ? ' ' + on.split(':')[1] : ''));
      });
      cap.textContent = CAPS[step];
      Array.prototype.forEach.call(dots.children, function (d, i) { d.classList.toggle('on', i === step); });
    }
    function run(on) {
      clearInterval(timer);
      timer = on ? setInterval(function () { show(step + 1); }, 3800) : null;
      play.textContent = on ? 'Pause' : 'Play';
    }
    $('how-back').addEventListener('click', function () { run(false); show(step - 1); });
    $('how-next').addEventListener('click', function () { run(false); show(step + 1); });
    play.addEventListener('click', function () { run(!timer); });
    $('how-reset').addEventListener('click', function () { run(false); show(0); });
    show(0);
    var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    run(false);
    if (!still && 'IntersectionObserver' in window) {   // plays while it is on screen
      new IntersectionObserver(function (es) { run(es[0].isIntersecting); }, { threshold: 0.4 }).observe(root);
    }
  })();

  // ------------------------------------------------------------------ the memory growing
  (function () {
    var G = D.growth, n = G.x.length, K = G.label.length;
    var wrap = $('grow-canvas'), cv = wrap.querySelector('canvas'), ctx = cv.getContext('2d'), tip = el('div', 'grow-tip');
    var slider = $('grow-slider'), play = $('grow-play');
    var par = new Int32Array(n), depth = new Int8Array(n), px = new Float32Array(n), py = new Float32Array(n);
    var general = new Uint8Array(n), k = 0, pos = 0, size = 0, timer = null;
    var z = 1, ox = 0, oy = 0;   // the view: screen = layout * z + (ox, oy)
    G.general.forEach(function (i) { general[i] = 1; });
    tip.hidden = true;
    wrap.appendChild(tip);
    var TICKS = 400, tick = [], t = 0;   // states are dense in the first hours: the slider moves evenly in video time
    for (var s = 0; s <= TICKS; s++) {
      while (t < K - 1 && G.hours[t] < G.hours[K - 1] * s / TICKS) t++;
      tick.push(t);
    }
    slider.max = TICKS;

    function state() {
      var i, m;
      for (i = 0; i < n; i++) par[i] = G.born[i] <= k && k < G.gone[i] ? G.par0[i] : -2;
      for (m = 0; m < G.moves.length && G.moves[m][0] <= k; m++) if (par[G.moves[m][1]] > -2) par[G.moves[m][1]] = G.moves[m][2];
      depth.fill(-1);
      depth[0] = 0;
      for (i = 1; i < n; i++) {
        if (par[i] < 0) continue;
        var chain = [], j = i;
        while (depth[j] < 0) { chain.push(j); j = par[j]; }
        for (m = chain.length - 1; m >= 0; m--) depth[chain[m]] = depth[par[chain[m]]] + 1;
      }
    }
    function place() {
      var c = size / 2, ring = size * 0.07;
      for (var i = 0; i < n; i++) {
        var a = G.x[i] * 2 * Math.PI - Math.PI / 2, r = depth[i] * ring;
        px[i] = c + r * Math.cos(a);
        py[i] = c + r * Math.sin(a);
      }
    }
    function draw() {
      var i, dpr = window.devicePixelRatio || 1, fresh = pos ? tick[pos - 1] + 1 : 0;   // written since the previous slider step
      var thin = Math.pow(z, -0.65);   // dots and lines grow more slowly than the view
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, size, size);
      ctx.setTransform(dpr * z, 0, 0, dpr * z, dpr * ox, dpr * oy);
      ctx.lineWidth = 0.5 * thin;
      ctx.strokeStyle = 'rgba(142,155,255,0.22)';
      ctx.beginPath();
      for (i = 1; i < n; i++) if (par[i] >= 0) { ctx.moveTo(px[i], py[i]); ctx.lineTo(px[par[i]], py[par[i]]); }
      ctx.stroke();
      [[0, '#8e9bff', 1.1 * thin], [1, '#ffa63d', 2.2 * thin]].forEach(function (pass) {
        ctx.fillStyle = pass[1];
        ctx.beginPath();
        for (i = 1; i < n; i++) if (par[i] >= 0 && general[i] === pass[0] && G.born[i] < fresh) { ctx.moveTo(px[i] + pass[2], py[i]); ctx.arc(px[i], py[i], pass[2], 0, 6.3); }
        ctx.fill();
      });
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      for (i = 1; i < n; i++) if (par[i] >= 0 && G.born[i] >= fresh) { ctx.moveTo(px[i] + 2 * thin, py[i]); ctx.arc(px[i], py[i], 2 * thin, 0, 6.3); }
      ctx.fill();
      ctx.beginPath();
      ctx.arc(size / 2, size / 2, 4 * thin, 0, 6.3);
      ctx.fill();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);   // text is drawn in screen pixels
      ctx.fillStyle = 'rgba(255,255,255,0.78)';
      ctx.font = '500 ' + Math.max(11, size * 0.022) + 'px Instrument, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      G.days.forEach(function (d) {
        if (par[d[0]] < 0) return;
        var a = G.x[d[0]] * 2 * Math.PI - Math.PI / 2, r = size * 0.465;
        ctx.fillText('Day ' + d[1].slice(3), (size / 2 + r * Math.cos(a)) * z + ox, (size / 2 + r * Math.sin(a)) * z + oy);
      });
      if (z >= 3) {   // zoomed in: the notes on screen get their titles, general notes first
        var used = {}, left = 30;
        ctx.font = '500 11px Instrument, sans-serif';
        ctx.textAlign = 'left';
        [1, 0].forEach(function (g) {
          for (i = 1; i < n && left; i++) {
            if (par[i] < 0 || general[i] !== g || !G.titles[i]) continue;
            var x = px[i] * z + ox, y = py[i] * z + oy, cx = Math.round(x / 170), cy = Math.round(y / 14);
            if (x < 0 || y < 8 || x > size - 150 || y > size - 8 || used[cx + ':' + cy]) continue;
            [-1, 0, 1].forEach(function (a) { [-1, 0, 1].forEach(function (b) { used[cx + a + ':' + (cy + b)] = 1; }); });
            left--;
            ctx.fillStyle = g ? '#ffc680' : 'rgba(255,255,255,0.85)';
            ctx.fillText(G.titles[i].length > 30 ? G.titles[i].slice(0, 29) + '…' : G.titles[i], x + 6, y);
          }
        });
      }
      $('grow-when').textContent = G.label[k];
      $('grow-hours').textContent = G.hours[k].toFixed(1);
      $('grow-notes').textContent = G.notes[k].toLocaleString('en-US');
    }
    function show(v) { pos = v; k = tick[v]; slider.value = v; state(); place(); draw(); }
    function fit() {
      var dpr = window.devicePixelRatio || 1;
      size = wrap.clientWidth;
      cv.width = cv.height = Math.round(size * dpr);
      z = 1; ox = oy = 0;
      show(pos);
    }
    function view(nz, cx, cy, dx, dy) {   // zoom to nz around the screen point (cx, cy), then move by (dx, dy)
      nz = Math.min(32, Math.max(1, nz));
      ox = Math.min(0, Math.max(size - size * nz, cx - (cx - ox) * nz / z + dx));
      oy = Math.min(0, Math.max(size - size * nz, cy - (cy - oy) * nz / z + dy));
      z = nz;
      cv.style.touchAction = z > 1 ? 'none' : 'pan-y';
      cv.style.cursor = z > 1 ? 'grab' : 'crosshair';
      tip.hidden = true;
      draw();
    }
    function at(e) { var b = cv.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; }
    $('grow-in').addEventListener('click', function () { view(z * 2, size / 2, size / 2, 0, 0); });
    $('grow-out').addEventListener('click', function () { view(z / 2, size / 2, size / 2, 0, 0); });
    $('grow-reset').addEventListener('click', function () { view(1, 0, 0, 0, 0); });
    cv.addEventListener('dblclick', function (e) { var p = at(e); view(z * 2, p[0], p[1], 0, 0); });
    cv.addEventListener('wheel', function (e) {
      if (!e.ctrlKey && !e.metaKey) return;   // a plain scroll keeps scrolling the page
      e.preventDefault();
      var p = at(e);
      view(z * Math.exp(-e.deltaY * 0.01), p[0], p[1], 0, 0);
    }, { passive: false });
    var touch = {};   // pointers on the canvas: one drags, two pinch
    cv.addEventListener('pointerdown', function (e) { touch[e.pointerId] = at(e); cv.setPointerCapture(e.pointerId); });
    cv.addEventListener('pointermove', function (e) {
      if (!touch[e.pointerId]) return;
      var ids = Object.keys(touch), was = touch[e.pointerId], now = at(e);
      touch[e.pointerId] = now;
      if (ids.length === 1) return view(z, 0, 0, now[0] - was[0], now[1] - was[1]);
      var o = touch[ids[0] === String(e.pointerId) ? ids[1] : ids[0]];
      view(z * Math.hypot(now[0] - o[0], now[1] - o[1]) / Math.hypot(was[0] - o[0], was[1] - o[1]), (now[0] + o[0]) / 2, (now[1] + o[1]) / 2, 0, 0);
    });
    ['pointerup', 'pointercancel'].forEach(function (t) { cv.addEventListener(t, function (e) { delete touch[e.pointerId]; }); });
    function stop() { clearInterval(timer); timer = null; play.textContent = 'Play the week'; }
    slider.addEventListener('input', function () { stop(); show(Number(slider.value)); });
    play.addEventListener('click', function () {
      if (timer) return stop();
      if (pos >= TICKS) show(0);
      play.textContent = 'Pause';
      timer = setInterval(function () { if (pos >= TICKS) return stop(); show(pos + 1); }, 60);
    });
    cv.addEventListener('mousemove', function (e) {
      if (Object.keys(touch).length) return;
      var x = at(e)[0], y = at(e)[1], lx = (x - ox) / z, ly = (y - oy) / z, best = -1, bd = 100 / (z * z);
      for (var i = 0; i < n; i++) {
        if (par[i] < -1) continue;
        var d = (px[i] - lx) * (px[i] - lx) + (py[i] - ly) * (py[i] - ly);
        if (d < bd) { bd = d; best = i; }
      }
      tip.hidden = best < 0 || !G.titles[best];
      if (tip.hidden) return;
      tip.textContent = best ? G.titles[best] : 'The root: the whole week';
      tip.appendChild(el('i', '', (general[best] ? 'General note' : 'Note') + ', written ' + G.written[best]));
      tip.style.left = Math.min(x, size - 180) + 'px';
      tip.style.top = y + 'px';
    });
    cv.addEventListener('mouseleave', function () { tip.hidden = true; });
    window.addEventListener('resize', fit);
    pos = Math.round(TICKS * 0.6);
    fit();
  })();

  // ------------------------------------------------------------------ asking the memory
  (function () {
    var root = $('ask'), A = D.ask, a, shown;
    var tabs = el('div', 'bar'), body = el('div'), ctl = el('div', 'bar'), next = el('button', 'btn main'), reset = el('button', 'btn reset', '↺ Reset'), count = el('span', 'count');
    next.type = reset.type = 'button';
    ctl.append(next, reset, count);
    root.append(tabs, body, ctl);

    function stepBox(s, later) {
      var box = el('div', 'ask-step');
      if (s.tool === 'timeline') {
        box.appendChild(el('p', 'who', 'The Answerer lists what the memory holds between ' + s.from + ' and ' + s.to.replace(/^Day \d, /, '') + ':'));
        var ol = el('ul', 'ask-list');
        s.list.forEach(function (it) {
          var li = el('li', later.indexOf(it[0]) >= 0 ? 'next' : '', it[1]);
          ol.appendChild(li);
        });
        box.appendChild(ol);
        return box;
      }
      box.appendChild(el('p', 'who', 'The Answerer opens a note written on ' + s.when + ':'));
      var trail = el('ol', 'trail');
      s.path.forEach(function (p, d) {
        var li = el('li', '', d ? p[1].replace(/^DAY(\d)$/, 'Day $1') : 'The whole week');
        li.style.setProperty('--d', d);
        trail.appendChild(li);
      });
      box.append(trail, el('blockquote', '', s.text));
      return box;
    }
    function draw() {
      body.textContent = '';
      body.appendChild(el('p', 'ask-q', a.q));
      body.appendChild(el('p', 'ask-when', 'Asked on ' + a.now + '.'));
      var opts = el('ul', 'ask-opts'), done = shown > a.steps.length;
      a.options.forEach(function (o) { opts.appendChild(el('li', done && o[0] === a.answer ? 'right' : '', o.slice(3))); });
      body.appendChild(opts);
      a.steps.slice(0, shown).forEach(function (s, i) {
        var later = a.steps.slice(i + 1).map(function (x) { return x.id; });
        body.appendChild(stepBox(s, later));
      });
      if (done) body.appendChild(el('p', 'note', 'The Answerer chose the highlighted option, which is the benchmark’s correct answer. It read ' +
        a.steps.filter(function (s) { return s.tool === 'read'; }).length + ' of the notes the memory held at that moment. Besides the notes, it only saw the last minute of video before the question.'));
      next.disabled = done;
      next.textContent = shown >= a.steps.length ? 'Show the answer' : shown ? 'Next step' : 'Read the memory';
      count.textContent = done ? '' : 'Step ' + shown + ' of ' + (a.steps.length + 1);
    }
    next.addEventListener('click', function () { shown++; draw(); });
    reset.addEventListener('click', function () { shown = 0; draw(); });
    picks(tabs, A.map(function (x) { return x.q; }), function (i) { a = A[i]; shown = 0; draw(); });
  })();

  // ------------------------------------------------------------------ tables and facts
  (function () {
    var T = D.tables, rows = T.main.filter(function (r) { return r.cells; }), ours = rows.pop();
    var COLS = [[1, 'EgoLifeQA'], [2, 'MM-Lifelong'], [3, 'MultiHop-EgoQA'], [6, 'UCS-Bench'], [7, 'Beyond3D']];
    var chart = $('chart-main'), plain = function (t) { return t.replace(/<.*/, ''); };
    function num(c) { return parseFloat(c.t); }   // "–" gives NaN, "50.5*/42.1" the paper's number
    chart.appendChild(el('span'));
    chart.appendChild(el('b', 'c-group', 'Episodic')).style.gridColumn = 'span 3';
    chart.appendChild(el('b', 'c-group', 'Spatial')).style.gridColumn = 'span 2';
    chart.appendChild(el('span'));
    COLS.forEach(function (c) { chart.appendChild(el('b', 'c-head', c[1])); });
    var base = rows.shift();   // the same model without memory: the zero of every column
    var span = COLS.map(function (c) {   // per column: the largest loss and the largest gain against the base
      var d = [ours].concat(rows).map(function (r) { return num(r.cells[c[0]]) - num(base.cells[c[0]]); }).filter(isFinite);
      return [Math.max(0, -Math.min.apply(null, d)), Math.max.apply(null, d)];
    });
    [ours].concat(rows).forEach(function (r, ri) {
      var name = ri ? plain(r.cells[0].t) : 'PREP', rep = /\*/.test(r.cells[0].t);
      chart.appendChild(el('span', 'c-name' + (ri ? '' : ' ours'), name));
      COLS.forEach(function (c, ci) {
        var d = num(r.cells[c[0]]) - num(base.cells[c[0]]), cellEl = el('span', 'c-cell'), all = span[ci][0] + span[ci][1];
        cellEl.style.setProperty('--zero', span[ci][0] / all * 100 + '%');
        if (isNaN(d)) cellEl.appendChild(el('i', 'c-none', 'n/a'));
        else {
          var bar = el('i', 'c-bar' + (ri ? '' : ' ours') + (rep || /\*/.test(r.cells[c[0]].t) ? ' rep' : ''));
          bar.style.width = Math.abs(d) / all * 100 + '%';
          bar.style.left = (span[ci][0] + Math.min(d, 0)) / all * 100 + '%';
          bar.title = name + ', ' + c[1] + ': ' + plain(r.cells[c[0]].t) + ' (' + (d < 0 ? '−' : '+') + Math.abs(d).toFixed(1) + ' against no memory)';
          cellEl.appendChild(bar);
        }
        chart.appendChild(cellEl);
      });
    });
    var costs = $('chart-eff'), names = Object.keys(T.eff).reverse();   // PREP first
    [['mb', 'Storage per hour of video', ' MB'], ['gpus', 'Compute per answer', ' GPU-seconds'], ['ktok', 'Text generated per answer', 'k tokens']].forEach(function (m) {
      var box = el('div', 'cost'), top = Math.max.apply(null, names.map(function (k) { return T.eff[k][m[0]]; }));
      box.appendChild(el('b', 'c-head', m[1]));
      names.forEach(function (k) {
        var bar = el('i', 'c-bar' + (k === 'PREP' ? ' ours' : ''));
        bar.style.width = T.eff[k][m[0]] / top * 100 + '%';
        bar.title = k + ': ' + T.eff[k][m[0]] + m[2];
        box.appendChild(el('span', 'c-name' + (k === 'PREP' ? ' ours' : ''), k));
        box.appendChild(el('span', 'c-cell')).appendChild(bar);
      });
      costs.appendChild(box);
    });
    var W = T.why;
    $('why-kept').textContent = W.kept[0] + '%';
    $('why-kept-0').textContent = W.kept[1] + '%';
    $('why-found').textContent = W.found[0] + '%';
    $('why-found-0').textContent = W.found[1] + '%';
    $('why-tokens').textContent = '+' + W.tokens[0] + '%';
    $('fact-mb').textContent = T.facts.mb + ' MB';
    $('fact-speed').textContent = Math.round(1 / parseFloat(T.facts.gpuh)) + '×';
  })();

  var copy = $('copy-bib');
  copy.addEventListener('click', function () {
    navigator.clipboard.writeText($('bib').textContent).then(function () {
      copy.textContent = 'Copied';
      setTimeout(function () { copy.textContent = 'Copy'; }, 1500);
    });
  });
})();
