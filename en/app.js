/* La Beauté J-Yun · treatment guide & consultation request (EN) */
(function () {
  "use strict";

  /* ---------- header shadow ---------- */
  var header = document.querySelector(".site-header");
  var onScroll = function () {
    if (!header) return;
    header.classList.toggle("is-stuck", window.scrollY > 8);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- reveal on scroll ---------- */
  var reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && reveals.length) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("in"); });
  }

  /* ---------- tabs ---------- */
  var tabs = Array.prototype.slice.call(document.querySelectorAll('[role="tab"]'));
  var panels = tabs.map(function (t) { return document.getElementById(t.getAttribute("aria-controls")); });

  function selectTab(index, focus) {
    tabs.forEach(function (t, i) {
      var on = i === index;
      t.setAttribute("aria-selected", on ? "true" : "false");
      t.tabIndex = on ? 0 : -1;
      if (panels[i]) panels[i].hidden = !on;
    });
    if (focus) tabs[index].focus();
  }

  tabs.forEach(function (tab, i) {
    tab.tabIndex = i === 0 ? 0 : -1;
    tab.addEventListener("click", function () { selectTab(i); });
    tab.addEventListener("keydown", function (e) {
      var next = null;
      if (e.key === "ArrowRight") next = (i + 1) % tabs.length;
      else if (e.key === "ArrowLeft") next = (i - 1 + tabs.length) % tabs.length;
      else if (e.key === "Home") next = 0;
      else if (e.key === "End") next = tabs.length - 1;
      if (next !== null) { e.preventDefault(); selectTab(next, true); }
    });
  });

  /* ---------- consultation form ---------- */
  var form = document.getElementById("consult-form");
  if (!form) return;

  var result = document.getElementById("result");
  var summary = document.getElementById("summary");
  var stateEl = document.getElementById("copy-state");
  var talkBtn = document.getElementById("talk-btn");
  var smsBtn = document.getElementById("sms-btn");
  var copyBtn = document.getElementById("copy-btn");
  var phoneInput = document.getElementById("phone");

  var TALK_URL = "https://talk.naver.com/WQJ9NRV";
  var PHONE = "+821063057845";

  var isIOS =
    /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

  /* phone formatting: Korean mobile numbers get 010-0000-0000,
     anything else (international numbers, messenger IDs) is left as typed */
  phoneInput.addEventListener("input", function () {
    var raw = phoneInput.value;
    var digits = raw.replace(/[^\d]/g, "");
    var koreanShape = !/[^\d\s\-()]/.test(raw) && /^0\d{8,10}$/.test(digits);
    if (!koreanShape) return;
    var out = digits;
    if (digits.length > 7) out = digits.slice(0, 3) + "-" + digits.slice(3, digits.length - 4) + "-" + digits.slice(-4);
    else if (digits.length > 3) out = digits.slice(0, 3) + "-" + digits.slice(3);
    phoneInput.value = out;
  });

  /* min date = today (KST) */
  var dateInput = document.getElementById("date");
  var now = new Date();
  var pad = function (n) { return String(n).padStart(2, "0"); };
  dateInput.min = now.getFullYear() + "-" + pad(now.getMonth() + 1) + "-" + pad(now.getDate());

  var MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  var DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  function labelOf(iso) {
    var p = iso.split("-");
    if (p.length !== 3) return iso;
    var d = new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
    if (isNaN(d.getTime())) return iso;
    return MONTHS[d.getMonth()] + " " + d.getDate() + ", " + d.getFullYear() + " (" + DAYS[d.getDay()] + ")";
  }

  function interests() {
    return Array.prototype.slice
      .call(form.querySelectorAll('input[name="interest"]:checked'))
      .map(function (el) { return el.value; });
  }

  function contactWay() {
    var el = form.querySelector('input[name="contact"]:checked');
    return el ? el.value : "Naver TalkTalk";
  }

  function buildSummary() {
    var lines = ["[La Beauté J-Yun — 1:1 Consultation Request]"];
    lines.push("· Name: " + document.getElementById("name").value.trim());
    lines.push("· Contact: " + phoneInput.value.trim());
    var it = interests();
    lines.push("· Interested in: " + (it.length ? it.join(", ") : "decide at consultation"));
    lines.push("· Preferred date: " + (dateInput.value ? labelOf(dateInput.value) : "flexible"));
    lines.push("· Preferred time: " + (document.getElementById("time").value || "flexible"));
    lines.push("· Preferred contact: " + contactWay());
    var memo = document.getElementById("memo").value.trim();
    lines.push("· Message: " + (memo ? memo : "-"));
    lines.push("");
    lines.push("(Sent from the La Beauté J-Yun English page)");
    return lines.join("\n");
  }

  function autoGrow(el) {
    el.style.height = "auto";
    el.style.height = Math.max(200, el.scrollHeight + 6) + "px";
  }

  function setErr(id, on) {
    var el = document.getElementById(id);
    if (el) el.classList.toggle("has-err", !!on);
  }

  function clearErrors() {
    setErr("f-name", false);
    setErr("f-phone", false);
  }

  function copyText(text) {
    return new Promise(function (resolve, reject) {
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(resolve, function () { fallback(); });
      } else {
        fallback();
      }
      function fallback() {
        var ta = document.createElement("textarea");
        ta.value = text;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.top = "-1000px";
        document.body.appendChild(ta);
        ta.select();
        try {
          document.execCommand("copy") ? resolve() : reject();
        } catch (e) {
          reject(e);
        } finally {
          document.body.removeChild(ta);
        }
      }
    });
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    clearErrors();

    var ok = true;
    if (!document.getElementById("name").value.trim()) { setErr("f-name", true); ok = false; }
    if (phoneInput.value.replace(/[^\d]/g, "").length < 8 && phoneInput.value.trim().length < 5) {
      setErr("f-phone", true); ok = false;
    }
    if (!ok) {
      stateEl.textContent = "";
      var firstErr = form.querySelector(".has-err input");
      if (firstErr) firstErr.focus();
      return;
    }
    if (!document.getElementById("agree").checked) {
      stateEl.textContent = "Please tick the consent box so we can reply to you.";
      stateEl.scrollIntoView({ block: "center", behavior: "smooth" });
      return;
    }

    var text = buildSummary();
    summary.value = text;

    /* SMS link (iOS uses &body=, Android ?body=) */
    smsBtn.href = "sms:" + PHONE + (isIOS ? "&body=" : "?body=") + encodeURIComponent(text);
    talkBtn.href = TALK_URL;

    result.classList.add("show");
    autoGrow(summary);
    stateEl.textContent = "";
    result.scrollIntoView({ block: "center", behavior: "smooth" });

    copyText(text).then(
      function () { stateEl.textContent = "Summary copied. Paste it into Naver TalkTalk or a text message."; },
      function () { stateEl.textContent = "If copying is blocked, press and hold the box above to copy it yourself."; }
    );
  });

  copyBtn.addEventListener("click", function () {
    copyText(summary.value || buildSummary()).then(
      function () { stateEl.textContent = "Summary copied."; },
      function () { stateEl.textContent = "If copying is blocked, press and hold the box above to copy it yourself."; }
    );
  });

  talkBtn.addEventListener("click", function () {
    copyText(summary.value || buildSummary()).then(function () {
      stateEl.textContent = "Summary copied. Paste it into the TalkTalk chat that opens.";
    }, function () {});
  });

  /* keep the summary fresh if fields change after it was built */
  ["name", "phone", "date", "time", "memo"].forEach(function (id) {
    var el = document.getElementById(id);
    if (el) el.addEventListener("change", function () {
      if (result.classList.contains("show")) { summary.value = buildSummary(); autoGrow(summary); }
    });
  });
  form.querySelectorAll('input[name="interest"], input[name="contact"]').forEach(function (el) {
    el.addEventListener("change", function () {
      if (result.classList.contains("show")) { summary.value = buildSummary(); autoGrow(summary); }
    });
  });
})();
