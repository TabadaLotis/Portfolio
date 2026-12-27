"use strict";

/* ===== Certificate viewer ===== */
(function () {
  var d = document.getElementById("viewer"),
    im = document.getElementById("viewer-img");
  var cards = Array.prototype.slice.call(document.querySelectorAll(".cert button"));
  var prev = document.getElementById("viewer-prev"),
    next = document.getElementById("viewer-next");
  var count = document.getElementById("viewer-count"),
    index = 0;
  function showCertificate(i, direction) {
    if (!cards.length) return;
    index = Math.max(0, Math.min(cards.length - 1, i));
    var card = cards[index];
    im.classList.remove("from-right", "from-left");
    im.src = card.getAttribute("data-full");
    im.alt = card.getAttribute("data-alt") || "Certificate " + (index + 1);
    if (direction) {
      void im.offsetWidth;
      im.classList.add(direction > 0 ? "from-right" : "from-left");
    }
    count.textContent = index + 1 + " / " + cards.length;
    prev.disabled = index === 0;
    next.disabled = index === cards.length - 1;
  }
  cards.forEach(function (b, i) {
    b.addEventListener("click", function () {
      showCertificate(i);
      if (d.showModal && !d.open) d.showModal();
    });
  });
  prev.addEventListener("click", function () {
    showCertificate(index - 1, -1);
  });
  next.addEventListener("click", function () {
    showCertificate(index + 1, 1);
  });
  d.addEventListener("keydown", function (e) {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      showCertificate(index - 1, -1);
    }
    if (e.key === "ArrowRight") {
      e.preventDefault();
      showCertificate(index + 1, 1);
    }
  });
  d.addEventListener("click", function (e) {
    if (e.target === d) d.close();
  });
})();

/* ===== Project viewer ===== */
(function () {
  var dialog = document.getElementById("project-viewer");
  var preview = document.getElementById("project-viewer-img");
  var title = document.getElementById("project-viewer-title");
  var description = document.getElementById("project-viewer-description");
  var projects = Array.prototype.slice.call(document.querySelectorAll(".case.work"));
  if (!dialog || !preview || !title || !description) return;
  projects.forEach(function (card) {
    card.setAttribute("tabindex", "0");
    card.setAttribute("role", "button");
    card.setAttribute("aria-haspopup", "dialog");
    card.setAttribute(
      "aria-label",
      "View " +
        (card.querySelector("h2")?.innerText.trim() ||
          card.getAttribute("aria-label") ||
          "project"),
    );
    function openPreview() {
      var img = card.querySelector(".single img, .shots img, img");
      if (!img) return;
      title.textContent = (
        card.querySelector("h2")?.innerText ||
        card.getAttribute("aria-label") ||
        "Project"
      )
        .trim()
        .replace(/\s+/g, " ");
      preview.src = img.currentSrc || img.src;
      preview.alt = img.alt || title.textContent;
      var copy = card.querySelector(".text");
      description.textContent = copy ? copy.innerText.trim().replace(/\n{2,}/g, "\n") : "";
      if (dialog.showModal && !dialog.open) dialog.showModal();
    }
    card.addEventListener("click", function (e) {
      if (e.target.closest("a,button")) return;
      openPreview();
    });
    card.addEventListener("keydown", function (e) {
      if ((e.key === "Enter" || e.key === " ") && e.target === card) {
        e.preventDefault();
        openPreview();
      }
    });
  });
  dialog.querySelector(".close-project").addEventListener("click", function () {
    dialog.close();
  });
  dialog.addEventListener("click", function (e) {
    if (e.target === dialog) dialog.close();
  });
})();

/* ===== Cursor glow ===== */
(function () {
  var g = document.getElementById("glow");
  if (!g || !window.matchMedia("(hover:hover)").matches) return;
  var x = 0,
    y = 0,
    drawX = 0,
    drawY = 0,
    raf = 0;
  function draw() {
    drawX += (x - drawX) * 0.22;
    drawY += (y - drawY) * 0.22;
    g.style.transform = "translate(" + drawX + "px," + drawY + "px)";
    if (Math.abs(x - drawX) > 0.4 || Math.abs(y - drawY) > 0.4) {
      raf = requestAnimationFrame(draw);
    } else {
      raf = 0;
    }
  }
  document.addEventListener("mousemove", function (e) {
    x = e.clientX;
    y = e.clientY;
    /* Hide the pink glow only while the pointer is directly over a photo.
       Keep it active over the surrounding card/container and other content. */
    var overPhoto = e.target && e.target.closest && e.target.closest("img");
    g.classList.toggle("off", !!overPhoto);
    g.classList.toggle("on", !overPhoto);
    if (!raf) raf = requestAnimationFrame(draw);
  });
  document.addEventListener("mouseleave", function () {
    g.classList.remove("on", "off");
  });
})();

/* ===== Scroll reveal ===== */
(function () {
  var cards = Array.prototype.slice.call(document.querySelectorAll(".board > .card"));
  if (!cards.length) return;
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    cards.forEach(function (card) {
      card.classList.add("is-visible");
    });
    return;
  }
  cards.forEach(function (card, index) {
    card.style.setProperty("--reveal-delay", (index % 4) * 110 + "ms");
  });
  if (!("IntersectionObserver" in window)) {
    cards.forEach(function (card) {
      card.classList.add("is-visible");
    });
    return;
  }
  var observer = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0, rootMargin: "0px 0px -5% 0px" },
  );
  cards.forEach(function (card) {
    observer.observe(card);
  });
})();

/* ===== Certificate cascade ===== */
(function () {
  if (!("IntersectionObserver" in window)) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var observer = new IntersectionObserver(function (entries) {
    entries
      .filter(function (e) {
        return e.isIntersecting;
      })
      .forEach(function (e, i) {
        e.target.style.setProperty("--d", (i % 4) * 90 + "ms");
        e.target.classList.replace("pending", "rise");
        observer.unobserve(e.target);
      });
  });
  document.querySelectorAll(".cert").forEach(function (cert) {
    cert.classList.add("pending");
    observer.observe(cert);
  });
})();

/* ===== Highlight the current section in the navigation ===== */
(function () {
  var links = Array.prototype.slice.call(document.querySelectorAll(".topnav a"));
  function update() {
    var current = null;
    links.forEach(function (link) {
      var section = document.querySelector(link.getAttribute("href"));
      if (section.getBoundingClientRect().top < window.innerHeight * 0.4) current = link;
    });
    if (window.innerHeight + window.scrollY >= document.body.scrollHeight - 4)
      current = links[links.length - 1];
    links.forEach(function (link) {
      if (link === current) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    });
  }
  window.addEventListener("scroll", update, { passive: true });
  update();
})();
