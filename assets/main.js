/* See Level Advisory: site behaviour (ported from the Squarespace custom code) */
(function () {
  var root = document.documentElement;
  root.classList.add('js');
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(pointer: fine)').matches;
  function se() { return document.scrollingElement || root; }
  function mx() { var h = se(); return Math.max(1, h.scrollHeight - h.clientHeight); }

  // Mobile menu
  var mm = document.querySelector('.mmenu');
  document.querySelectorAll('[data-menu]').forEach(function (b) {
    b.addEventListener('click', function () {
      var open = b.getAttribute('data-menu') === 'open';
      mm.classList.toggle('open', open);
      document.body.style.overflow = open ? 'hidden' : '';
      document.documentElement.classList.toggle('menu-open', open);
    });
  });

  // Reveal on scroll, staggered within each group
  var rv = [].slice.call(document.querySelectorAll('.rv'));
  rv.forEach(function (el) {
    var k = [].indexOf.call(el.parentNode.children, el);
    el.style.transitionDelay = Math.min(k, 4) * 0.12 + 's';
  });
  if ('IntersectionObserver' in window && !still) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    rv.forEach(function (el) { io.observe(el); });
  } else {
    rv.forEach(function (el) { el.classList.add('in'); });
  }

  // Counting stats
  document.querySelectorAll('.stats').forEach(function (stats) {
    var nums = [].slice.call(stats.querySelectorAll('b[data-to]'));
    var run = function () {
      stats.classList.add('go');
      nums.forEach(function (b) {
        var to = +b.getAttribute('data-to'), suf = b.getAttribute('data-suffix') || '';
        if (still) { b.textContent = to + suf; return; }
        var t0 = null;
        var step = function (t) {
          if (!t0) t0 = t;
          var p = Math.min(1, (t - t0) / 1400);
          b.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))) + suf;
          if (p < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      });
    };
    if ('IntersectionObserver' in window) {
      var so = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { run(); so.disconnect(); } }, { threshold: 0.4 });
      so.observe(stats);
    } else { run(); }
  });

  // Iceberg explorer
  var ice = document.querySelector('.ib');
  if (ice) {
    var L = [
      { no: '01', d: 'Above the waterline', x: 50.0, y: 19.2, t: 'Revenue and growth', w: 'The figures everyone watches: sales, premiums, margins and growth.', h: 'We make sure they rest on sound operations and finances.' },
      { no: '02', d: 'Above the waterline', x: 53.2, y: 25.3, t: 'Day-to-day operations', w: 'Sales, servicing, back office and the people who keep the business running.', h: 'We streamline operations end to end, from operating model design to daily execution.' },
      { no: '03', d: 'Below the waterline', x: 42.7, y: 40.0, t: 'People', w: 'Skills gaps, key-person dependency and teams stretched by constant change.', h: 'Experience leading teams of up to 80, from organisational design and recruitment to performance and Agile ways of working.' },
      { no: '04', d: 'Below the waterline', x: 55.5, y: 47.5, t: 'Cash-flow pressure', w: 'Timing, concentration and cost pressures that quietly strain working capital.', h: 'Financial analysis that protects margins and sharpens decision-making.' },
      { no: '05', d: 'Deep below the waterline', x: 38.2, y: 55.0, t: 'Growth and integration', w: 'New markets, joint ventures or acquisitions that stretch systems, processes and teams.', h: 'Experience setting up operations from scratch and integrating acquired businesses across Asia, on demanding timelines.' },
      { no: '06', d: 'Deep below the waterline', x: 55.5, y: 63.3, t: 'Partner alignment', w: 'Partners, suppliers and vendors pulling in different directions.', h: 'Experience aligning joint-venture partners and vendor teams around shared goals.' },
      { no: '07', d: 'Deep below the waterline', x: 39.1, y: 70.0, t: 'Organisation', w: 'Unclear ownership, siloed teams and decisions that take too long to make.', h: 'We clarify structure, roles and governance so decisions move and change sticks.' },
      { no: '08', d: 'Deep below the waterline', x: 42.7, y: 78.3, t: 'Return on investment', w: 'Projects and systems that cost more than they deliver.', h: 'We build investment cases tied to measurable business outcomes.' },
      { no: '09', d: 'Deep below the waterline', x: 45.5, y: 87.5, t: 'Liability exposure', w: 'Obligations in client, supplier and employment contracts that shift risk onto you.', h: 'We map where liability sits and whether it is transferred, retained or insured.' }
    ];
    var fig = ice.querySelector('.fig'), pn = ice.querySelector('.pn'), cur = -1;
    var bs = L.map(function (l, i) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'hs';
      b.style.left = l.x + '%'; b.style.top = l.y + '%';
      b.setAttribute('aria-label', l.t);
      b.innerHTML = '<span class="d">' + l.no + '</span><span class="t">' + l.t + '</span>';
      ['click', 'mouseenter', 'focus'].forEach(function (ev) { b.addEventListener(ev, function () { pick(i); }); });
      fig.appendChild(b);
      return b;
    });
    var pick = function (i) {
      if (i === cur) return;
      var first = cur === -1; cur = i;
      var l = L[i];
      bs.forEach(function (b, j) { b.classList.toggle('on', j === i); b.setAttribute('aria-pressed', j === i ? 'true' : 'false'); });
      var fill = function () {
        pn.querySelector('.k').textContent = l.d;
        pn.querySelector('h3').textContent = l.t;
        pn.querySelector('.w').textContent = l.w;
        pn.querySelector('.h').textContent = l.h;
        pn.classList.remove('fade');
      };
      if (first) { fill(); } else { pn.classList.add('fade'); setTimeout(fill, 180); }
    };
    pick(2);
  }

  // Scroll water gauge with section markers
  var g = document.getElementById('gauge'), w = document.getElementById('water'), mk = document.getElementById('marks');
  if (g && w && mk) {
    var drag = false, marks = [];
    var secs = [].slice.call(document.querySelectorAll('main > section'));
    var update = function () {
      var p = Math.min(1, se().scrollTop / mx());
      w.style.height = ((1 - p) * 100) + '%';
      var c = null;
      marks.forEach(function (m) { if (m.s.getBoundingClientRect().top <= window.innerHeight * 0.45) c = m; m.a.classList.remove('cur'); });
      if (c) c.a.classList.add('cur');
    };
    var to = function (e) {
      var r = g.getBoundingClientRect(), p = Math.max(0, Math.min(1, (e.clientY - r.top) / r.height));
      window.scrollTo(0, p * mx());
    };
    g.addEventListener('pointerdown', function (e) { drag = true; g.classList.add('on'); try { g.setPointerCapture(e.pointerId); } catch (x) {} to(e); e.preventDefault(); });
    g.addEventListener('pointermove', function (e) { if (drag) to(e); });
    var end = function () { drag = false; g.classList.remove('on'); };
    g.addEventListener('pointerup', end); g.addEventListener('pointercancel', end);
    var hideT;
    var show = function () { clearTimeout(hideT); mk.classList.add('show'); };
    var hide = function () { hideT = setTimeout(function () { if (!drag) mk.classList.remove('show'); }, 500); };
    [g, mk].forEach(function (el) { el.addEventListener('pointerenter', show); el.addEventListener('pointerleave', hide); });
    var place = function () {
      var m = mx();
      marks.forEach(function (o) { o.p = Math.min(1, (o.s.getBoundingClientRect().top + se().scrollTop) / m); });
      for (var i = marks.length - 2; i >= 0; i--) { if (marks[i].p > marks[i + 1].p - 0.07) marks[i].p = marks[i + 1].p - 0.07; }
      marks.forEach(function (o) { o.a.style.top = (Math.max(0, o.p) * 100) + '%'; });
      update();
    };
    marks = secs.map(function (s, i) {
      var a = document.createElement('a');
      a.innerHTML = '<span>' + (i === 0 ? 'Top' : (s.getAttribute('data-mark') || 'Section')) + '</span>';
      a.addEventListener('click', function () { window.scrollTo({ top: s.getBoundingClientRect().top + se().scrollTop, behavior: still ? 'auto' : 'smooth' }); });
      mk.appendChild(a);
      return { a: a, s: s };
    });
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', place);
    window.addEventListener('load', place);
    place(); setTimeout(place, 1500);
  }

  // Ripple on buttons (hover and press)
  var SEL = '.btn';
  var lum = function (c) { var m = c.match(/\d+(\.\d+)?/g); if (!m) return 1; return (0.299 * m[0] + 0.587 * m[1] + 0.114 * m[2]) / 255; };
  var rip = function (b, x, y) {
    if (still) return;
    var r = b.getBoundingClientRect(), d = Math.max(r.width, r.height) * 2.6, light = lum(getComputedStyle(b).backgroundColor) > 0.55;
    ['f', 'r'].forEach(function (k) {
      var s = document.createElement('span');
      s.className = 'rp ' + k;
      s.style.width = s.style.height = d + 'px';
      s.style.left = (x - r.left) + 'px'; s.style.top = (y - r.top) + 'px';
      if (k === 'f') s.style.background = light ? 'rgba(37,74,107,.16)' : 'rgba(255,255,255,.2)';
      else s.style.borderColor = light ? 'rgba(37,74,107,.45)' : 'rgba(255,255,255,.6)';
      b.appendChild(s);
      setTimeout(function () { s.remove(); }, 1200);
    });
  };
  document.addEventListener('pointerover', function (e) {
    var b = e.target.closest && e.target.closest(SEL);
    if (!b || (e.relatedTarget && b.contains(e.relatedTarget))) return;
    rip(b, e.clientX, e.clientY);
  });
  document.addEventListener('pointerdown', function (e) {
    var b = e.target.closest && e.target.closest(SEL);
    if (b) rip(b, e.clientX, e.clientY);
  });

  // Water ripples where you click (desktop)
  if (fine && !still) {
    document.addEventListener('pointerdown', function (e) {
      if (e.target.closest && e.target.closest('#gauge,#marks,input,textarea,select')) return;
      ['', 'b'].forEach(function (c) {
        var r = document.createElement('span');
        r.className = 'rip ' + c;
        r.style.left = e.clientX + 'px'; r.style.top = e.clientY + 'px';
        document.body.appendChild(r);
        setTimeout(function () { r.remove(); }, 1300);
      });
    }, { passive: true });
  }

  // Parallax on the wave graphics (hero drifts with the page, others float)
  if (!still) {
    var px = [];
    document.querySelectorAll('.hero-waves svg, .bigw svg').forEach(function (el) {
      px.push({ el: el, hero: !!el.closest('.hero-waves') });
    });
    var tick = false;
    var par = function () {
      tick = false;
      var vh = window.innerHeight;
      px.forEach(function (o) {
        var r = o.el.getBoundingClientRect();
        if (r.bottom < -200 || r.top > vh + 200) return;
        var y;
        if (window.innerWidth < 768) y = 0;
        else if (o.hero) y = Math.round(Math.max(0, window.scrollY) * 0.12 * 10) / 10;
        else {
          var d = (r.top + r.height / 2 - vh / 2) - (parseFloat(o.el.dataset.ty) || 0);
          y = Math.round(d * -0.1 * 10) / 10;
        }
        o.el.dataset.ty = y;
        o.el.style.translate = '0 ' + y + 'px';
      });
    };
    if (px.length) {
      window.addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(par); } }, { passive: true });
      window.addEventListener('resize', par);
      par();
    }
  }

  // Back to top
  document.querySelectorAll('.top-link').forEach(function (a) {
    a.addEventListener('click', function (e) { e.preventDefault(); window.scrollTo({ top: 0, behavior: still ? 'auto' : 'smooth' }); });
  });

  var y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();
})();
