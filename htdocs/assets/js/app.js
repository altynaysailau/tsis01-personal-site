/* app.js — LanguageSwitcher, NavMenu, ContactLinks, ContactForm, Reveal.
   No dependencies. All text comes from window.I18N (i18n.js). */
(function () {
  "use strict";

  var LANGS = ["kk", "ru", "en"];
  var DEFAULT_LANG = "kk";
  var STORAGE_KEY = "lang";
  var current = DEFAULT_LANG;
  var DICT = window.I18N || {};
  var CONFIG = window.SITE_CONFIG || {};

  /* ---------- storage (wrapped: may throw in private mode) ---------- */
  function storageGet() {
    try { return window.localStorage.getItem(STORAGE_KEY); } catch (e) { return null; }
  }
  function storageSet(v) {
    try { window.localStorage.setItem(STORAGE_KEY, v); } catch (e) { /* ignore */ }
  }

  /* ---------- LanguageSwitcher ---------- */
  function isLang(v) { return LANGS.indexOf(v) !== -1; }

  function detectLang() {
    var fromUrl = null;
    try { fromUrl = new URLSearchParams(window.location.search).get("lang"); } catch (e) { /* old browser */ }
    if (isLang(fromUrl)) return fromUrl;
    var saved = storageGet();
    if (isLang(saved)) return saved;
    var nav = (navigator.language || "").slice(0, 2).toLowerCase();
    if (isLang(nav)) return nav;
    return DEFAULT_LANG;
  }

  function t(key) {
    var d = DICT[current] || {};
    if (Object.prototype.hasOwnProperty.call(d, key)) return d[key];
    var fallback = DICT[DEFAULT_LANG] || {};
    return Object.prototype.hasOwnProperty.call(fallback, key) ? fallback[key] : key;
  }

  function applyLang(lang) {
    current = isLang(lang) ? lang : DEFAULT_LANG;
    document.documentElement.setAttribute("lang", current);

    var nodes = document.querySelectorAll("[data-i18n]");
    for (var i = 0; i < nodes.length; i++) {
      nodes[i].textContent = t(nodes[i].getAttribute("data-i18n")); // textContent: never innerHTML
    }
    var attrNodes = document.querySelectorAll("[data-i18n-attr]");
    for (var j = 0; j < attrNodes.length; j++) {
      var pairs = attrNodes[j].getAttribute("data-i18n-attr").split(";");
      for (var k = 0; k < pairs.length; k++) {
        var p = pairs[k].split(":");
        if (p.length === 2) attrNodes[j].setAttribute(p[0].trim(), t(p[1].trim()));
      }
    }

    var page = document.body.getAttribute("data-page") || "home";
    document.title = t(page + ".metaTitle");
    var desc = document.querySelector('meta[name="description"]');
    if (desc) desc.setAttribute("content", t("meta.description"));

    var btns = document.querySelectorAll("[data-lang]");
    for (var b = 0; b < btns.length; b++) {
      btns[b].setAttribute("aria-pressed", btns[b].getAttribute("data-lang") === current ? "true" : "false");
    }
    refreshFormErrors();
  }

  function initLangSwitcher() {
    var btns = document.querySelectorAll("[data-lang]");
    for (var i = 0; i < btns.length; i++) {
      btns[i].addEventListener("click", function () {
        var lang = this.getAttribute("data-lang");
        storageSet(lang);
        applyLang(lang);
        // keep ?lang in URL in sync so a shared link opens in the same language
        try {
          var url = new URL(window.location.href);
          if (url.searchParams.has("lang")) {
            url.searchParams.set("lang", lang);
            window.history.replaceState(null, "", url.toString());
          }
        } catch (e) { /* ignore */ }
      });
    }
  }

  /* ---------- NavMenu (mobile burger) ---------- */
  function initNav() {
    var btn = document.querySelector(".menu-btn");
    var nav = document.getElementById("site-nav");
    if (!btn || !nav) return;
    function setOpen(open) {
      btn.setAttribute("aria-expanded", open ? "true" : "false");
      document.body.classList.toggle("nav-open", open);
    }
    btn.addEventListener("click", function () {
      setOpen(btn.getAttribute("aria-expanded") !== "true");
    });
    nav.addEventListener("click", function (e) {
      if (e.target.tagName === "A") setOpen(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && btn.getAttribute("aria-expanded") === "true") {
        setOpen(false);
        btn.focus();
      }
    });

    // highlight current section in nav
    if (!("IntersectionObserver" in window)) return;
    var links = nav.querySelectorAll('a[href^="#"]');
    var map = {};
    for (var i = 0; i < links.length; i++) map[links[i].getAttribute("href").slice(1)] = links[i];
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting && map[en.target.id]) {
          for (var id in map) map[id].removeAttribute("aria-current");
          map[en.target.id].setAttribute("aria-current", "true");
        }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    Object.keys(map).forEach(function (id) {
      var s = document.getElementById(id);
      if (s) io.observe(s);
    });
  }

  /* ---------- ContactLinks (from config, hidden when empty) ---------- */
  var EMAIL_RE = /^[^\s@<>()",;:]+@[^\s@<>()",;:]+\.[A-Za-z]{2,}$/;

  function initContactLinks() {
    var list = document.getElementById("contact-links");
    if (!list) return;
    var items = [
      { label: "Email", href: EMAIL_RE.test(CONFIG.email || "") ? "mailto:" + CONFIG.email : "", text: CONFIG.email },
      { label: "GitHub", href: /^https:\/\/github\.com\//.test(CONFIG.github || "") ? CONFIG.github : "" },
      { label: "LinkedIn", href: /^https:\/\/(www\.)?linkedin\.com\//.test(CONFIG.linkedin || "") ? CONFIG.linkedin : "" }
    ];
    var shown = 0;
    items.forEach(function (it) {
      if (!it.href) return;
      var li = document.createElement("li");
      var a = document.createElement("a");
      a.href = it.href;
      a.textContent = it.label + (it.text ? ": " + it.text : "");
      if (it.href.indexOf("https://") === 0) { a.target = "_blank"; a.rel = "noopener noreferrer"; }
      li.appendChild(a);
      list.appendChild(li);
      shown++;
    });
    if (!shown) {
      var block = document.getElementById("contact-links-block");
      if (block) block.hidden = true;
    }
  }

  /* ---------- ContactForm (validation -> mailto, nothing stored) ---------- */
  var form, fields, status;
  var errorState = {}; // fieldId -> i18n key of current error

  function validateField(id) {
    var el = fields[id];
    var v = el.value.trim();
    var err = "";
    if (!v) err = "err.required";
    else if (id === "f-name" && (v.length < 2 || v.length > 80)) err = "err.nameLen";
    else if (id === "f-email" && (!EMAIL_RE.test(v) || v.length > 254)) err = "err.email";
    else if (id === "f-message" && (v.length < 10 || v.length > 1000)) err = "err.msgLen";
    errorState[id] = err;
    showError(id);
    return !err;
  }

  function showError(id) {
    var el = fields[id];
    var box = document.getElementById(id + "-err");
    var key = errorState[id];
    if (key) {
      el.setAttribute("aria-invalid", "true");
      box.textContent = t(key);
    } else {
      el.removeAttribute("aria-invalid");
      box.textContent = "";
    }
  }

  function refreshFormErrors() {
    if (!fields) return;
    Object.keys(errorState).forEach(showError);
    if (status && status.getAttribute("data-key")) status.textContent = t(status.getAttribute("data-key"));
  }

  function setStatus(key) {
    status.setAttribute("data-key", key);
    status.textContent = t(key);
  }

  function initForm() {
    form = document.getElementById("contact-form");
    if (!form) return;
    status = document.getElementById("form-status");
    fields = {
      "f-name": document.getElementById("f-name"),
      "f-email": document.getElementById("f-email"),
      "f-message": document.getElementById("f-message")
    };
    Object.keys(fields).forEach(function (id) {
      fields[id].addEventListener("blur", function () { if (fields[id].value) validateField(id); });
      fields[id].addEventListener("input", function () { if (errorState[id]) validateField(id); });
    });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var ok = true, firstBad = null;
      Object.keys(fields).forEach(function (id) {
        if (!validateField(id)) { ok = false; if (!firstBad) firstBad = fields[id]; }
      });
      if (!ok) { firstBad.focus(); return; }
      if (!EMAIL_RE.test(CONFIG.email || "")) { setStatus("form.unavailable"); return; }
      var body = fields["f-message"].value.trim() + "\n\n— " + fields["f-name"].value.trim() +
                 " <" + fields["f-email"].value.trim() + ">";
      var href = "mailto:" + CONFIG.email +
                 "?subject=" + encodeURIComponent(t("mail.subject")) +
                 "&body=" + encodeURIComponent(body);
      setStatus("form.ok");
      window.location.href = href;
    });
  }

  /* ---------- Reveal-on-scroll (respects reduced motion) ---------- */
  function initReveal() {
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || !("IntersectionObserver" in window)) return;
    var els = document.querySelectorAll(".reveal");
    document.documentElement.classList.add("js-reveal");
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("is-visible"); io.unobserve(en.target); }
      });
    }, { threshold: 0.12 });
    for (var i = 0; i < els.length; i++) io.observe(els[i]);
  }

  document.addEventListener("DOMContentLoaded", function () {
    initForm();
    initContactLinks();
    initLangSwitcher();
    initNav();
    initReveal();
    applyLang(detectLang());
  });
})();
