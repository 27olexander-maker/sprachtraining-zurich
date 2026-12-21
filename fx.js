/* v2.4 · interactive blocks: 10 trainings accordion + progress, reveal on scroll */
(function () {
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* reveal */
  var rv = [].slice.call(document.querySelectorAll(".rv"));
  if (reduce || !("IntersectionObserver" in window)) {
    rv.forEach(function (e) { e.classList.add("in"); });
  } else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    rv.forEach(function (e, i) { e.style.transitionDelay = (i % 4) * 60 + "ms"; io.observe(e); });
  }

  /* accordion */
  [].forEach.call(document.querySelectorAll(".tr-h"), function (b) {
    b.addEventListener("click", function () {
      var open = b.getAttribute("aria-expanded") === "true";
      b.setAttribute("aria-expanded", open ? "false" : "true");
      b.closest(".tr").classList.toggle("open", !open);
    });
  });

  /* progress 01/10 */
  var items = [].slice.call(document.querySelectorAll(".trs .tr"));
  var num = document.querySelector(".trk-n b"), bar = document.querySelector(".trk-bar i");
  if (!items.length || !num) return;
  var cur = -1, ticking = false;
  function upd() {
    ticking = false;
    var line = window.innerHeight * 0.55, idx = 0;
    for (var i = 0; i < items.length; i++) { if (items[i].getBoundingClientRect().top < line) idx = i; }
    if (idx !== cur) {
      cur = idx;
      num.textContent = (idx + 1 < 10 ? "0" : "") + (idx + 1);
      bar.style.transform = "scaleX(" + (idx + 1) / items.length + ")";
    }
  }
  window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(upd); } }, { passive: true });
  window.addEventListener("resize", upd);
  upd();
})();
