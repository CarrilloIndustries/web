(function () {
  "use strict";

  var FLOORS = window.FLOORS || [];
  var COLLECTION_ORDER = ["Foundation", "Select", "Performance", "Premier", "Signature", "Select Tile"];

  /* ---------- Mobile menu ---------- */
  var menuBtn = document.querySelector(".menu-btn");
  var nav = document.getElementById("nav");
  function setMenu(open) {
    menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    nav.classList.toggle("open", open);
  }
  menuBtn.addEventListener("click", function () {
    setMenu(menuBtn.getAttribute("aria-expanded") !== "true");
  });
  nav.addEventListener("click", function (e) {
    if (e.target.closest("a")) setMenu(false);
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && nav.classList.contains("open")) { setMenu(false); menuBtn.focus(); }
  });

  /* ---------- Image viewer (cards and dialog share it) ---------- */
  var loaded = {};
  function preload(src) {
    if (loaded[src]) return;
    loaded[src] = true;
    var i = new Image();
    i.src = src;
  }

  function makeViewer(el, floor, opts) {
    opts = opts || {};
    var img = el.querySelector(".viewer-img");
    var count = el.querySelector(".view-count");
    var dots = el.querySelector(".view-dots");
    var state = { floor: floor, i: 0 };

    function render() {
      var f = state.floor;
      var n = f.views.length;
      var src = f.views[state.i];
      var isSwatch = state.i === n - 1;
      img.classList.add("swapping");
      img.onload = function () { img.classList.remove("swapping"); };
      img.src = src;
      if (img.complete) img.classList.remove("swapping");
      img.alt = f.name + (isSwatch ? " plank close-up" : " flooring, room view " + (state.i + 1) + " of " + (n - 1));
      if (count) count.textContent = (state.i + 1) + " / " + n;
      if (dots) {
        dots.innerHTML = "";
        for (var d = 0; d < n; d++) {
          var s = document.createElement("span");
          if (d === state.i) s.className = "on";
          dots.appendChild(s);
        }
      }
    }
    function go(step) {
      var n = state.floor.views.length;
      state.i = (state.i + step + n) % n;
      render();
      preload(state.floor.views[(state.i + step + n) % n]);
    }
    function warm() {
      var v = state.floor.views;
      preload(v[(state.i + 1) % v.length]);
      preload(v[(state.i - 1 + v.length) % v.length]);
    }

    el.querySelector(".arrow-prev").addEventListener("click", function (e) { e.stopPropagation(); go(-1); });
    el.querySelector(".arrow-next").addEventListener("click", function (e) { e.stopPropagation(); go(1); });
    el.addEventListener("mouseenter", warm);
    el.addEventListener("focusin", warm);
    el.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") { e.preventDefault(); go(-1); }
      if (e.key === "ArrowRight") { e.preventDefault(); go(1); }
    });

    // Swipe on touch screens
    var x0 = null, y0 = null;
    el.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; warm(); }, { passive: true });
    el.addEventListener("touchend", function (e) {
      if (x0 === null) return;
      var dx = e.changedTouches[0].clientX - x0;
      var dy = e.changedTouches[0].clientY - y0;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) go(dx < 0 ? 1 : -1);
      x0 = null;
    });

    if (opts.onImageClick) img.addEventListener("click", opts.onImageClick);

    render();
    return {
      set: function (f, i) { state.floor = f; state.i = i || 0; render(); warm(); },
      index: function () { return state.i; }
    };
  }

  /* ---------- Gallery ---------- */
  var grid = document.getElementById("floor-grid");
  var filters = document.querySelector(".filters");
  var resultCount = document.getElementById("result-count");

  function collectionsOf(f) { return f.collections.map(function (c) { return c.name; }); }

  var present = COLLECTION_ORDER.filter(function (c) {
    return FLOORS.some(function (f) { return collectionsOf(f).indexOf(c) !== -1; });
  });
  present.forEach(function (c) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "chip";
    b.setAttribute("aria-pressed", "false");
    b.dataset.filter = c;
    b.textContent = c;
    filters.appendChild(b);
  });

  var viewers = [];
  FLOORS.forEach(function (f, idx) {
    var li = document.createElement("li");
    li.className = "floor-card";
    li.dataset.collections = "|" + collectionsOf(f).join("|") + "|";
    li.innerHTML =
      '<div class="viewer" role="group" aria-roledescription="image carousel">' +
        '<img class="viewer-img" width="1080" height="603" ' + (idx < 6 ? "" : 'loading="lazy" ') + 'decoding="async">' +
        '<button class="arrow arrow-prev" type="button"></button>' +
        '<button class="arrow arrow-next" type="button"></button>' +
        '<span class="view-count" aria-hidden="true"></span>' +
      '</div>' +
      '<div class="card-body">' +
        '<div class="card-top"><h3><button type="button" class="open-details"></button></h3></div>' +
        '<div class="tags"></div>' +
        '<div class="card-actions">' +
          '<button class="btn btn-dark quote-this" type="button">Quote this floor</button>' +
          '<button class="btn btn-outline open-details" type="button">Details</button>' +
        '</div>' +
      '</div>';
    var viewerEl = li.querySelector(".viewer");
    viewerEl.setAttribute("aria-label", f.name + " photos");
    li.querySelector(".arrow-prev").setAttribute("aria-label", "Previous view of " + f.name);
    li.querySelector(".arrow-next").setAttribute("aria-label", "Next view of " + f.name);
    li.querySelector("h3 .open-details").textContent = f.name;
    li.querySelectorAll(".open-details")[1].setAttribute("aria-label", "Details for " + f.name);
    li.querySelector(".quote-this").setAttribute("aria-label", "Quote " + f.name);
    var tags = li.querySelector(".tags");
    collectionsOf(f).forEach(function (c) {
      var t = document.createElement("span");
      t.className = "tag";
      t.textContent = c;
      tags.appendChild(t);
    });
    grid.appendChild(li);

    var v = makeViewer(viewerEl, f, { onImageClick: function () { openDetails(f, v.index()); } });
    viewers.push(v);
    li.querySelectorAll(".open-details").forEach(function (b) {
      b.addEventListener("click", function () { openDetails(f, v.index()); });
    });
    li.querySelector(".quote-this").addEventListener("click", function () { quoteFloor(f); });
  });

  function applyFilter(c) {
    var shown = 0;
    grid.querySelectorAll(".floor-card").forEach(function (li) {
      var ok = !c || li.dataset.collections.indexOf("|" + c + "|") !== -1;
      li.hidden = !ok;
      if (ok) shown++;
    });
    resultCount.textContent = shown + (shown === 1 ? " floor" : " floors") + (c ? " in the " + c + " collection" : "");
  }
  filters.addEventListener("click", function (e) {
    var b = e.target.closest(".chip");
    if (!b) return;
    filters.querySelectorAll(".chip").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
    applyFilter(b.dataset.filter);
  });
  applyFilter("");

  /* ---------- Details dialog ---------- */
  var dialog = document.getElementById("floor-dialog");
  var dialogViewer = makeViewer(dialog.querySelector("[data-viewer]"), FLOORS[0] || { name: "", views: [""] });
  var dialogFloor = null;
  function openDetails(f, i) {
    dialogFloor = f;
    dialogViewer.set(f, i);
    document.getElementById("fd-title").textContent = f.name;
    dialog.querySelector(".fd-desc").textContent = f.description;
    var tbody = dialog.querySelector(".spec-table tbody");
    tbody.innerHTML = "";
    f.collections.forEach(function (c) {
      var tr = document.createElement("tr");
      [c.name, c.size, c.thickness, c.wear].forEach(function (v) {
        var td = document.createElement("td");
        td.textContent = v;
        tr.appendChild(td);
      });
      tbody.appendChild(tr);
    });
    if (typeof dialog.showModal === "function") dialog.showModal();
    else dialog.setAttribute("open", "");
  }
  dialog.querySelector(".fd-close").addEventListener("click", function () { dialog.close(); });
  dialog.addEventListener("click", function (e) { if (e.target === dialog) dialog.close(); });
  document.getElementById("fd-quote").addEventListener("click", function () {
    dialog.close();
    if (dialogFloor) quoteFloor(dialogFloor);
  });

  /* ---------- Quote form ---------- */
  var form = document.getElementById("quote-form");
  var floorSel = document.getElementById("q-floor");
  var colSel = document.getElementById("q-collection");
  var card = document.querySelector(".quote-card");

  FLOORS.forEach(function (f) {
    var o = document.createElement("option");
    o.value = f.slug;
    o.textContent = f.name;
    floorSel.appendChild(o);
  });
  function fillCollections() {
    var f = FLOORS.filter(function (x) { return x.slug === floorSel.value; })[0];
    var list = f ? collectionsOf(f) : present;
    var keep = colSel.value;
    colSel.innerHTML = '<option value="">Not sure yet</option>';
    list.forEach(function (c) {
      var o = document.createElement("option");
      o.value = c;
      o.textContent = c;
      colSel.appendChild(o);
    });
    if (list.indexOf(keep) !== -1) colSel.value = keep;
  }
  floorSel.addEventListener("change", fillCollections);
  fillCollections();

  function quoteFloor(f) {
    showForm();
    floorSel.value = f.slug;
    fillCollections();
    if (f.collections.length === 1) colSel.value = f.collections[0].name;
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    card.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
    card.classList.remove("flash");
    void card.offsetWidth;
    card.classList.add("flash");
    setTimeout(function () { document.getElementById("q-name").focus({ preventScroll: true }); }, reduce ? 0 : 500);
  }

  var rules = {
    "q-name": function (v) { return v.trim().length >= 2 ? "" : "Please enter your name."; },
    "q-phone": function (v) { return v.replace(/\D/g, "").length >= 10 ? "" : "Enter a phone number with area code."; },
    "q-email": function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? "" : "Enter an email like name@example.com."; },
    "q-zip": function (v) { return /^\d{5}(-\d{4})?$/.test(v.trim()) ? "" : "Enter a 5-digit ZIP code."; },
    "q-sqft": function (v) { var n = parseInt(v.replace(/[^\d]/g, ""), 10); return n > 0 ? "" : "Roughly how many square feet? A guess is fine."; }
  };
  function check(id) {
    var input = document.getElementById(id);
    var msg = rules[id](input.value);
    var err = document.getElementById(id + "-err");
    err.textContent = msg;
    if (msg) { input.setAttribute("aria-invalid", "true"); input.setAttribute("aria-describedby", id + "-err"); }
    else { input.removeAttribute("aria-invalid"); input.removeAttribute("aria-describedby"); }
    return !msg;
  }
  Object.keys(rules).forEach(function (id) {
    var input = document.getElementById(id);
    input.addEventListener("blur", function () { if (input.value) check(id); });
    input.addEventListener("input", function () { if (input.getAttribute("aria-invalid")) check(id); });
  });

  var success = document.getElementById("quote-success");
  var status = document.getElementById("quote-status");
  var submitBtn = form.querySelector('button[type="submit"]');
  var submitLabel = submitBtn.textContent;
  function showForm() {
    success.hidden = true;
    form.hidden = false;
  }
  function setStatus(msg) {
    status.textContent = msg;
    status.hidden = !msg;
  }
  // Where to send people when a request can't go through: the phone number once it's filled in, else the email.
  function fallbackContact() {
    var phone = document.querySelector('[data-contact="phone"]');
    if (phone && !phone.classList.contains("ph")) return "call us at " + phone.textContent.trim();
    var email = document.querySelector('[data-contact="email"]');
    return email ? "email us at " + email.textContent.trim() : "try again later";
  }
  function showSuccess(data, floor, previewOnly) {
    var name = data.name.trim().split(/\s+/)[0];
    document.getElementById("quote-success-msg").textContent =
      "Thanks, " + name + ". A flooring specialist will reach out at " + data.email.trim() +
      " about " + (floor ? floor.name : "your") + " flooring for about " +
      parseInt(data.sqft.replace(/[^\d]/g, ""), 10).toLocaleString() + " sq ft." +
      (previewOnly ? " (Preview only: this request was not sent.)" : "");
    form.hidden = true;
    success.hidden = false;
    success.focus();
    form.reset();
    fillCollections();
  }
  function setSending(on) {
    submitBtn.disabled = on;
    submitBtn.textContent = on ? "Sending…" : submitLabel;
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (submitBtn.disabled) return;
    setStatus("");
    var first = null;
    Object.keys(rules).forEach(function (id) {
      if (!check(id) && !first) first = document.getElementById(id);
    });
    if (first) { first.focus(); return; }

    var data = {};
    new FormData(form).forEach(function (v, k) { data[k] = v; });
    var floor = FLOORS.filter(function (x) { return x.slug === data.floor; })[0];

    // Requests go to the Apps Script web app in apps-script/quote-form.gs, which emails them and logs
    // them to a sheet. Until its /exec URL is in data-endpoint, the form only shows the success message.
    var endpoint = form.getAttribute("data-endpoint");
    if (!endpoint) { showSuccess(data, floor, true); return; }

    var body = new URLSearchParams(data);
    body.set("floor", floor ? floor.name : "");
    setSending(true);
    // URL-encoded with no custom headers keeps this a simple request, which Apps Script accepts cross-origin.
    fetch(endpoint, { method: "POST", body: body })
      .then(function (r) { return r.json(); })
      .then(function (res) {
        if (!res || res.ok !== true) throw new Error((res && res.error) || "not sent");
        showSuccess(data, floor, false);
      })
      .catch(function () {
        setStatus("Sorry, your request didn't go through. Please try again, or " + fallbackContact() + ".");
      })
      .then(function () { setSending(false); });
  });
  document.getElementById("quote-again").addEventListener("click", function () {
    showForm();
    document.getElementById("q-name").focus();
  });

  // "Request a pro quote" and similar links preset the installation choice on their way to the form
  document.querySelectorAll("[data-install]").forEach(function (a) {
    a.addEventListener("click", function () {
      showForm();
      setStatus("");
      document.getElementById("q-install").value = a.getAttribute("data-install");
    });
  });

  document.getElementById("year").textContent = new Date().getFullYear();
})();
