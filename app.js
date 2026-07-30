/* Kazhy лендинг — інтерактив */
(function () {
  "use strict";

  /* --- Навбар: скляна підкладка при скролі --- */
  var nav = document.getElementById("nav");
  function onScroll() {
    if (window.scrollY > 16) nav.classList.add("scrolled");
    else nav.classList.remove("scrolled");
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* --- Демо: перемикання сценаріїв --- */
  var demos = [
    {
      before: "ну дивись я думаю шо зустріч перенесемо на середу ні краще на четвер бо в середу в мене дедлайн по фічі",
      after: "Ну дивись, я думаю, шо зустріч перенесемо на середу. Ні, краще на четвер, бо в середу в мене дедлайн по фічі."
    },
    {
      before: "значить так по результатах дзвінка клієнт хоче інтеграцію з їхньою сі ар ем ну і питає про SLA треба уточнити в саппорта",
      after: "Значить так, по результатах дзвінка клієнт хоче інтеграцію з їхньою CRM, ну і питає про SLA. Треба уточнити в саппорта."
    },
    {
      before: "напиши мені ес кью ел запит який вибирає всіх юзерів шо реєструвались за останні тридцять днів і мають хоча б одну транзакцію",
      after: "Напиши мені SQL-запит, який вибирає всіх юзерів, шо реєструвались за останні тридцять днів і мають хоча б одну транзакцію."
    },
    {
      before: "залив у гітхаб і подивився беклог у джирі там ще пайплайн висить з понеділка",
      after: "Залив у GitHub і подивився backlog у Jira, там ще pipeline висить з понеділка."
    },
    {
      before: "ну короче тут е-е треба глянути логи бо в проді знову пятсотки сиплються блін не розумію звідки",
      after: "Ну короче, тут треба глянути логи, бо в проді знову пятсотки сиплються, блін, не розумію звідки."
    }
  ];
  var beforeEl = document.getElementById("demo-before");
  var afterEl = document.getElementById("demo-after");
  var tabsWrap = document.getElementById("demo-tabs");
  if (tabsWrap) {
    tabsWrap.addEventListener("click", function (e) {
      var btn = e.target.closest(".tab");
      if (!btn) return;
      var i = +btn.dataset.i;
      tabsWrap.querySelectorAll(".tab").forEach(function (t) { t.classList.remove("active"); });
      btn.classList.add("active");
      beforeEl.textContent = demos[i].before;
      afterEl.textContent = demos[i].after;
    });
  }

  /* --- FAQ-акордеон --- */
  document.querySelectorAll(".faq-item").forEach(function (item) {
    var q = item.querySelector(".faq-q");
    var a = item.querySelector(".faq-a");
    q.addEventListener("click", function () {
      var open = item.classList.contains("open");
      // закриваємо всі
      document.querySelectorAll(".faq-item.open").forEach(function (o) {
        o.classList.remove("open");
        o.querySelector(".faq-a").style.maxHeight = null;
      });
      if (!open) {
        item.classList.add("open");
        a.style.maxHeight = a.scrollHeight + "px";
      }
    });
  });

  /* --- Scroll reveal --- */
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var reveals = document.querySelectorAll(".reveal");
  if (reduce || !("IntersectionObserver" in window)) {
    reveals.forEach(function (el) { el.classList.add("in"); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    reveals.forEach(function (el) { io.observe(el); });
  }
})();
