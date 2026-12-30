/* CY — الكويزات والتقدم */
(function () {
  "use strict";
  var KEY = "cy.progress.v1";

  var QUIZ = {
    "python-1": [
      { q: "إيه وظيفة الأمر print في بايثون؟",
        o: ["بيطبع قيمة على الشاشة", "بيخزّن قيمة في متغير", "بيقرا رقم من المستخدم", "بيوقف البرنامج"],
        a: 0, why: "print بيطبع اللي جواه على الشاشة، ومش بيخزن ولا بيقرا." },
      { q: "إيه نوع القيمة 87.5؟",
        o: ["int", "str", "float", "bool"],
        a: 2, why: "أي رقم فيه فاصلة عشرية نوعه float." },
      { q: "لو كتبت age = input(\"سنك؟ \")، القيمة اللي في age نوعها إيه؟",
        o: ["int دايمًا", "str دايمًا", "float دايمًا", "بيعتمد على اللي المستخدم كتبه"],
        a: 1, why: "input بيرجع نص str مهما كتب المستخدم، ولو عايز رقم لازم تحوّله بـ int()." },
      { q: "إيه اللي بيطبعه السطر: print(f\"الطالب {name}\")؟",
        o: ["كلمة name زي ما هي", "قيمة المتغير name جوه الجملة", "خطأ في الصيغة", "فراغ"],
        a: 1, why: "حرف f قبل النص بيخلي أي حاجة بين { } تتحسب وتتحط جوه الجملة." }
    ],
    "web-1": [
      { q: "إيه وظيفة الوسم body؟",
        o: ["معلومات مخفية عن المستخدم", "كل المحتوى اللي المستخدم بيشوفه", "عنوان التبويب", "ملف الستايل"],
        a: 1, why: "body هو الجزء الظاهر من الصفحة، وhead للمعلومات المخفية." },
      { q: "إيه الخاصية اللي بتحط عنوان اللينك؟",
        o: ["src", "alt", "href", "lang"],
        a: 2, why: "href في وسم a هو عنوان اللينك، وsrc للصور." },
      { q: "ليه بنكتب dir=\"rtl\" في وسم html؟",
        o: ["عشان الخط يبقى كبير", "عشان اتجاه الصفحة يبقى من اليمين للشمال", "عشان الصفحة تفتح أسرع", "عشان الصور تتحمل"],
        a: 1, why: "rtl معناها right-to-left، وهي اللي بتظبط اتجاه العربي في الصفحة." },
      { q: "إيه فايدة alt في وسم img؟",
        o: ["بيكبّر الصورة", "نص بديل لو الصورة مش حملت وبيستخدمه قارئ الشاشة", "بيحدد مسار الصورة", "بيخفي الصورة"],
        a: 1, why: "alt نص بديل للوصولية ولو الصورة مش ظهرت." }
    ],
    "ai-1": [
      { q: "إيه أنسب وصف للذكاء الاصطناعي؟",
        o: ["برامج بتفهم زي الإنسان بالظبط", "برامج بتلاقي أنماط في بيانات وتستخدمها في توقعات", "روبوتات بس", "مواقع بحث"],
        a: 1, why: "الأنماط والتوقعات هي الفكرة الأساسية، مش الوعي أو الفهم البشري." },
      { q: "إيه علاقة تعلم الآلة بالذكاء الاصطناعي؟",
        o: ["نفس الحاجة بالظبط", "تعلم الآلة طريقة جوه مجال الذكاء الاصطناعي", "الذكاء الاصطناعي جزء من تعلم الآلة", "مالهمش علاقة"],
        a: 1, why: "AI هو المجال، وتعلم الآلة أسلوب جواه يعتمد على البيانات بدل القواعد المكتوبة يدويًا." },
      { q: "إزاي برنامج spam بيتعلم يميز الإيميلات المزعجة؟",
        o: ["حد بيكتبله كل الكلمات الممنوعة", "بيتدرب على أمثلة كتير متصنفة ويستخرج الأنماط", "بيقرا الإيميل ويحكم بعقله", "بيستخدم قاموس"],
        a: 1, why: "التدريب على بيانات متصنفة هو اللي بيخليه يستخرج الأنماط بنفسه." },
      { q: "إيه أخطر حد من حدود الذكاء الاصطناعي؟",
        o: ["إنه بطيء", "إنه ممكن يغلط بثقة ويضلّل المستخدم", "إنه مش بيعرف يكتب عربي", "إنه مش بيشتغل على الموبايل"],
        a: 1, why: "الثقة في إجابة غلط أخطر من الخطأ نفسه، وده سبب إنك تراجع دايمًا." }
    ]
  };

  function load() {
    try { return JSON.parse(localStorage.getItem(KEY) || "{}"); } catch (e) { return {}; }
  }
  function save(p) { try { localStorage.setItem(KEY, JSON.stringify(p)); } catch (e) {} }

  function renderQuiz(box) {
    var id = box.getAttribute("data-lesson");
    var qs = QUIZ[id];
    if (!qs) return;
    var body = box.querySelector("#quizBody");
    var result = box.querySelector("#quizResult");
    var answered = {}, correct = 0, total = qs.length;

    qs.forEach(function (item, qi) {
      var wrap = document.createElement("div");
      wrap.className = "q";
      var title = document.createElement("b");
      title.textContent = (qi + 1) + ". " + item.q;
      wrap.appendChild(title);
      var fb = document.createElement("div");
      fb.className = "fb";

      item.o.forEach(function (opt, oi) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "opt";
        b.textContent = opt;
        b.addEventListener("click", function () {
          if (answered[qi]) return;
          answered[qi] = true;
          var right = oi === item.a;
          if (right) { b.classList.add("right"); correct++; if (window.CY_SOUND) window.CY_SOUND.play("confirm"); }
          else {
            b.classList.add("wrong"); if (window.CY_SOUND) window.CY_SOUND.play("wrong");
            var good = wrap.querySelectorAll(".opt")[item.a];
            if (good) good.classList.add("right");
          }
          fb.className = "fb " + (right ? "ok" : "no");
          fb.textContent = (right ? "صح. " : "مش دقيق. ") + item.why;
          if (Object.keys(answered).length === total) {
            var p = load();
            p[id] = { score: correct, total: total, done: true, at: Date.now() };
            save(p);
            result.className = "fb ok";
            result.textContent = "خلصت الدرس: " + correct + " من " + total + " صح. تقدمك اتحفظ.";
            updateHome();
          }
        });
        wrap.appendChild(b);
      });
      wrap.appendChild(fb);
      body.appendChild(wrap);
    });

    var p = load();
    if (p[id]) {
      result.className = "fb ok";
      result.textContent = "إنت خلصت الكويز ده قبل كده: " + p[id].score + " من " + p[id].total + " صح. تقدر تعيده براحتك.";
    }
  }

  function updateHome() {
    var el = document.getElementById("homeDone");
    if (!el) return;
    var p = load(), n = 0;
    for (var k in p) if (p[k] && p[k].done) n++;
    el.textContent = String(n);
  }

  document.addEventListener("DOMContentLoaded", function () {
    var box = document.getElementById("quiz");
    if (box) renderQuiz(box);
    updateHome();
    var b = document.getElementById("burger"), m = document.getElementById("menu");
    if (b && m) b.addEventListener("click", function () { m.classList.toggle("open"); });
  });
})();

