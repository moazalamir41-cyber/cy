/* CY — لون التمييز + فراشات (canvas) */
(function () {
  var AK = "cy.accent", FK = "cy.fx";
  function paintSwatches() {
    var cur = document.documentElement.getAttribute("data-accent") || "cyan";
    var all = document.querySelectorAll(".sw");
    for (var i = 0; i < all.length; i++) {
      all[i].setAttribute("aria-pressed", all[i].getAttribute("data-accent") === cur ? "true" : "false");
    }
  }
  function setAccent(a) {
    document.documentElement.setAttribute("data-accent", a);
    try { localStorage.setItem(AK, a); } catch (e) {}
    paintSwatches();
    if (window.CY_SOUND) window.CY_SOUND.play("click");
  }

  var fxOn = false;
  try { fxOn = localStorage.getItem(FK) === "1"; } catch (e) {}
  var cv, cx, parts = [], raf = null, W = 0, H = 0;

  function size() {
    if (!cv) return;
    W = cv.width = window.innerWidth * devicePixelRatio;
    H = cv.height = window.innerHeight * devicePixelRatio;
    cv.style.width = window.innerWidth + "px";
    cv.style.height = window.innerHeight + "px";
  }

  function make(n) {
    parts = [];
    for (var i = 0; i < n; i++) {
      parts.push({
        x: Math.random() * W, y: Math.random() * H,
        s: (6 + Math.random() * 10) * devicePixelRatio,
        v: (0.12 + Math.random() * 0.22) * devicePixelRatio,
        d: (Math.random() - 0.5) * 0.35 * devicePixelRatio,
        a: Math.random() * Math.PI * 2,
        sp: 0.004 + Math.random() * 0.008,
        o: 0.10 + Math.random() * 0.22
      });
    }
  }

  function wing(x, y, s, a, side, alpha) {
    cx.save();
    cx.translate(x, y);
    cx.rotate(a);
    cx.globalAlpha = alpha;
    cx.beginPath();
    cx.ellipse(side * s * 0.5, 0, s * 0.5, s * 0.28, side * 0.5, 0, Math.PI * 2);
    cx.fill();
    cx.restore();
  }

  function draw() {
    cx.clearRect(0, 0, W, H);
    var col = getComputedStyle(document.documentElement).getPropertyValue("--cy").trim() || "#22d3ee";
    cx.fillStyle = col;
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i];
      p.y += p.v; p.x += p.d; p.a += p.sp;
      if (p.y > H + 40) { p.y = -40; p.x = Math.random() * W; }
      var flap = Math.sin(p.a * 6) * 0.6;
      wing(p.x, p.y, p.s, flap, 1, p.o);
      wing(p.x, p.y, p.s, -flap, -1, p.o);
      cx.globalAlpha = p.o * 1.4;
      cx.fillRect(p.x - 0.6, p.y - p.s * 0.18, 1.2, p.s * 0.36);
      cx.globalAlpha = 1;
    }
    raf = requestAnimationFrame(draw);
  }

  function start() {
    if (!cv) {
      cv = document.createElement("canvas");
      cv.id = "fx"; cv.setAttribute("aria-hidden", "true");
      document.body.appendChild(cv);
      cx = cv.getContext("2d");
      size(); make(14);
      window.addEventListener("resize", function () { size(); make(14); });
    }
    cv.style.display = "block";
    if (!raf) raf = requestAnimationFrame(draw);
  }

  function stop() {
    if (raf) { cancelAnimationFrame(raf); raf = null; }
    if (cv) { cv.style.display = "none"; cx.clearRect(0, 0, W, H); }
  }

  function paintFx() {
    var b = document.getElementById("fxToggle");
    if (b) { b.setAttribute("aria-pressed", fxOn ? "true" : "false"); b.title = fxOn ? "الفراشات مفتوحة" : "الفراشات مقفولة"; }
  }

  document.addEventListener("DOMContentLoaded", function () {
    paintSwatches(); paintFx();
    var all = document.querySelectorAll(".sw");
    for (var i = 0; i < all.length; i++) {
      all[i].addEventListener("click", function () { setAccent(this.getAttribute("data-accent")); });
    }
    var b = document.getElementById("fxToggle");
    if (b) b.addEventListener("click", function () {
      fxOn = !fxOn;
      try { localStorage.setItem(FK, fxOn ? "1" : "0"); } catch (e) {}
      paintFx();
      if (fxOn) start(); else stop();
      if (window.CY_SOUND) window.CY_SOUND.play("click");
    });
    if (fxOn) start();
  });
})();
