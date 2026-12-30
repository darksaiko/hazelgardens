(function () {
  var $ = function (id) { return document.getElementById(id); };
  var entries = [], at = 0;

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
  }

  $('prev').onclick = function () { show(at - 1); };
  $('next').onclick = function () { show(at + 1); };

  function tab() {
    var name = location.hash === '#about' ? 'about' : 'journal';
    ['journal', 'about'].forEach(function (n) { $(n).hidden = n !== name; });
    document.querySelectorAll('[data-tab]').forEach(function (a) {
      a.toggleAttribute('aria-current', a.dataset.tab === name);
    });
  }
  window.addEventListener('hashchange', tab);
  tab();

  fetch('entries.json', { cache: 'no-store' })
    .then(function (r) { if (!r.ok) throw 0; return r.json(); })
    .then(function (data) { entries = data; show(entries.length - 1); })
    .catch(function () { $('title').textContent = 'The notebook would not open. Try reloading.'; });
})();
