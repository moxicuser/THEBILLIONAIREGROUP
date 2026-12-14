/* ==========================================================================
   The Billionaire Group — site behaviour
   Vanilla JS, no dependencies. Presentation build (Phase 1).
   ========================================================================== */

(function () {
  "use strict";

  var WA = "250785325360";
  var $ = function (sel, ctx) {
    return (ctx || document).querySelector(sel);
  };
  var $$ = function (sel, ctx) {
    return Array.prototype.slice.call((ctx || document).querySelectorAll(sel));
  };

  function esc(str) {
    return String(str).replace(/[&<>"']/g, function (c) {
      return {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      }[c];
    });
  }

  function formatRWF(value) {
    return "RWF " + Number(value).toLocaleString("en-US");
  }

  var AVAIL = {
    "in-stock": { label: "In stock", cls: "dot--live" },
    "low-stock": { label: "Low stock", cls: "dot--low" },
    "on-order": { label: "On order", cls: "dot--out" },
  };

  /* ---------------------------------------------------------------------
     Header
     --------------------------------------------------------------------- */

  var head = $("#siteHead");

  function onScroll() {
    if (!head) return;
    head.classList.toggle("is-solid", window.scrollY > 12);
  }

  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ---------------------------------------------------------------------
     Mobile menu
     --------------------------------------------------------------------- */

  var menuBtn = $("#menuBtn");
  var menu = $("#mobileMenu");

  function setMenu(open) {
    if (!menu || !menuBtn) return;
    menu.classList.toggle("is-open", open);
    menu.setAttribute("aria-hidden", open ? "false" : "true");
    menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    if (head) head.classList.toggle("menu-open", open);
    document.documentElement.style.overflow = open ? "hidden" : "";
    if (open) {
      menu.inert = false;
      var first = $("a", menu);
      if (first) first.focus({ preventScroll: true });
    } else {
      menu.inert = true;
    }
  }

  if (menu && menuBtn) {
    menu.inert = true;
    menuBtn.addEventListener("click", function () {
      setMenu(!menu.classList.contains("is-open"));
    });
    $$("a", menu).forEach(function (link) {
      link.addEventListener("click", function () {
        setMenu(false);
      });
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && menu.classList.contains("is-open")) {
        setMenu(false);
        menuBtn.focus();
      }
    });
    window.addEventListener("resize", function () {
      if (window.innerWidth >= 1020 && menu.classList.contains("is-open")) {
        setMenu(false);
      }
    });
  }

  /* ---------------------------------------------------------------------
     Active navigation
     --------------------------------------------------------------------- */

  var file = (window.location.pathname.split("/").pop() || "index.html").toLowerCase();
  var activeMap = {
    "index.html": "index.html",
    "automotive.html": "automotive.html",
    "product.html": "automotive.html",
    "logistics.html": "logistics.html",
    "about.html": "about.html",
    "gallery.html": "gallery.html",
    "contact.html": "contact.html",
  };
  var activeFile = activeMap[file] || "";
  $$(".nav a, .mobile-nav a").forEach(function (link) {
    var href = (link.getAttribute("href") || "").split("#")[0].toLowerCase();
    if (href && href === activeFile) {
      link.classList.add("is-active");
      link.setAttribute("aria-current", "page");
    }
  });

  /* ---------------------------------------------------------------------
     Reveal on scroll
     --------------------------------------------------------------------- */

  var io = null;

  function observeReveals(nodes) {
    if (!("IntersectionObserver" in window)) {
      nodes.forEach(function (n) {
        n.classList.add("is-in");
      });
      return;
    }
    if (!io) {
      io = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-in");
              io.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.1, rootMargin: "0px 0px -6% 0px" }
      );
    }
    nodes.forEach(function (n) {
      io.observe(n);
    });
  }

  observeReveals($$("[data-reveal]"));

  /* ---------------------------------------------------------------------
     Counters
     --------------------------------------------------------------------- */

  function animateCount(el) {
    var target = parseFloat(el.getAttribute("data-count"));
    if (isNaN(target)) return;
    var suffix = el.getAttribute("data-suffix") || "";
    var prefix = el.getAttribute("data-prefix") || "";
    var duration = 1400;
    var start = null;

    function step(ts) {
      if (!start) start = ts;
      var progress = Math.min((ts - start) / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3);
      var value = Math.round(target * eased);
      el.textContent = prefix + value.toLocaleString("en-US") + suffix;
      if (progress < 1) requestAnimationFrame(step);
    }

    requestAnimationFrame(step);
  }

  var counters = $$("[data-count]");
  if (counters.length) {
    if ("IntersectionObserver" in window) {
      var cio = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              animateCount(entry.target);
              cio.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.5 }
      );
      counters.forEach(function (c) {
        cio.observe(c);
      });
    } else {
      counters.forEach(animateCount);
    }
  }

  /* ---------------------------------------------------------------------
     Ticker duplication (seamless loop)
     --------------------------------------------------------------------- */

  $$("[data-ticker] .ticker-track").forEach(function (track) {
    if (track.getAttribute("data-duplicated")) return;
    track.innerHTML = track.innerHTML + track.innerHTML;
    track.setAttribute("data-duplicated", "true");
  });

  /* ---------------------------------------------------------------------
     Product card + featured grid
     --------------------------------------------------------------------- */

  var products = window.TBG_PRODUCTS || [];

  function productCard(p, index) {
    var avail = AVAIL[p.availability] || AVAIL["in-stock"];
    var delay = index ? ' style="--d:' + (index * 70) + 'ms"' : "";
    return (
      '<article class="product-card" data-reveal' +
      delay +
      '>' +
      '<a class="product-media" href="product.html?id=' +
      encodeURIComponent(p.id) +
      '" aria-label="' +
      esc(p.name) +
      '">' +
      '<img src="' +
      p.image +
      '" alt="' +
      esc(p.name) +
      '" loading="lazy" width="900" height="700">' +
      (p.badge ? '<span class="product-flag">' + esc(p.badge) + "</span>" : "") +
      '<span class="product-cta"><span>View part</span><span aria-hidden="true">&rarr;</span></span>' +
      "</a>" +
      '<div class="product-body">' +
      '<span class="product-cat">' +
      esc(p.category) +
      "</span>" +
      '<h3 class="product-name"><a href="product.html?id=' +
      encodeURIComponent(p.id) +
      '">' +
      esc(p.name) +
      "</a></h3>" +
      '<div class="product-foot">' +
      '<span class="product-price">' +
      formatRWF(p.price) +
      "</span>" +
      '<span class="product-avail"><i class="dot ' +
      avail.cls +
      '"></i>' +
      avail.label +
      "</span>" +
      "</div>" +
      "</div>" +
      "</article>"
    );
  }

  var featuredGrid = $("#featuredGrid");
  if (featuredGrid) {
    var featured = products.filter(function (p) {
      return p.featured;
    });
    featuredGrid.innerHTML = featured.slice(0, 4).map(productCard).join("");
    observeReveals($$(".product-card", featuredGrid));
  }

  /* ---------------------------------------------------------------------
     Catalogue
     --------------------------------------------------------------------- */

  var grid = $("#productGrid");
  if (grid) {
    var state = { q: "", cat: "All", sort: "featured" };
    var chipsEl = $("#catChips");
    var searchEl = $("#catalogSearch");
    var sortEl = $("#catalogSort");
    var countEl = $("#catalogCount");

    var params = new URLSearchParams(window.location.search);
    var paramCat = params.get("category");
    if (paramCat) state.cat = paramCat;

    function buildChips() {
      if (!chipsEl) return;
      var cats = ["All"].concat(window.TBG_CATEGORIES || []);
      chipsEl.innerHTML = cats
        .map(function (cat) {
          return (
            '<button type="button" class="chip' +
            (cat === state.cat ? " is-active" : "") +
            '" data-cat="' +
            esc(cat) +
            '" aria-pressed="' +
            (cat === state.cat ? "true" : "false") +
            '">' +
            esc(cat) +
            "</button>"
          );
        })
        .join("");
    }

    function filtered() {
      var q = state.q.trim().toLowerCase();
      var list = products.filter(function (p) {
        var catOk = state.cat === "All" || p.category === state.cat;
        var hay = (p.name + " " + p.category + " " + p.blurb).toLowerCase();
        return catOk && (!q || hay.indexOf(q) !== -1);
      });
      if (state.sort === "price-asc") {
        list.sort(function (a, b) {
          return a.price - b.price;
        });
      } else if (state.sort === "price-desc") {
        list.sort(function (a, b) {
          return b.price - a.price;
        });
      } else if (state.sort === "name") {
        list.sort(function (a, b) {
          return a.name.localeCompare(b.name);
        });
      }
      return list;
    }

    function render() {
      var list = filtered();
      if (!list.length) {
        grid.innerHTML =
          '<div class="catalog-empty"><h3>No parts match that search.</h3>' +
          "<p>Try a different keyword, or ask us directly &mdash; we source parts we do not stock.</p>" +
          '<button type="button" class="btn btn--ghost btn--sm" data-clear>Clear filters</button></div>';
      } else {
        grid.innerHTML = list.map(productCard).join("");
        observeReveals($$(".product-card", grid));
      }
      if (countEl) {
        countEl.textContent =
          String(list.length).padStart(2, "0") + (list.length === 1 ? " part" : " parts");
      }
      if (chipsEl) {
        $$(".chip", chipsEl).forEach(function (chip) {
          var on = chip.getAttribute("data-cat") === state.cat;
          chip.classList.toggle("is-active", on);
          chip.setAttribute("aria-pressed", on ? "true" : "false");
        });
      }
      var url = new URL(window.location.href);
      if (state.cat !== "All") url.searchParams.set("category", state.cat);
      else url.searchParams.delete("category");
      history.replaceState(null, "", url);
    }

    buildChips();
    render();

    if (chipsEl) {
      chipsEl.addEventListener("click", function (e) {
        var chip = e.target.closest("[data-cat]");
        if (!chip) return;
        state.cat = chip.getAttribute("data-cat");
        render();
      });
    }

    if (searchEl) {
      var timer;
      searchEl.addEventListener("input", function () {
        clearTimeout(timer);
        timer = setTimeout(function () {
          state.q = searchEl.value;
          render();
        }, 120);
      });
    }

    if (sortEl) {
      sortEl.addEventListener("change", function () {
        state.sort = sortEl.value;
        render();
      });
    }

    grid.addEventListener("click", function (e) {
      if (e.target.closest("[data-clear]")) {
        state.q = "";
        state.cat = "All";
        state.sort = "featured";
        if (searchEl) searchEl.value = "";
        if (sortEl) sortEl.value = "featured";
        buildChips();
        render();
      }
    });
  }

  /* ---------------------------------------------------------------------
     Product detail
     --------------------------------------------------------------------- */

  var detail = $("#productDetail");
  if (detail) {
    var dParams = new URLSearchParams(window.location.search);
    var pid = dParams.get("id");
    var product = products.filter(function (p) {
      return p.id === pid;
    })[0];

    if (!product) {
      document.title = "Part not found — The Billionaire Group";
      detail.innerHTML =
        '<div class="catalog-empty"><h1>That part is not in the catalogue.</h1>' +
        "<p>It may have sold out or the link may be out of date. Browse the full range or ask us to source it.</p>" +
        '<a class="btn btn--ghost btn--sm" href="automotive.html">Back to automotive</a></div>';
    } else {
      document.title = product.name + " — The Billionaire Group";
      var setMeta = function (sel, val) {
        var tag = $(sel);
        if (tag) tag.setAttribute("content", val);
      };
      setMeta('meta[name="description"]', product.blurb);
      setMeta('meta[property="og:title"]', product.name + " — The Billionaire Group");
      setMeta('meta[property="og:description"]', product.blurb);
      setMeta('meta[property="og:image"]', product.image);
      var avail = AVAIL[product.availability] || AVAIL["in-stock"];
      var waText =
        "Hello The Billionaire Group, I am interested in the " +
        product.name +
        " (" +
        formatRWF(product.price) +
        "). Is it available?";
      var waLink = "https://wa.me/" + WA + "?text=" + encodeURIComponent(waText);

      detail.innerHTML =
        '<div class="detail-grid">' +
        "<div>" +
        '<div class="detail-media"><img src="' +
        product.image +
        '" alt="' +
        esc(product.name) +
        '" width="900" height="700"><span class="dm-tag">Automotive &middot; ' +
        esc(product.category) +
        "</span></div>" +
        '<div class="detail-note"><span><b>Fitment check.</b> Send your vehicle model and year and we will confirm the exact fit before payment.</span></div>' +
        "</div>" +
        '<div class="detail-info">' +
        '<span class="product-cat">' +
        esc(product.category) +
        "</span>" +
        '<h1 class="detail-title">' +
        esc(product.name) +
        "</h1>" +
        '<div class="detail-price-row">' +
        '<span class="detail-price">' +
        formatRWF(product.price) +
        "</span>" +
        '<span class="product-avail"><i class="dot ' +
        avail.cls +
        '"></i>' +
        avail.label +
        "</span>" +
        "</div>" +
        '<p class="detail-desc">' +
        esc(product.description) +
        "</p>" +
        '<dl class="spec-list">' +
        product.specs
          .map(function (row) {
            return (
              '<div class="spec-row"><dt>' +
              esc(row[0]) +
              "</dt><dd>" +
              esc(row[1]) +
              "</dd></div>"
            );
          })
          .join("") +
        "</dl>" +
        '<div class="detail-actions">' +
        '<a class="btn btn--accent" href="' +
        waLink +
        '" target="_blank" rel="noopener">Ask about this part <span class="arw" aria-hidden="true">&rarr;</span></a>' +
        '<a class="btn btn--ghost" href="tel:+' +
        WA +
        '">Call the shop</a>' +
        "</div>" +
        '<form class="form mt-4" data-wa-form="inquiry">' +
        '<input type="hidden" name="product" value="' +
        esc(product.name) +
        '">' +
        '<div class="form-row form-row--2">' +
        '<div class="field"><label for="inq-name">Your name</label><input id="inq-name" name="name" type="text" autocomplete="name" required placeholder="Full name"></div>' +
        '<div class="field"><label for="inq-phone">Phone / WhatsApp</label><input id="inq-phone" name="phone" type="tel" autocomplete="tel" required placeholder="+250 7__ ___ ___"></div>' +
        "</div>" +
        '<div class="field"><label for="inq-vehicle">Vehicle (optional)</label><input id="inq-vehicle" name="vehicle" type="text" placeholder="Make, model, year"></div>' +
        '<div class="field"><label for="inq-message">Message</label><textarea id="inq-message" name="message" rows="3" placeholder="Anything we should know about fitment or timing?"></textarea></div>' +
        '<div><button class="btn btn--accent" type="submit">Send inquiry <span class="arw" aria-hidden="true">&rarr;</span></button></div>' +
        '<p class="form-status" role="status" aria-live="polite"></p>' +
        "</form>" +
        "</div>" +
        "</div>";

      // Related products
      var related = $("#relatedGrid");
      if (related) {
        var rel = products
          .filter(function (p) {
            return p.id !== product.id && p.category === product.category;
          })
          .concat(
            products.filter(function (p) {
              return p.id !== product.id && p.category !== product.category;
            })
          )
          .slice(0, 4);
        related.innerHTML = rel.map(productCard).join("");
        observeReveals($$(".product-card", related));
      }

      // Breadcrumb product name
      var crumbName = $("#crumbProduct");
      if (crumbName) crumbName.textContent = product.name;
    }
  }

  /* ---------------------------------------------------------------------
     WhatsApp forms (quote, contact, inquiry)
     --------------------------------------------------------------------- */

  var LABELS = {
    name: "Name",
    phone: "Phone",
    email: "Email",
    company: "Company",
    container: "Container",
    pickup: "Pickup",
    destination: "Destination",
    date: "Preferred date",
    notes: "Notes",
    topic: "Topic",
    message: "Message",
    vehicle: "Vehicle",
    product: "Product",
  };

  $$("form[data-wa-form]").forEach(function (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var status = $(".form-status", form);
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }
      var type = form.getAttribute("data-wa-form");
      var data = new FormData(form);
      var lines = [];
      var heading =
        type === "quote"
          ? "New transport quote request"
          : type === "inquiry"
          ? "New part inquiry"
          : "New website message";
      lines.push(heading + " — The Billionaire Group");

      var order =
        type === "quote"
          ? ["name", "phone", "email", "container", "pickup", "destination", "date", "notes"]
          : type === "inquiry"
          ? ["product", "name", "phone", "vehicle", "message"]
          : ["name", "phone", "email", "topic", "message"];

      order.forEach(function (key) {
        var val = data.get(key);
        if (val && String(val).trim()) {
          lines.push(LABELS[key] + ": " + String(val).trim());
        }
      });

      var text = lines.join("\n");
      var url = "https://wa.me/" + WA + "?text=" + encodeURIComponent(text);

      if (status) {
        status.classList.remove("form-status--error");
        status.classList.add("is-visible");
        status.innerHTML =
          "<strong>" +
          (type === "quote" ? "Your quote request is ready." : "Your message is ready.") +
          "</strong> We have prepared it in WhatsApp &mdash; send it there and we will reply from the shop. " +
          '<a class="link" style="margin-top:.7rem" href="' +
          url +
          '" target="_blank" rel="noopener">Send on WhatsApp <span class="arw" aria-hidden="true">&rarr;</span></a>';
        status.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
      form.reset();
    });
  });

  /* ---------------------------------------------------------------------
     Gallery filter + lightbox
     --------------------------------------------------------------------- */

  var gallery = $("#galleryGrid");
  if (gallery) {
    var items = $$(".gallery-item", gallery);
    var tabs = $$("[data-gallery-filter]");
    var counter = $("#galleryCount");
    var visible = items.slice();

    function applyFilter(cat) {
      visible = [];
      items.forEach(function (item) {
        var show = cat === "All" || item.getAttribute("data-cat") === cat;
        item.hidden = !show;
        if (show) visible.push(item);
      });
      tabs.forEach(function (tab) {
        var on = tab.getAttribute("data-gallery-filter") === cat;
        tab.classList.toggle("is-active", on);
        tab.setAttribute("aria-pressed", on ? "true" : "false");
      });
      if (counter) {
        counter.textContent =
          String(visible.length).padStart(2, "0") +
          (visible.length === 1 ? " image" : " images");
      }
    }

    tabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        applyFilter(tab.getAttribute("data-gallery-filter"));
      });
    });

    var lb = $("#lightbox");
    var lbImg = $("#lightboxImg");
    var lbCaption = $("#lightboxCaption");
    var lbCounter = $("#lightboxCounter");
    var lbIndex = 0;

    function showSlide(i) {
      if (!visible.length) return;
      lbIndex = (i + visible.length) % visible.length;
      var item = visible[lbIndex];
      var img = $("img", item);
      var cap = item.getAttribute("data-caption");
      if (lbImg && img) {
        lbImg.src = img.getAttribute("src");
        lbImg.alt = img.getAttribute("alt") || "";
      }
      if (lbCaption) {
        lbCaption.textContent = cap || (img ? img.getAttribute("alt") : "");
      }
      if (lbCounter) {
        lbCounter.textContent =
          String(lbIndex + 1).padStart(2, "0") + " / " + String(visible.length).padStart(2, "0");
      }
    }

    var lastTrigger = null;

    function openLightbox(item) {
      if (!lb) return;
      lastTrigger = item;
      var idx = visible.indexOf(item);
      showSlide(idx < 0 ? 0 : idx);
      lb.showModal();
      document.documentElement.style.overflow = "hidden";
    }

    function closeLightbox() {
      if (!lb) return;
      if (lb.open) lb.close();
      document.documentElement.style.overflow = "";
      if (lastTrigger) {
        lastTrigger.focus({ preventScroll: true });
        lastTrigger = null;
      }
    }

    items.forEach(function (item) {
      item.addEventListener("click", function (e) {
        e.preventDefault();
        openLightbox(item);
      });
    });

    if (lb) {
      var closeBtn = $("#lightboxClose");
      var prevBtn = $("#lightboxPrev");
      var nextBtn = $("#lightboxNext");

      if (closeBtn)
        closeBtn.addEventListener("click", function () {
          closeLightbox();
        });
      if (prevBtn)
        prevBtn.addEventListener("click", function () {
          showSlide(lbIndex - 1);
        });
      if (nextBtn)
        nextBtn.addEventListener("click", function () {
          showSlide(lbIndex + 1);
        });

      lb.addEventListener("click", function (e) {
        if (e.target === lb) closeLightbox();
      });

      lb.addEventListener("close", function () {
        document.documentElement.style.overflow = "";
      });

      lb.addEventListener("cancel", function () {
        document.documentElement.style.overflow = "";
      });

      document.addEventListener("keydown", function (e) {
        if (!lb.open) return;
        if (e.key === "Escape") closeLightbox();
        if (e.key === "ArrowRight") showSlide(lbIndex + 1);
        if (e.key === "ArrowLeft") showSlide(lbIndex - 1);
      });
    }
  }

  /* ---------------------------------------------------------------------
     Footer year
     --------------------------------------------------------------------- */

  $$("[data-year]").forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });
})();
