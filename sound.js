/* CY — أصوات الواجهة (Web Audio، بدون ملفات) */
(function () {
  "use strict";
  var KEY = "cy.sound";
  var on = false;
  try { on = localStorage.getItem(KEY) === "1"; } catch (e) {}
  var ctx = null;

  function ac() {
    if (!ctx) {
      var C = window.AudioContext || window.webkitAudioContext;
      if (!C) return null;
      ctx = new C();
    }
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  }

  function tone(freq, dur, type, vol, slideTo) {
    var c = ac(); if (!c) return;
    var o = c.createOscillator(), g = c.createGain();
    o.type = type || "sine";
    o.frequency.setValueAtTime(freq, c.currentTime);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, c.currentTime + dur);
    g.gain.setValueAtTime(0.0001, c.currentTime);
    g.gain.exponentialRampToValueAtTime(vol || 0.03, c.currentTime + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + dur);
    o.connect(g); g.connect(c.destination);
    o.start(); o.stop(c.currentTime + dur + 0.02);
  }

  function whoosh() {
    var c = ac(); if (!c) return;
    var len = Math.floor(c.sampleRate * 0.22);
    var buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
    for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    var src = c.createBufferSource(); src.buffer = buf;
    var f = c.createBiquadFilter(); f.type = "lowpass";
    f.frequency.setValueAtTime(1200, c.currentTime);
    f.frequency.exponentialRampToValueAtTime(260, c.currentTime + 0.22);
    var g = c.createGain(); g.gain.value = 0.02;
    src.connect(f); f.connect(g); g.connect(c.destination);
    src.start();
  }

  var S = {
    click: function () { tone(880, 0.045, "sine", 0.018); },
    nav: function () { whoosh(); },
    confirm: function () { tone(660, 0.09, "sine", 0.025); setTimeout(function () { tone(990, 0.11, "sine", 0.022); }, 70); },
    wrong: function () { tone(300, 0.14, "triangle", 0.02, 220); }
  };

  function play(name) { if (!on) return; try { (S[name] || S.click)(); } catch (e) {} }

  function btn() { return document.getElementById("soundToggle"); }

  function paint() {
    var b = btn(); if (!b) return;
    b.setAttribute("aria-pressed", on ? "true" : "false");
    b.setAttribute("aria-label", on ? "الصوت مفتوح" : "الصوت مقفول");
    b.title = on ? "الصوت مفتوح" : "الصوت مقفول";
    b.innerHTML = on
      ? '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H3v6h3l5 4V5Z"/><path d="M16 9a4 4 0 0 1 0 6"/><path d="M19 6a8 8 0 0 1 0 12"/></svg>'
      : '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H3v6h3l5 4V5Z"/><path d="m16 9 5 6"/><path d="m21 9-5 6"/></svg>';
  }

  window.CY_SOUND = { play: play, isOn: function () { return on; } };

  document.addEventListener("DOMContentLoaded", function () {
    paint();
    var b = btn();
    if (b) b.addEventListener("click", function () {
      on = !on;
      try { localStorage.setItem(KEY, on ? "1" : "0"); } catch (e) {}
      paint();
      if (on) play("confirm");
    });

    document.addEventListener("click", function (e) {
      var a = e.target.closest ? e.target.closest("a") : null;
      var bt = e.target.closest ? e.target.closest("button") : null;
      if (bt && bt.id === "soundToggle") return;
      if (a && a.getAttribute("href") && a.getAttribute("href").indexOf("http") !== 0) { play("nav"); return; }
      if (bt) { play("click"); }
    }, true);
  });
})();
