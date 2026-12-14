(function () {
  "use strict";
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var WARM = ["#fff1c4", "#ffe29a", "#ffcf7a", "#fff8e0"];

  /* ---- Fade-in on scroll ---- */
  var targets = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, { threshold: 0.1, rootMargin: "0px 0px -4% 0px" });
    targets.forEach(function (t) { io.observe(t); });
  } else {
    targets.forEach(function (t) { t.classList.add("in"); });
  }

  /* ---- Photo frames: placeholder if an image file is missing ---- */
  document.querySelectorAll(".mat img").forEach(function (img) {
    function missing() { img.parentElement.classList.add("missing"); }
    if (img.complete && img.naturalWidth === 0) missing();
    img.addEventListener("error", missing);
  });

  /* ---- Copy GCash number ---- */
  var btn = document.getElementById("copyBtn"), num = document.getElementById("gnum");
  if (btn && num) {
    btn.addEventListener("click", function () {
      var text = num.textContent.trim();
      function done() { btn.textContent = "Copied \u2713"; setTimeout(function () { btn.textContent = "Copy Number"; }, 2000); }
      function fallback() {
        var r = document.createRange(); r.selectNodeContents(num);
        var sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(r);
        try { document.execCommand("copy"); done(); } catch (e) {}
      }
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(done, fallback);
      else fallback();
    });
  }

  /* ---- Warm falling snow ---- */
  var snow = document.getElementById("snow");
  if (snow && !reduce) {
    var count = window.innerWidth < 600 ? 24 : 42;
    for (var i = 0; i < count; i++) {
      var f = document.createElement("span"), size = 2 + Math.random() * 4;
      f.className = "flake";
      f.style.width = f.style.height = size + "px";
      f.style.left = Math.random() * 100 + "%";
      f.style.opacity = 0.25 + Math.random() * 0.5;
      f.style.animationDuration = 10 + Math.random() * 14 + "s";
      f.style.animationDelay = -Math.random() * 24 + "s";
      f.style.setProperty("--dx", Math.random() * 60 - 30 + "px");
      snow.appendChild(f);
    }
  }

  function bulb(parent, x, y, delay) {
    var b = document.createElement("i");
    b.className = "bulb";
    b.style.left = x + "%"; b.style.top = y + "%";
    b.style.animationDelay = -delay + "s";
    b.style.animationDuration = 2.4 + Math.random() * 2.4 + "s";
    parent.appendChild(b);
  }

  /* ---- Fairy-light strips at the top of each section ---- */
  document.querySelectorAll(".lights").forEach(function (el) {
    var n = parseInt(el.dataset.n, 10) || 12;
    for (var i = 0; i < n; i++) {
      var t = (i + 0.5) / n;
      bulb(el, t * 100, 0, i * 0.5);
      el.lastChild.style.top = 24 * Math.sqrt(1 - Math.pow(2 * t - 1, 2)) + "px";
    }
  });

  /* ---- Fairy-light swags across the cover ---- */
  var strings = document.getElementById("strings");
  if (strings) {
    var swags = [[-0.02, 0.03, 0.5, 0.62, 1.02, 0.02], [-0.02, 0.2, 0.55, 0.9, 1.02, 0.16]];
    var svg = '<svg viewBox="0 0 100 100" preserveAspectRatio="none">';
    swags.forEach(function (s) {
      svg += '<path d="M' + s[0] * 100 + " " + s[1] * 100 + " Q" + s[2] * 100 + " " + s[3] * 100 + " " + s[4] * 100 + " " + s[5] * 100 + '"/>';
    });
    strings.innerHTML = svg + "</svg>";
    swags.forEach(function (s, k) {
      for (var i = 1; i < 15; i++) {
        var t = i / 15, u = 1 - t;
        var x = u * u * s[0] + 2 * u * t * s[2] + t * t * s[4];
        var y = u * u * s[1] + 2 * u * t * s[3] + t * t * s[5];
        bulb(strings, x * 100, y * 100, i * 0.4 + k);
      }
    });
  }

  /* ---- Realistic decorated tree, drawn once on a canvas ---- */
  function rng(seed) {
    return function () {
      seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
      var t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function buildTree(wrap) {
    var r = rng(parseInt(wrap.dataset.seed, 10) || 1);
    var W = 580, H = 900, S = 1.6;
    var cv = wrap.querySelector("canvas");
    cv.width = W * S; cv.height = H * S;
    var c = cv.getContext("2d"); c.scale(S, S);
    var cx = 290, top = 24, base = 790, maxW = 280;
    function hw(y) {
      var t = (y - top) / (base - top); if (t <= 0) return 0;
      var k = t * 7, f = k - Math.floor(k);
      return maxW * Math.pow(t, 0.92) * (0.74 + 0.26 * f);
    }
    /* silhouette */
    var g = c.createLinearGradient(0, top, 0, base);
    g.addColorStop(0, "#0d2216"); g.addColorStop(1, "#07140c");
    c.fillStyle = g; c.beginPath();
    for (var y = top; y <= base; y += 4) c.lineTo(cx - hw(y), y);
    for (y = base; y >= top; y -= 4) c.lineTo(cx + hw(y), y);
    c.closePath(); c.fill();
    /* needles in three passes */
    function pass(n, h0, h1, l0, l1, len) {
      for (var i = 0; i < n; i++) {
        var t = Math.sqrt(r()), yy = top + (base - top) * t, w = hw(yy), x = cx + (r() * 2 - 1) * w;
        var a = 0.35 + (r() - 0.5) * 1.0; if (x < cx) a = Math.PI - a;
        var L = len * (0.6 + r() * 0.8);
        c.strokeStyle = "hsl(" + (h0 + r() * (h1 - h0)) + "," + (38 + r() * 20) + "%," + (l0 + r() * (l1 - l0)) + "%)";
        c.lineWidth = 1.3 + r() * 1.1;
        c.beginPath(); c.moveTo(x, yy); c.lineTo(x + Math.cos(a) * L, yy + Math.sin(a) * L); c.stroke();
      }
    }
    pass(3800, 125, 150, 6, 14, 22); pass(3000, 120, 150, 12, 24, 20); pass(1400, 95, 135, 22, 38, 16);
    /* golden bead garlands */
    for (var k = 1; k <= 5; k++) {
      var yk = top + (base - top) * (k / 6.2), wk = hw(yk) * 0.92;
      for (var u = -1; u <= 1; u += 0.045) {
        var gx = cx + u * wk, gy = yk + 34 * (1 - u * u) + 20;
        c.fillStyle = "rgba(233,200,130,.9)"; c.beginPath(); c.arc(gx, gy, 2.3, 0, 6.3); c.fill();
      }
    }
    /* ornaments */
    var cols = [["#f3dca3", "#b78a3a"], ["#e0b25a", "#8a5f1c"], ["#b2382f", "#5a0f10"], ["#d8a070", "#7b4a24"], ["#eadfc6", "#9a8a68"]];
    for (var o = 0; o < 30; o++) {
      var t2 = 0.12 + r() * 0.82, oy = top + (base - top) * t2, ox = cx + (r() * 2 - 1) * hw(oy) * 0.8, rad = 8 + t2 * 6 + r() * 3;
      var pal = cols[Math.floor(r() * cols.length)];
      var rg = c.createRadialGradient(ox - rad * 0.35, oy - rad * 0.35, rad * 0.1, ox, oy, rad);
      rg.addColorStop(0, "#fff7dc"); rg.addColorStop(0.25, pal[0]); rg.addColorStop(1, pal[1]);
      c.fillStyle = rg; c.beginPath(); c.arc(ox, oy, rad, 0, 6.3); c.fill();
      c.fillStyle = "#c9a45c"; c.fillRect(ox - 3, oy - rad - 3, 6, 4);
    }
    /* gifts under the tree */
    function gift(x, y, w, h, col) {
      var gg = c.createLinearGradient(x, y, x + w, y + h);
      gg.addColorStop(0, col[0]); gg.addColorStop(1, col[1]);
      c.fillStyle = gg; c.fillRect(x, y, w, h);
      c.fillStyle = "#d9b25f"; c.fillRect(x + w / 2 - 5, y, 10, h); c.fillRect(x, y + h / 2 - 5, w, 10);
      c.strokeStyle = "#e3c88e"; c.lineWidth = 3;
      c.beginPath(); c.ellipse(x + w / 2 - 12, y - 6, 13, 8, -0.5, 0, 6.3); c.ellipse(x + w / 2 + 12, y - 6, 13, 8, 0.5, 0, 6.3); c.stroke();
    }
    gift(70, 800, 130, 90, ["#8a5a34", "#5c3920"]); gift(340, 812, 120, 80, ["#7a1d22", "#4b1013"]); gift(196, 836, 104, 58, ["#1f3d2b", "#12261a"]);
    /* wrapped string of lights */
    var N = 84, lit = [];
    for (var i = 0; i < N; i++) {
      var ty = top + 40 + (base - top - 60) * (i / N), tx = cx + Math.sin(i * 0.9) * hw(ty) * 0.88;
      lit.push([tx, ty]);
    }
    c.globalCompositeOperation = "lighter";
    lit.forEach(function (p) {
      var lg = c.createRadialGradient(p[0], p[1], 0, p[0], p[1], 30);
      lg.addColorStop(0, "rgba(255,200,110,.20)"); lg.addColorStop(1, "rgba(255,200,110,0)");
      c.fillStyle = lg; c.fillRect(p[0] - 30, p[1] - 30, 60, 60);
    });
    c.globalCompositeOperation = "source-over";
    var bulbs = wrap.querySelector(".bulbs");
    lit.forEach(function (p, i) {
      bulb(bulbs, p[0] / W * 100, p[1] / H * 100, i * 0.37);
      bulbs.lastChild.style.width = 2.6 + (i % 4) * 0.5 + "%";
    });
  }
  document.querySelectorAll(".tree-wrap").forEach(function (w) {
    try { buildTree(w); } catch (e) { /* tree is decorative only */ }
  });
})();
