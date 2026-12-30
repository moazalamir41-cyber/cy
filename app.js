/* chat CY — مساعد تعليمي عربي (بدون سيرفر) */
(function () {
  "use strict";

  var ENDPOINT = "https://text.pollinations.ai/";
  var MODEL = "openai";
  var STORE_KEY = "chatcy.v2";
  var THEME_KEY = "chatcy.theme";
  var TIMEOUT_MS = 45000;
  var MAX_PROMPT_CHARS = 2600;

  var SYSTEM =
    "أنت «chat CY»، مساعد تعليمي عربي في منصة م/ معاذ الأمير. " +
    "جاوب بالعربي المصري البسيط والواضح، في حدود 150 كلمة إلا لو الطالب طلب تفصيل. " +
    "استخدم أمثلة سهلة، ونظّم الإجابة في نقاط لو كانت طويلة. " +
    "اكتب بالعربي بس، ومتستخدمش كلمات إنجليزية إلا لو المصطلح ملهوش مقابل عربي. " +
    "متكتبش رموز أو حروف غريبة، ونظّم الرد في فقرات قصيرة. " +
    "لو السؤال مش دراسي ساعد براحتك بس باختصار. " +
    "متقولش إنك ChatGPT أو أي موديل تاني، إنت اسمك chat CY.";

  var FALLBACK =
    "معلش، مقدرتش أوصل للمساعد دلوقتي. اتأكد من النت وجرب تاني بعد لحظات — " +
    "ولو المشكلة كملت كلّمني على واتساب 01062460483.";

  var SUGGESTIONS = [
    ["bot", "اشرح لي يعني إيه ذكاء اصطناعي بأبسط طريقة"],
    ["brain", "إيه الفرق بين الذكاء الاصطناعي وتعلم الآلة؟"],
    ["code", "عايز أفهم يعني إيه متغير في البرمجة"],
    ["note", "ساعدني أذاكر درس تكنولوجيا المعلومات والتحول الاجتماعي"]
  ];


  var ICONS = {
    sun: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4"/></svg>',
    moon: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M21 12.8A8.5 8.5 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z"/></svg>',
    book: '<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z"/></svg>',
    bot: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="8" width="16" height="12" rx="3"/><path d="M12 4v4"/><circle cx="9" cy="14" r="1"/><circle cx="15" cy="14" r="1"/></svg>',
    brain: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 3a3 3 0 0 0-3 3 3 3 0 0 0-1 5.8V15a3 3 0 0 0 4 2.8V21"/><path d="M15 3a3 3 0 0 1 3 3 3 3 0 0 1 1 5.8V15a3 3 0 0 1-4 2.8V21"/><path d="M12 3v18"/></svg>',
    code: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>',
    note: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z"/></svg>'
  };

  var $ = function (id) { return document.getElementById(id); };
  var thread = $("thread"), form = $("form"), input = $("input"), sendBtn = $("send");
  var convList = $("convList"), chatTitle = $("chatTitle"), sidebar = $("sidebar");
  var overlay = $("overlay"), library = $("library");

  /* ---------------- storage ---------------- */
  var state = { convs: [], activeId: null };

  function load() {
    try {
      var raw = localStorage.getItem(STORE_KEY);
      if (raw) {
        var d = JSON.parse(raw);
        if (d && Array.isArray(d.convs)) {
          state.convs = d.convs;
          state.activeId = d.activeId || null;
        }
      }
    } catch (e) { state.convs = []; state.activeId = null; }
    if (!state.convs.length) newConv(true);
  }

  function save() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) {}
  }

  function active() {
    for (var i = 0; i < state.convs.length; i++)
      if (state.convs[i].id === state.activeId) return state.convs[i];
    return null;
  }

  function newConv(silent) {
    var c = { id: "c" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), title: "", messages: [], ts: Date.now() };
    state.convs.unshift(c);
    state.activeId = c.id;
    if (!silent) { save(); renderAll(); input.focus(); }
    return c;
  }

  /* ---------------- theme ---------------- */
  function applyTheme(t) {
    document.documentElement.setAttribute("data-theme", t);
    var icon = t === "dark" ? ICONS.sun : ICONS.moon;
    var label = t === "dark" ? "الوضع النهاري" : "الوضع الليلي";
    if ($("themeIcon")) $("themeIcon").innerHTML = icon;
    if ($("themeLabel")) $("themeLabel").textContent = label;
    if ($("themeBtnTop")) $("themeBtnTop").innerHTML = icon;
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", t === "dark" ? "#0a0f1e" : "#f6f8fd");
    try { localStorage.setItem(THEME_KEY, t); } catch (e) {}
  }

  function toggleTheme() {
    applyTheme(document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark");
  }

  function initTheme() {
    var saved = null;
    try { saved = localStorage.getItem(THEME_KEY); } catch (e) {}
    try {
      var q = new URLSearchParams(location.search).get("theme");
      if (q === "dark" || q === "light") saved = q;
    } catch (e) {}
    if (!saved) {
      saved = window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
    }
    applyTheme(saved);
  }

  /* ---------------- text rendering ---------------- */
  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  function md(src) {
    var out = esc(String(src).replace(/\r/g, "").replace(/\n{2,}/g, "\n").trim());
    out = out.replace(/```([\s\S]*?)```/g, function (_, code) {
      return "<pre><code>" + code.replace(/^\n/, "") + "</code></pre>";
    });
    out = out.replace(/`([^`\n]+)`/g, "<code>$1</code>");
    out = out.replace(/\*\*([^*\n]+)\*\*/g, "<b>$1</b>");
    var lines = out.split("\n"), buf = [], list = null;
    for (var i = 0; i < lines.length; i++) {
      var L = lines[i], m;
      if ((m = L.match(/^\s*[-*•]\s+(.*)$/))) {
        if (list !== "ul") { if (list) buf.push("</" + list + ">"); buf.push("<ul>"); list = "ul"; }
        buf.push("<li>" + m[1] + "</li>");
      } else if ((m = L.match(/^\s*\d+[.)]\s+(.*)$/))) {
        if (list !== "ol") { if (list) buf.push("</" + list + ">"); buf.push("<ol>"); list = "ol"; }
        buf.push("<li>" + m[1] + "</li>");
      } else {
        if (list) { buf.push("</" + list + ">"); list = null; }
        buf.push(L);
      }
    }
    if (list) buf.push("</" + list + ">");
    return buf.join("\n");
  }

  /* ---------------- rendering ---------------- */
  function renderEmpty() {
    var chips = SUGGESTIONS.map(function (s) {
      return '<button class="chip" data-q="' + esc(s[1]) + '"><span class="ico">' + (ICONS[s[0]] || "") + "</span><span>" + esc(s[1]) + "</span></button>";
    }).join("");
    thread.innerHTML =
      '<div class="thread-inner"><div class="empty">' +
      '<span class="logo">CY</span>' +
      "<h1>أهلاً، أنا chat CY</h1>" +
      "<p>مساعد تعليمي بيشرح لك البرمجة والذكاء الاصطناعي والمواد الدراسية بأسلوب بسيط. " +
      "اسأل أي سؤال، وهجاوبك خطوة بخطوة.</p>" +
      '<div class="chips">' + chips + "</div>" +
      "</div></div>";
  }

  function msgEl(role, content, extra) {
    var wrap = document.createElement("div");
    wrap.className = "msg " + role;
    var av = document.createElement("div");
    av.className = "avatar";
    av.textContent = role === "ai" ? "CY" : "أنا";
    var body = document.createElement("div");
    body.className = "body";
    var bub = document.createElement("div");
    bub.className = "bubble";
    bub.innerHTML = md(content);
    if (extra) bub.appendChild(extra);
    body.appendChild(bub);
    wrap.appendChild(av);
    wrap.appendChild(body);
    return wrap;
  }

  function renderThread() {
    var c = active();
    if (!c || !c.messages.length) { renderEmpty(); chatTitle.textContent = "محادثة جديدة"; return; }
    thread.innerHTML = "";
    var inner = document.createElement("div");
    inner.className = "thread-inner";
    c.messages.forEach(function (m) {
      var actions = null;
      if (m.role === "assistant") {
        actions = document.createElement("div");
        actions.className = "actions";
        var b = document.createElement("button");
        b.className = "act";
        b.textContent = "نسخ";
        b.addEventListener("click", function () {
          var txt = m.content;
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(txt).then(function () { b.textContent = "تم النسخ ✓"; setTimeout(function () { b.textContent = "نسخ"; }, 1600); });
          } else {
            var ta = document.createElement("textarea");
            ta.value = txt; document.body.appendChild(ta); ta.select();
            try { document.execCommand("copy"); b.textContent = "تم النسخ ✓"; } catch (e) {}
            document.body.removeChild(ta);
            setTimeout(function () { b.textContent = "نسخ"; }, 1600);
          }
        });
        actions.appendChild(b);
      }
      var el = msgEl(m.role === "assistant" ? "ai" : "user", m.content, actions);
      inner.appendChild(el);
    });
    thread.appendChild(inner);
    chatTitle.textContent = c.title || "محادثة جديدة";
    scrollDown();
  }

  function renderConvList() {
    convList.innerHTML = "";
    if (!state.convs.length) {
      convList.innerHTML = '<div class="conv-empty">مفيش محادثات محفوظة</div>';
      return;
    }
    state.convs.forEach(function (c) {
      var d = document.createElement("div");
      d.className = "conv-item" + (c.id === state.activeId ? " active" : "");
      d.setAttribute("role", "button");
      d.tabIndex = 0;
      var t = document.createElement("span");
      t.className = "ct";
      t.textContent = c.title || "محادثة جديدة";
      var x = document.createElement("button");
      x.className = "del";
      x.type = "button";
      x.title = "حذف";
      x.textContent = "✕";
      x.addEventListener("click", function (e) {
        e.stopPropagation();
        state.convs = state.convs.filter(function (k) { return k.id !== c.id; });
        if (state.activeId === c.id) {
          if (state.convs.length) state.activeId = state.convs[0].id; else newConv(true);
        }
        save(); renderAll();
      });
      d.appendChild(t); d.appendChild(x);
      d.addEventListener("click", function () {
        state.activeId = c.id; save(); renderAll(); closeSidebar();
      });
      convList.appendChild(d);
    });
  }

  function renderAll() { renderConvList(); renderThread(); }

  function scrollDown() { requestAnimationFrame(function () { thread.scrollTop = thread.scrollHeight; }); }

  function typingEl() {
    var w = document.createElement("div");
    w.className = "msg ai";
    w.innerHTML = '<div class="avatar">CY</div><div class="bubble"><span class="typing"><i></i><i></i><i></i></span></div>';
    return w;
  }

  function noteEl(text) {
    var n = document.createElement("div");
    n.className = "msg-note";
    n.textContent = text;
    return n;
  }

  /* ---------------- request ---------------- */
  function buildPrompt(msgs) {
    var body = SYSTEM + "\n\n";
    var tail = msgs.slice(-10), acc = [];
    for (var i = tail.length - 1; i >= 0; i--) {
      var m = tail[i];
      acc.unshift((m.role === "user" ? "الطالب: " : "المساعد: ") + m.content);
      if (acc.join("\n").length > MAX_PROMPT_CHARS) break;
    }
    var convo = acc.join("\n").slice(-MAX_PROMPT_CHARS);
    return body + convo + "\nالمساعد:";
  }

  function ask(prompt, signal) {
    var url = ENDPOINT + encodeURIComponent(prompt) + "?model=" + MODEL + "&seed=" + Math.floor(Math.random() * 1e9);
    return fetch(url, { method: "GET", signal: signal, headers: { "Accept": "text/plain" } })
      .then(function (r) {
        if (!r.ok) throw new Error("HTTP " + r.status);
        return r.text();
      })
      .then(function (t) { return (t || "").trim(); });
  }

  function rateInfo(text) {
    if (!/free limit reached|rate limit|too many requests|payment required/i.test(text)) return null;
    var m = text.match(/(\d+)\s*seconds/i);
    return { seconds: m ? Math.min(parseInt(m[1], 10), 60) : 45 };
  }

  var busy = false;

  function send(text) {
    text = (text || "").trim();
    if (!text || busy) return;
    var c = active() || newConv(true);
    c.messages.push({ role: "user", content: text, ts: Date.now() });
    if (!c.title) { c.title = text.length > 42 ? text.slice(0, 42) + "…" : text; }
    save();
    input.value = "";
    autoGrow();
    renderAll();

    var inner = thread.querySelector(".thread-inner") || thread;
    var tEl = typingEl();
    inner.appendChild(tEl);
    scrollDown();
    busy = true; sendBtn.disabled = true;

    var ctrl = new AbortController();
    var timer = setTimeout(function () { ctrl.abort(); }, TIMEOUT_MS);
    var prompt = buildPrompt(c.messages);

    function finish(answer, note) {
      clearTimeout(timer);
      if (tEl.parentNode) tEl.parentNode.removeChild(tEl);
      c.messages.push({ role: "assistant", content: answer, ts: Date.now() });
      save();
      renderAll();
      if (note) {
        var inner2 = thread.querySelector(".thread-inner");
        if (inner2) { inner2.appendChild(noteEl(note)); scrollDown(); }
      }
      busy = false; sendBtn.disabled = false; input.focus();
    }

    function fail(msg, retryMs) {
      clearTimeout(timer);
      if (tEl.parentNode) tEl.parentNode.removeChild(tEl);
      var inner2 = thread.querySelector(".thread-inner");
      if (inner2) {
        var w = msgEl("ai", msg);
        inner2.appendChild(w);
        if (retryMs) {
          var b = document.createElement("button");
          b.className = "act";
          b.textContent = "جرّب تاني";
          b.addEventListener("click", function () {
            if (w.parentNode) w.parentNode.removeChild(w);
            send(text);
          });
          w.querySelector(".bubble").after(b);
        }
        scrollDown();
      }
      busy = false; sendBtn.disabled = false;
    }

    function attempt(secondTry) {
      ask(prompt, ctrl.signal)
        .then(function (out) {
          var rl = rateInfo(out);
          if (rl) {
            if (!secondTry) {
              if (tEl.parentNode) {
                tEl.querySelector(".bubble").innerHTML =
                  '<span class="typing"><i></i><i></i><i></i></span>';
              }
              var wait = (rl.seconds + 2) * 1000;
              setTimeout(function () { attempt(true); }, wait);
              var inner3 = thread.querySelector(".thread-inner");
              if (inner3) { inner3.appendChild(noteEl("المساعد عليه ضغط دلوقتي — هستنى " + rl.seconds + " ثانية وأجرب تاني لوحدي.")); scrollDown(); }
              return;
            }
            fail("المساعد عليه ضغط دلوقتي ومقدرتش أرد. استنى دقيقة وجرب تاني — أو كلّمني على واتساب 01062460483.", true);
            return;
          }
          if (!out) { fail(FALLBACK, true); return; }
          finish(out, secondTry ? "الرد جه بعد إعادة المحاولة." : null);
        })
        .catch(function (err) {
          if (err && err.name === "AbortError" && secondTry) { fail(FALLBACK, true); return; }
          if (err && err.name === "AbortError") { fail("المساعد اتأخر في الرد. جرب تاني.", true); return; }
          fail(FALLBACK, true);
        });
    }

    attempt(false);
  }

  /* ---------------- ui wiring ---------------- */
  function autoGrow() {
    input.style.height = "auto";
    input.style.height = Math.min(input.scrollHeight, 180) + "px";
  }

  function openSidebar() { sidebar.classList.add("open"); overlay.hidden = false; }
  function closeSidebar() { sidebar.classList.remove("open"); overlay.hidden = true; }

  form.addEventListener("submit", function (e) { e.preventDefault(); send(input.value); });
  input.addEventListener("input", autoGrow);
  input.addEventListener("keydown", function (e) {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(input.value); }
  });

  thread.addEventListener("click", function (e) {
    var chip = e.target.closest ? e.target.closest(".chip") : null;
    if (chip) { send(chip.getAttribute("data-q")); }
  });

  $("newChat").addEventListener("click", function () { newConv(false); closeSidebar(); });
  $("openSidebar").addEventListener("click", openSidebar);
  $("closeSidebar").addEventListener("click", closeSidebar);
  overlay.addEventListener("click", closeSidebar);
  $("themeBtn").addEventListener("click", toggleTheme);
  $("themeBtnTop").addEventListener("click", toggleTheme);
  if ($("openLibrary") && library) $("openLibrary").addEventListener("click", function () { closeSidebar(); if (library.showModal) library.showModal(); });
  if ($("closeLibrary") && library) $("closeLibrary").addEventListener("click", function () { library.close(); });

  if ($("libIcon")) $("libIcon").innerHTML = ICONS.book;
  initTheme();
  load();
  renderAll();
  autoGrow();
  input.focus();
})();
