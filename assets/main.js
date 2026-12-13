/* See Level Advisory: site behaviour */
(function () {
  document.documentElement.classList.remove('no-js');
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Mobile menu
  var btn = document.querySelector('.menu-btn'), nav = document.querySelector('.nav');
  if (btn && nav) {
    btn.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  // Reveal on scroll
  var rv = [].slice.call(document.querySelectorAll('.rv'));
  if ('IntersectionObserver' in window && !still) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.12 });
    rv.forEach(function (el) { io.observe(el); });
  } else {
    rv.forEach(function (el) { el.classList.add('in'); });
  }

  // Counting stats (home page)
  var stats = document.querySelector('.stats[data-count]');
  if (stats) {
    var nums = [].slice.call(stats.querySelectorAll('b[data-to]'));
    var run = function () {
      stats.classList.add('go');
      nums.forEach(function (b) {
        var to = +b.getAttribute('data-to'), suf = b.getAttribute('data-suffix') || '';
        if (still) { b.textContent = to + suf; return; }
        var t0 = null;
        var step = function (t) {
          if (!t0) t0 = t;
          var p = Math.min(1, (t - t0) / 1400), v = Math.round(to * (1 - Math.pow(1 - p, 3)));
          b.textContent = v + suf;
          if (p < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
      });
    };
    if ('IntersectionObserver' in window) {
      var so = new IntersectionObserver(function (es) {
        if (es[0].isIntersecting) { run(); so.disconnect(); }
      }, { threshold: 0.4 });
      so.observe(stats);
    } else { run(); }
  }

  // Iceberg explorer (home page)
  var ice = document.querySelector('.ib');
  if (ice) {
    var L = [
      { no: '01', d: 'Above the waterline', x: 50, y: 19, t: 'Revenue and growth', w: 'The figures everyone watches: sales, premiums, margins and growth.', h: 'We make sure they rest on sound operations and finances.' },
      { no: '02', d: 'Above the waterline', x: 55, y: 26, t: 'Day-to-day operations', w: 'Sales, servicing, back office and the people who keep the business running.', h: 'We streamline operations end to end, from operating model design to daily execution.' },
      { no: '03', d: 'Below the waterline', x: 40, y: 36, t: 'People', w: 'Skills gaps, key-person dependency and teams stretched by constant change.', h: 'Experience leading teams of up to 80, from organisational design and recruitment to performance and Agile ways of working.' },
      { no: '04', d: 'Below the waterline', x: 56, y: 44, t: 'Cash-flow pressure', w: 'Timing, concentration and cost pressures that quietly strain working capital.', h: 'Financial analysis that protects margins and sharpens decision-making.' },
      { no: '05', d: 'Deep below the waterline', x: 37, y: 52, t: 'Growth and integration', w: 'New markets, joint ventures or acquisitions that stretch systems, processes and teams.', h: 'Experience setting up operations from scratch and integrating acquired businesses across Asia, on demanding timelines.' },
      { no: '06', d: 'Deep below the waterline', x: 56, y: 60, t: 'Partner alignment', w: 'Partners, suppliers and vendors pulling in different directions.', h: 'Experience aligning joint-venture partners and vendor teams around shared goals.' },
      { no: '07', d: 'Deep below the waterline', x: 40, y: 68, t: 'Organisation', w: 'Unclear ownership, siloed teams and decisions that take too long to make.', h: 'We clarify structure, roles and governance so decisions move and change sticks.' },
      { no: '08', d: 'Deep below the waterline', x: 54, y: 76, t: 'Return on investment', w: 'Projects and systems that cost more than they deliver.', h: 'We build investment cases tied to measurable business outcomes.' },
      { no: '09', d: 'Deep below the waterline', x: 42, y: 85, t: 'Liability exposure', w: 'Obligations in client, supplier and employment contracts that shift risk onto you.', h: 'We map where liability sits and whether it is transferred, retained or insured.' }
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
        pn.querySelector('.k').textContent = l.no + ' · ' + l.d;
        pn.querySelector('h3').textContent = l.t;
        pn.querySelector('.w').textContent = l.w;
        pn.querySelector('.h').textContent = l.h;
        pn.classList.remove('fade');
      };
      if (first) { fill(); } else { pn.classList.add('fade'); setTimeout(fill, 180); }
    };
    pick(2);
  }

  // Footer year
  var y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();
})();
