/* 경주 우두머리 결두피문신 GSMP · 상담지 */
(function () {
  "use strict";

  var header = document.querySelector(".site-header");
  var onScroll = function () {
    if (header) header.classList.toggle("is-stuck", window.scrollY > 8);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* reveal */
  var reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && reveals.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.06 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("in"); });
  }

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
  var isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

  phoneInput.addEventListener("input", function () {
    var d = phoneInput.value.replace(/[^\d]/g, "").slice(0, 11);
    var out = d;
    if (d.length > 7) out = d.slice(0, 3) + "-" + d.slice(3, d.length - 4) + "-" + d.slice(-4);
    else if (d.length > 3) out = d.slice(0, 3) + "-" + d.slice(3);
    phoneInput.value = out;
  });

  function vals(name) {
    return Array.prototype.slice.call(form.querySelectorAll('input[name="' + name + '"]:checked'))
      .map(function (el) { return el.value; });
  }

  function one(name, fallback) {
    var v = vals(name);
    return v.length ? v[0] : fallback;
  }

  function buildSummary() {
    var lines = ["[경주 우두머리 결두피문신 상담 신청]"];
    lines.push("· 이름: " + document.getElementById("name").value.trim());
    lines.push("· 연락처: " + phoneInput.value.trim());
    var area = vals("area");
    lines.push("· 고민 부위: " + (area.length ? area.join(", ") : "상담 후 결정"));
    lines.push("· 상담 방식: " + one("way", "방문 무료상담"));
    lines.push("· 희망 요일: " + (document.getElementById("day").value || "미정"));
    lines.push("· 희망 시간대: " + (document.getElementById("time").value || "미정"));
    lines.push("· 선호 연락: " + one("contact", "카톡(톡톡)"));
    var memo = document.getElementById("memo").value.trim();
    lines.push("· 문의 내용: " + (memo ? memo : "-"));
    lines.push("");
    lines.push("(경주 우두머리 GSMP 웹페이지 상담 신청서)");
    return lines.join("\n");
  }

  function autoGrow(el) {
    el.style.height = "auto";
    el.style.height = Math.max(200, el.scrollHeight + 2) + "px";
  }

  function setErr(id, on) {
    var el = document.getElementById(id);
    if (el) el.classList.toggle("has-err", !!on);
  }

  function copyText(text) {
    return new Promise(function (resolve, reject) {
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(resolve, fallback);
      } else { fallback(); }
      function fallback() {
        var ta = document.createElement("textarea");
        ta.value = text; ta.setAttribute("readonly", "");
        ta.style.position = "fixed"; ta.style.top = "-1000px";
        document.body.appendChild(ta); ta.select();
        try { document.execCommand("copy") ? resolve() : reject(); }
        catch (e) { reject(e); }
        finally { document.body.removeChild(ta); }
      }
    });
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    setErr("f-name", false); setErr("f-phone", false);

    var ok = true;
    if (!document.getElementById("name").value.trim()) { setErr("f-name", true); ok = false; }
    if (phoneInput.value.replace(/[^\d]/g, "").length < 9) { setErr("f-phone", true); ok = false; }

    if (!document.getElementById("agree").checked) {
      stateEl.textContent = "상담을 위해 개인정보 수집 동의에 체크해 주세요.";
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
    autoGrow(summary);
    smsBtn.href = "sms:" + PHONE + (isIOS ? "&body=" : "?body=") + encodeURIComponent(text);
    talkBtn.href = TALK_URL;

    result.classList.add("show");
    result.scrollIntoView({ block: "center", behavior: "smooth" });

    copyText(text).then(
      function () {
        stateEl.textContent = one("way", "") === "사진 상담(톡톡)"
          ? "요약이 복사되었습니다. 톡톡 창에 붙여넣고, 두피 사진도 함께 보내 주세요."
          : "요약이 복사되었습니다. 톡톡이나 문자에 붙여넣어 주세요.";
      },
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

  ["name", "phone", "day", "time", "memo"].forEach(function (id) {
    var el = document.getElementById(id);
    if (el) el.addEventListener("change", function () {
      if (result.classList.contains("show")) { summary.value = buildSummary(); autoGrow(summary); }
    });
  });
  form.querySelectorAll('input[name="area"], input[name="way"], input[name="contact"]').forEach(function (el) {
    el.addEventListener("change", function () {
      if (result.classList.contains("show")) { summary.value = buildSummary(); autoGrow(summary); }
    });
  });
})();
