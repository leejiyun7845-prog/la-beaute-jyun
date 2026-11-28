/* 라보떼 제이윤 · 시술 안내 & 상담 신청 */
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

  /* ---------- consult form ---------- */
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

  /* phone formatting */
  phoneInput.addEventListener("input", function () {
    var d = phoneInput.value.replace(/[^\d]/g, "").slice(0, 11);
    var out = d;
    if (d.length > 7) out = d.slice(0, 3) + "-" + d.slice(3, d.length - 4) + "-" + d.slice(-4);
    else if (d.length > 3) out = d.slice(0, 3) + "-" + d.slice(3);
    phoneInput.value = out;
  });

  /* min date = today (KST) */
  var dateInput = document.getElementById("date");
  var now = new Date();
  var pad = function (n) { return String(n).padStart(2, "0"); };
  dateInput.min = now.getFullYear() + "-" + pad(now.getMonth() + 1) + "-" + pad(now.getDate());

  function weekdayOf(iso) {
    var p = iso.split("-");
    if (p.length !== 3) return "";
    var d = new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]));
    if (isNaN(d.getTime())) return "";
    return "(" + "일월화수목금토".charAt(d.getDay()) + ")";
  }

  function labelOf(iso) {
    var p = iso.split("-");
    if (p.length !== 3) return iso;
    return Number(p[0]) + "년 " + Number(p[1]) + "월 " + Number(p[2]) + "일 " + weekdayOf(iso);
  }

  function interests() {
    return Array.prototype.slice
      .call(form.querySelectorAll('input[name="interest"]:checked'))
      .map(function (el) { return el.value; });
  }

  function contactWay() {
    var el = form.querySelector('input[name="contact"]:checked');
    return el ? el.value : "카톡(톡톡)";
  }

  function buildSummary() {
    var lines = ["[라보떼 제이윤 1:1 상담 신청]"];
    lines.push("· 이름: " + document.getElementById("name").value.trim());
    lines.push("· 연락처: " + phoneInput.value.trim());
    var it = interests();
    lines.push("· 관심 시술: " + (it.length ? it.join(", ") : "상담 후 결정"));
    lines.push("· 희망 날짜: " + (dateInput.value ? labelOf(dateInput.value) : "미정"));
    lines.push("· 희망 시간대: " + (document.getElementById("time").value || "미정"));
    lines.push("· 선호 연락: " + contactWay());
    var memo = document.getElementById("memo").value.trim();
    lines.push("· 문의 내용: " + (memo ? memo : "-"));
    lines.push("");
    lines.push("(라보떼 제이윤 웹페이지 상담 신청서)");
    return lines.join("\n");
  }

  function autoGrow(el) {
    el.style.height = "auto";
    el.style.height = Math.max(190, el.scrollHeight + 2) + "px";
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
    if (phoneInput.value.replace(/[^\d]/g, "").length < 9) { setErr("f-phone", true); ok = false; }
    if (!document.getElementById("agree").checked) {
      ok = false;
      stateEl.textContent = "상담을 위해 개인정보 수집 동의에 체크해 주세요.";
      stateEl.scrollIntoView({ block: "center", behavior: "smooth" });
      return;
    }
    if (!ok) {
      stateEl.textContent = "";
      var firstErr = form.querySelector(".has-err input");
      if (firstErr) firstErr.focus();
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
      function () { stateEl.textContent = "요약이 복사되었습니다. 톡톡이나 문자에 붙여넣어 주세요."; },
      function () { stateEl.textContent = "복사가 안 되면 위 칸을 길게 눌러 직접 복사해 주세요."; }
    );
  });

  copyBtn.addEventListener("click", function () {
    copyText(summary.value || buildSummary()).then(
      function () { stateEl.textContent = "요약이 복사되었습니다."; },
      function () { stateEl.textContent = "복사가 안 되면 위 칸을 길게 눌러 직접 복사해 주세요."; }
    );
  });

  talkBtn.addEventListener("click", function () {
    copyText(summary.value || buildSummary()).then(function () {
      stateEl.textContent = "요약을 복사했습니다. 열린 톡톡 창에 붙여넣어 주세요.";
    }, function () {});
  });

  /* keep the summary fresh if the user edits fields after building it */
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
