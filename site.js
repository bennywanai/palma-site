// Palma website: segmented demos, highlight carousel, nav background. No dependencies.
(function () {
  "use strict";
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Nav gets a blurred background once the page scrolls.
  var nav = document.getElementById("nav");
  function onScroll() { if (nav) nav.classList.toggle("scrolled", window.scrollY > 8); }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Restart CSS animations inside a layer so a demo always starts from the beginning.
  function restart(el) {
    var nodes = el.querySelectorAll("*");
    for (var i = 0; i < nodes.length; i++) nodes[i].style.animationName = "none";
    void el.offsetWidth;
    for (var j = 0; j < nodes.length; j++) nodes[j].style.animationName = "";
  }

  // Segmented controls: <div class="seg" data-seg="targetId"><button data-v data-cap>…
  var demos = [];
  document.querySelectorAll(".seg[data-seg]").forEach(function (seg) {
    var target = document.getElementById(seg.getAttribute("data-seg"));
    if (!target) return;
    var buttons = Array.prototype.slice.call(seg.querySelectorAll("button[data-v]"));
    var caption = target.querySelector(".caption");
    var demo = { target: target, buttons: buttons, index: 0, touched: false, visible: false };

    function select(i, byUser) {
      demo.index = i;
      if (byUser) demo.touched = true;
      var v = buttons[i].getAttribute("data-v");
      target.setAttribute("data-mode", v);
      buttons.forEach(function (b, k) { b.setAttribute("aria-pressed", k === i ? "true" : "false"); });
      target.querySelectorAll("[data-show]").forEach(function (layer) {
        var show = layer.getAttribute("data-show").split(" ").indexOf(v) !== -1;
        if (show && !layer.classList.contains("on")) restart(layer);
        layer.classList.toggle("on", show);
      });
      if (caption) caption.textContent = buttons[i].getAttribute("data-cap") || "";
    }
    demo.select = select;
    buttons.forEach(function (b, i) { b.addEventListener("click", function () { select(i, true); }); });
    demos.push(demo);
  });

  // Gently step through each demo while it is on screen, until the visitor picks a tab.
  if (!reduceMotion && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        demos.forEach(function (d) { if (d.target === e.target) d.visible = e.isIntersecting; });
      });
    }, { threshold: 0.55 });
    demos.forEach(function (d) { io.observe(d.target); });
    setInterval(function () {
      demos.forEach(function (d) {
        if (d.visible && !d.touched && !document.hidden) d.select((d.index + 1) % d.buttons.length, false);
      });
    }, 5200);
  }

  // Highlights carousel arrows.
  var track = document.getElementById("hl-track");
  document.querySelectorAll("[data-scroll]").forEach(function (b) {
    b.addEventListener("click", function () {
      if (!track) return;
      var card = track.querySelector(".hl-card");
      var step = card ? card.getBoundingClientRect().width + 18 : 320;
      track.scrollBy({ left: step * Number(b.getAttribute("data-scroll")), behavior: reduceMotion ? "auto" : "smooth" });
    });
  });
})();