/* ---------- الثيم ---------- */
(function () {
  var K = "cy.theme";
  function paint() {
    var light = document.documentElement.getAttribute("data-theme") === "light";
    var b = document.getElementById("themeToggle");
    if (b) { b.textContent = light ? "LUX" : "NOX"; b.title = light ? "الوضع الليلي" : "الوضع النهاري"; }
  }
  document.addEventListener("DOMContentLoaded", function () {
    paint();
    var b = document.getElementById("themeToggle");
    if (b) b.addEventListener("click", function () {
      var light = document.documentElement.getAttribute("data-theme") === "light";
      document.documentElement.setAttribute("data-theme", light ? "dark" : "light");
      try { localStorage.setItem(K, light ? "dark" : "light"); } catch (e) {}
      paint();
      if (window.CY_SOUND) window.CY_SOUND.play("click");
    });
  });
})();

/* عدد الدروس المكتملة في صفحة الحساب */
document.addEventListener("DOMContentLoaded", function () {
  var el = document.getElementById("accDone");
  if (!el) return;
  try {
    var p = JSON.parse(localStorage.getItem("cy.progress.v1") || "{}"), n = 0;
    for (var k in p) if (p[k] && p[k].done) n++;
    el.textContent = String(n);
  } catch (e) {}
});
