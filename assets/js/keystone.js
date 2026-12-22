/* Interactive Keystone overview. Progressive enhancement: without JS every layer is listed in full. */
(function () {
  'use strict';

  var root = document.querySelector('[data-keystone]');
  if (!root) { return; }
  document.documentElement.classList.add('js');

  var nodes = Array.prototype.slice.call(root.querySelectorAll('.kn'));
  var tabs = Array.prototype.slice.call(root.querySelectorAll('.layer-tab'));
  var details = Array.prototype.slice.call(root.querySelectorAll('.layer-detail'));
  var cards = Array.prototype.slice.call(document.querySelectorAll('[data-card]'));
  var order = nodes.map(function (n) { return n.getAttribute('data-layer'); });
  var names = {};
  details.forEach(function (d) {
    names[d.getAttribute('data-layer')] = d.querySelector('h3').textContent;
  });

  // Label every "Keystone layers" chip from the layer names.
  document.querySelectorAll('[data-layer-link]').forEach(function (a) {
    var id = a.getAttribute('data-layer-link');
    a.textContent = names[id] || id;
  });

  // Fill each layer's related lists from the cards that declare data-layers.
  details.forEach(function (d) {
    var id = d.getAttribute('data-layer');
    fill(d.querySelector('[data-related="demo"]'), cards.filter(function (c) {
      return c.classList.contains('demo-card') && hasLayer(c, id);
    }), 'Repository');
    fill(d.querySelector('[data-related="planned"]'), cards.filter(function (c) {
      return c.classList.contains('planned-card') && hasLayer(c, id);
    }), 'Planned');
  });

  function hasLayer(card, id) {
    return (card.getAttribute('data-layers') || '').split(/\s+/).indexOf(id) !== -1;
  }

  function fill(list, matches, tag) {
    if (!list || !matches.length) { return; }
    list.textContent = '';
    matches.forEach(function (c) {
      var li = document.createElement('li');
      var a = document.createElement('a');
      a.href = '#' + c.id;
      var t = document.createElement('span');
      t.textContent = c.getAttribute('data-title');
      var s = document.createElement('small');
      s.textContent = tag;
      a.appendChild(t);
      a.appendChild(s);
      li.appendChild(a);
      list.appendChild(li);
    });
  }

  function select(id, opts) {
    opts = opts || {};
    if (order.indexOf(id) === -1) { id = order[0]; }
    nodes.forEach(function (n) {
      var on = n.getAttribute('data-layer') === id;
      n.classList.toggle('is-active', on);
      n.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    tabs.forEach(function (t) {
      t.setAttribute('aria-pressed', t.getAttribute('data-layer') === id ? 'true' : 'false');
    });
    details.forEach(function (d) {
      d.hidden = d.getAttribute('data-layer') !== id;
    });
    cards.forEach(function (c) { c.classList.toggle('is-related', hasLayer(c, id)); });
    if (opts.hash && window.history && history.replaceState) {
      history.replaceState(null, '', '#keystone-' + id);
    }
    if (opts.focus) {
      var h = root.querySelector('#layer-' + id + ' h3');
      if (h) { h.focus({ preventScroll: true }); }
    }
  }

  function step(from, delta) {
    var i = order.indexOf(from);
    return order[(i + delta + order.length) % order.length];
  }

  function bind(el, isNode) {
    var id = el.getAttribute('data-layer');
    el.addEventListener('click', function () { select(id, { hash: true, focus: !isNode }); });
    el.addEventListener('keydown', function (e) {
      var delta = 0;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { delta = 1; }
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { delta = -1; }
      else if (isNode && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        select(id, { hash: true, focus: true });
        return;
      } else { return; }
      e.preventDefault();
      var next = step(id, delta);
      var group = isNode ? nodes : tabs;
      var target = group[order.indexOf(next)];
      if (target) { target.focus(); }
      select(next, { hash: true });
    });
  }
  nodes.forEach(function (n) { bind(n, true); });
  tabs.forEach(function (t) { bind(t, false); });

  // Chips on cards jump to the diagram and select that layer.
  document.querySelectorAll('[data-layer-link]').forEach(function (a) {
    a.addEventListener('click', function () {
      select(a.getAttribute('data-layer-link'), { hash: true });
    });
  });

  var m = /^#keystone-([a-z]+)$/.exec(window.location.hash);
  select(m ? m[1] : order[1]);
  if (m) {
    var sec = document.getElementById('keystone');
    if (sec && sec.scrollIntoView) { sec.scrollIntoView(); }
  }
})();
