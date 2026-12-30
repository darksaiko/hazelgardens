(function () {
  var $ = function (id) { return document.getElementById(id); };
  var entries = [], at = 0, month = null;

  function el(tag, text, cls) {
    var e = document.createElement(tag);
    if (text) e.textContent = text;
    if (cls) e.className = cls;
    return e;
  }

  function show(i) {
    at = i;
    var e = entries[i];
    $('num').textContent = 'Entry ' + e.number;
    $('date').textContent = new Date(e.date + 'T12:00:00').toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
    $('date').dateTime = e.date;
    $('title').textContent = e.title;

    $('photo').replaceChildren();
    if (e.photo) {
      var img = el('img'); img.src = e.photo; img.alt = e.caption || e.title;
      $('photo').append(img);
    } else {
      var pot = el('img', '', 'pot'); pot.src = 'img/pot.webp'; pot.alt = 'Sketch of an empty pot';
      $('photo').append(pot);
    }
    $('caption').textContent = e.caption || '';

    var body = $('body'); body.replaceChildren();
    e.text.forEach(function (p) { body.append(el('p', p)); });
    if (e.list) {
      var ul = el('ul', '', 'checks');
      e.list.forEach(function (item) { ul.append(el('li', item.what, item.done ? 'done' : '')); });
      body.append(ul);
    }

    var notes = $('notes'); notes.replaceChildren();
    Object.keys(e.notes || {}).forEach(function (k) { notes.append(el('dt', k), el('dd', e.notes[k])); });

    $('prev').disabled = i === 0;
    $('next').disabled = i === entries.length - 1;
    document.querySelector('.turn').hidden = entries.length < 2;

    // only under the newest page: the three before it, newest first
    var latest = $('latest'); latest.replaceChildren();
    for (var n = i - 1; n >= 0 && n >= i - 3; n--) latest.append(row(n));
    $('recent').hidden = i !== entries.length - 1 || !latest.children.length;
  }

  function row(i) {
    var li = el('li'), b = link(i);
    b.append(el('span', 'Entry ' + entries[i].number), document.createTextNode(entries[i].title));
    li.append(b);
    return li;
  }

  function open(i) { show(i); location.hash = 'journal'; window.scrollTo(0, 0); }

  function link(i, cls) {
    var b = el('button', '', cls); b.type = 'button';
    b.onclick = function () { open(i); };
    return b;
  }

  // month counts from year 0, so stepping across years needs no special case
  function monthOf(date) { return +date.slice(0, 4) * 12 + +date.slice(5, 7) - 1; }

  function calendar() {
    var year = Math.floor(month / 12), m = month % 12;
    $('month-name').textContent = new Date(year, m, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

    var byDay = {};
    entries.forEach(function (e, i) {
      if (monthOf(e.date) === month) (byDay[+e.date.slice(8)] = byDay[+e.date.slice(8)] || []).push(i);
    });

    var days = $('days'); days.replaceChildren();
    ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].forEach(function (d) { days.append(el('b', d)); });
    for (var blank = (new Date(year, m, 1).getDay() + 6) % 7; blank > 0; blank--) days.append(el('span'));
    for (var d = 1; d <= new Date(year, m + 1, 0).getDate(); d++) {
      var list = byDay[d];
      if (!list) { days.append(el('span', String(d), 'day')); continue; }
      var last = list[list.length - 1], e = entries[last];
      var cell = link(last, 'day written');
      cell.setAttribute('aria-label', 'Day ' + d + ': ' + e.title);
      var img = el('img'); img.src = e.photo || 'img/pot.webp'; img.alt = '';
      cell.append(img, el('i', String(d)));
      days.append(cell);
    }

    var index = $('index'); index.replaceChildren();
    entries.forEach(function (e, i) {
      if (monthOf(e.date) !== month) return;
      index.append(row(i));
    });
    if (!index.children.length) index.append(el('li', 'No pages this month.'));

    $('month-prev').disabled = !entries.length || month <= monthOf(entries[0].date);
    $('month-next').disabled = !entries.length || month >= monthOf(entries[entries.length - 1].date);
  }

  $('month-prev').onclick = function () { month--; calendar(); };
  $('month-next').onclick = function () { month++; calendar(); };

  $('prev').onclick = function () { show(at - 1); };
  $('next').onclick = function () { show(at + 1); };

  function tab() {
    var name = location.hash.slice(1);
    if (name !== 'about' && name !== 'calendar') name = 'journal';
    ['journal', 'calendar', 'about'].forEach(function (n) { $(n).hidden = n !== name; });
    document.querySelectorAll('[data-tab]').forEach(function (a) {
      a.toggleAttribute('aria-current', a.dataset.tab === name);
    });
  }
  window.addEventListener('hashchange', tab);
  tab();

  fetch('entries.json', { cache: 'no-store' })
    .then(function (r) { if (!r.ok) throw 0; return r.json(); })
    .then(function (data) { entries = data; show(entries.length - 1);
      month = monthOf(entries[entries.length - 1].date); calendar(); })
    .catch(function () { $('title').textContent = 'The notebook would not open. Try reloading.'; });
})();
