/* chat-archive widget runtime — mirrors the ai.cuhk.edu.cn widget sandbox globals.
   Loaded inside every widget frame before the widget's own scripts run. */
(function () {
  'use strict';

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme === 'dark' ? 'dark' : 'light');
  }

  window.cssVar = function (name) {
    return getComputedStyle(document.documentElement).getPropertyValue(String(name)).trim();
  };
  // 放大状态：与平台 bridge 一致；图的代码调用 isExpanded() 就由它自己在 resize 时重排，桥接不再缩放。
  var expanded = false;
  var selfSizing = false;
  var layoutWidth = 0;
  var restoreZoom = null;
  var ZOOM_MAX = 3;
  window.isExpanded = function () { selfSizing = true; return expanded; };
  window.openLink = function (url) { window.open(String(url), '_blank', 'noopener,noreferrer'); };
  window.sendPrompt = function () {};
  // Exported widget HTML sometimes references an undeclared `sysFont` global (the platform's
  // older widgets did not define it either). Resolve it lazily to the body's computed font.
  if (!('sysFont' in window)) {
    try {
      Object.defineProperty(window, 'sysFont', {
        configurable: true,
        get: function () {
          try { return getComputedStyle(document.body || document.documentElement).fontFamily || 'sans-serif'; }
          catch (e) { return 'sans-serif'; }
        }
      });
    } catch (e) { /* ignore */ }
  }

  /* ---- Chart.js: theme colors + zoom DPR (platform shims) ---- */
  (function () {
    var Chart = window.Chart;
    if (!Chart) return;
    function read() {
      return { text: window.cssVar('--text-secondary'), line: window.cssVar('--border') };
    }
    function applyDefaults(colors) {
      Chart.defaults.color = colors.text;
      Chart.defaults.borderColor = colors.line;
      Chart.defaults.font.family = window.cssVar('--font-sans');
    }
    function swap(target, from, to) {
      if (target && target.color === from) target.color = to;
    }
    var current = read();
    applyDefaults(current);
    window.addEventListener('themechange', function () {
      var before = current;
      current = read();
      applyDefaults(current);
      var instances = Chart.instances || {};
      Object.keys(instances).forEach(function (id) {
        try {
          var chart = instances[id];
          var scales = (chart.config.options && chart.config.options.scales) || {};
          Object.keys(scales).forEach(function (key) {
            var scale = scales[key] || {};
            swap(scale.ticks, before.text, current.text);
            swap(scale.title, before.text, current.text);
            swap(scale.pointLabels, before.text, current.text);
            swap(scale.grid, before.line, current.line);
            swap(scale.border, before.line, current.line);
            swap(scale.angleLines, before.line, current.line);
          });
          chart.update('none');
        } catch (error) { /* destroyed instance */ }
      });
    });
    var ownRatio = new WeakMap();
    window.addEventListener('widget-zoom', function (event) {
      var scale = event.detail && event.detail.scale > 1 ? event.detail.scale : 1;
      var instances = Chart.instances || {};
      Object.keys(instances).forEach(function (id) {
        try {
          var chart = instances[id];
          if (!ownRatio.has(chart)) ownRatio.set(chart, chart.options.devicePixelRatio);
          chart.options.devicePixelRatio = scale > 1 ? (window.devicePixelRatio || 1) * scale : ownRatio.get(chart);
          chart.resize();
        } catch (error) { /* destroyed instance */ }
      });
    });
  })();

  /* ---- three.js: CSS-variable colors, dpr, OrbitControls guard (platform shims) ---- */
  (function () {
    var THREE = window.THREE;
    if (!THREE || !THREE.Color) return;
    var context = null;
    try { context = document.createElement('canvas').getContext('2d'); } catch (error) { context = null; }
    if (!context) return;
    var setStyle = THREE.Color.prototype.setStyle;
    THREE.Color.prototype.setStyle = function (style, colorSpace) {
      var normalized = style;
      if (typeof style === 'string') {
        context.fillStyle = '#000';
        context.fillStyle = style;
        normalized = String(context.fillStyle);
      }
      return setStyle.call(this, normalized, colorSpace);
    };
  })();
  (function () {
    var THREE = window.THREE;
    if (!THREE || !THREE.WebGLRenderer) return;
    var Base = THREE.WebGLRenderer;
    THREE.WebGLRenderer = class WebGLRenderer extends Base {
      constructor(parameters) {
        super(parameters);
        var setSize = this.setSize;
        this.setSize = function (width, height) {
          return setSize.call(this, width, height, true);
        };
      }
    };
  })();
  (function () {
    var THREE = window.THREE;
    if (!THREE) return;
    var updating = new WeakSet();
    ['OrbitControls', 'TrackballControls'].forEach(function (name) {
      var Controls = THREE[name];
      if (!Controls || typeof Controls.prototype.update !== 'function') return;
      var update = Controls.prototype.update;
      Controls.prototype.update = function () {
        if (updating.has(this)) return false;
        updating.add(this);
        try { return update.apply(this, arguments); } finally { updating.delete(this); }
      };
    });
  })();

  /* ---- host theme messages ---- */
  window.addEventListener('message', function (event) {
    var data = event.data;
    if (!data || data.type !== 'theme') return;
    applyTheme(data.theme);
    window.dispatchEvent(new CustomEvent('themechange', { detail: { theme: data.theme } }));
  });

  /* ---- expand / 放大：与 AI 平台 bridge 的缩放逻辑一致 ---- */
  function rootElement() {
    var r = document.getElementById('widget-root');
    if (!r) {
      r = document.createElement('div');
      r.id = 'widget-root';
      var body = document.body;
      if (body) {
        while (body.firstChild) r.appendChild(body.firstChild);
        body.appendChild(r);
      }
    }
    return r;
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { rootElement(); });
  } else {
    rootElement();
  }

  function zoomSupported() {
    try { return typeof CSS !== 'undefined' && CSS.supports && CSS.supports('zoom', '2'); } catch (e) { return false; }
  }
  function zoomScale(width, height, availableWidth, availableHeight) {
    if (width <= 0 || height <= 0) return 1;
    return Math.min(ZOOM_MAX, Math.max(1, Math.min(availableWidth / width, availableHeight / height)));
  }
  function setStyles(element, styles) {
    var prev = {};
    var keys = Object.keys(styles);
    keys.forEach(function (key) { prev[key] = [element.style.getPropertyValue(key), element.style.getPropertyPriority(key)]; });
    keys.forEach(function (key) { element.style.setProperty(key, styles[key]); });
    return function () {
      keys.forEach(function (key) { element.style.setProperty(key, prev[key][0], prev[key][1]); });
    };
  }
  function clearZoom() {
    if (!restoreZoom) return;
    restoreZoom();
    restoreZoom = null;
    document.documentElement.removeAttribute('data-widget-zoom');
    window.dispatchEvent(new CustomEvent('widget-zoom', { detail: { scale: 1 } }));
  }
  function updateZoom() {
    if (!expanded || selfSizing) { clearZoom(); return; }
    if (restoreZoom) restoreZoom();
    var root = rootElement();
    var doc = document;
    var useZoom = zoomSupported();
    var base = { 'box-sizing': 'border-box', width: layoutWidth + 'px', flex: 'none' };
    if (useZoom) base.zoom = '1';
    var restoreRoot = setStyles(root, base);
    var height = root.getBoundingClientRect().height;
    var availableWidth = window.innerWidth;
    var availableHeight = window.innerHeight;
    var scale = zoomScale(layoutWidth, height, availableWidth, availableHeight);
    var restoreScaled = null;
    if (useZoom) {
      root.style.setProperty('zoom', String(scale));
    } else {
      restoreScaled = setStyles(root, {
        'margin-right': (layoutWidth * (scale - 1)) + 'px',
        'margin-bottom': (height * (scale - 1)) + 'px',
        'transform': 'scale(' + scale + ')',
        'transform-origin': '0 0'
      });
    }
    var restoreBody = setStyles(doc.body, {
      display: 'flex',
      'min-height': '100vh',
      'justify-content': layoutWidth * scale <= availableWidth ? 'center' : 'flex-start',
      'align-items': height * scale <= availableHeight ? 'center' : 'flex-start'
    });
    restoreZoom = function () { restoreBody(); if (restoreScaled) restoreScaled(); restoreRoot(); };
    document.documentElement.setAttribute('data-widget-zoom', String(scale));
    window.dispatchEvent(new CustomEvent('widget-zoom', { detail: { scale: scale } }));
  }
  window.addEventListener('resize', function () {
    if (restoreZoom) updateZoom();
  });
  window.addEventListener('message', function (event) {
    var data = event.data;
    if (!data || data.type !== 'expand') return;
    expanded = data.on === true;
    var width = Number(data.layoutWidth);
    layoutWidth = width > 0 && width < 10000 ? width : 760;
    document.documentElement.setAttribute('data-widget-expanded', expanded ? 'true' : 'false');
    window.dispatchEvent(new Event('resize'));
    if (expanded) updateZoom(); else clearZoom();
  });
})();
