/* Survey engine – đọc nội dung từ config.js, không cần sửa file này. */
(function () {
  "use strict";
  var S = window.SURVEY;
  if (!S) {
    document.getElementById("app").textContent =
      "Không tải được nội dung khảo sát: file config.js đang bị lỗi cú pháp (thường do thiếu dấu ngoặc kép \" hoặc dấu phẩy). Hãy kiểm tra lại lần sửa gần nhất.";
    document.getElementById("nav").style.display = "none";
    return;
  }
  var KEY = "srv_" + S.id;
  var QKEY = KEY + "_queue";
  var app = document.getElementById("app");
  var btnNext = document.getElementById("btn-next");
  var btnBack = document.getElementById("btn-back");
  var nav = document.getElementById("nav");

  /* ---------- steps ---------- */
  var steps = [{ t: "intro" }];
  if (S.respondent && S.respondent.length) steps.push({ t: "respondent" });
  S.sections.forEach(function (sec) {
    sec.products.forEach(function (p, i) { steps.push({ t: "product", sec: sec, p: p, i: i }); });
    if (sec.rank) steps.push({ t: "rank", sec: sec });
  });
  steps.push({ t: "done" });

  /* ---------- state ---------- */
  function fresh() {
    return { rid: uid(), startedAt: new Date().toISOString(), step: 0, a: {} };
  }
  var st = load(KEY) || fresh();

  function uid() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  }
  function load(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }
  function save() { localStorage.setItem(KEY, JSON.stringify(st)); }

  /* ---------- tiny DOM helper (textContent only) ---------- */
  function el(tag, attrs, kids) {
    var n = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      if (k === "text") n.textContent = attrs[k];
      else if (k === "cls") n.className = attrs[k];
      else if (k === "on") n.addEventListener("click", attrs[k]);
      else n.setAttribute(k, attrs[k]);
    });
    (kids || []).forEach(function (c) { if (c) n.appendChild(c); });
    return n;
  }
  function toast(msg) {
    var t = document.getElementById("toast");
    t.textContent = msg; t.classList.add("show");
    clearTimeout(toast._t); toast._t = setTimeout(function () { t.classList.remove("show"); }, 2600);
  }

  /* ---------- question widgets ---------- */
  function scaleQ(key, q, label) {
    var row = el("div", { cls: "scale" });
    for (var v = q.min; v <= q.max; v++) (function (v) {
      row.appendChild(el("button", {
        type: "button", text: String(v), cls: st.a[key] === v ? "on" : "",
        on: function () { st.a[key] = v; save(); render(); }
      }));
    })(v);
    return el("div", { cls: "card" }, [
      el("p", { cls: "q", text: label }), row,
      el("div", { cls: "anchors" }, [el("span", { text: q.lowLabel || "" }), el("span", { text: q.highLabel || "" })])
    ]);
  }
  function singleQ(key, q, label) {
    var box = el("div", { cls: "opts" });
    q.options.forEach(function (o) {
      box.appendChild(el("button", {
        type: "button", text: o, cls: st.a[key] === o ? "on" : "",
        on: function () { st.a[key] = o; save(); render(); }
      }));
    });
    return el("div", { cls: "card" }, [el("p", { cls: "q", text: label }), box]);
  }
  function textQ(key, q) {
    var inp = el("input", { type: "text", autocomplete: "off" });
    inp.value = st.a[key] || "";
    inp.addEventListener("input", function () { st.a[key] = inp.value; save(); updateNav(); });
    return el("div", { cls: "card" }, [el("label", { cls: "f", text: q.label }), inp]);
  }
  function fill(s, p) { return s.replace(/\{name\}/g, p.name); }

  /* ---------- validity ---------- */
  function valid(s) {
    if (s.t === "respondent") return S.respondent.every(function (f) {
      return !f.required || (st.a[f.key] && String(st.a[f.key]).trim());
    });
    if (s.t === "product") return S.productQuestions.every(function (q) {
      return st.a[s.p.code + "_" + q.key] != null;
    });
    if (s.t === "rank") return rankOf(s.sec).length === s.sec.rank.top;
    return true;
  }
  function rankOf(sec) {
    var r = [];
    for (var i = 1; i <= sec.rank.top; i++) if (st.a[sec.id + "_rank" + i]) r.push(st.a[sec.id + "_rank" + i]);
    return r;
  }
  function setRank(sec, list) {
    for (var i = 1; i <= sec.rank.top; i++) {
      if (list[i - 1]) st.a[sec.id + "_rank" + i] = list[i - 1]; else delete st.a[sec.id + "_rank" + i];
    }
    save();
  }

  /* ---------- screens ---------- */
  function render() {
    var s = steps[st.step];
    app.textContent = "";
    document.getElementById("hdr-title").textContent = S.title;
    var total = steps.length - 1;
    document.getElementById("bar").style.width = Math.round((st.step / total) * 100) + "%";
    document.getElementById("hdr-step").textContent = st.step > 0 && s.t !== "done" ? st.step + "/" + (total - 1) : "";

    if (s.t === "intro") {
      app.appendChild(el("div", { cls: "card" }, [
        el("span", { cls: "sec", text: S.subtitle || "" }),
        el("h1", { text: S.title }),
        el("p", { cls: "sub", text: S.intro || "" }),
        queueNote()
      ]));
    } else if (s.t === "respondent") {
      app.appendChild(el("h2", { text: "Thông tin của bạn" }));
      S.respondent.forEach(function (f) {
        var lbl = f.label + (f.required ? " *" : "");
        app.appendChild(f.type === "single" ? singleQ(f.key, f, lbl) : textQ(f.key, { label: lbl }));
      });
    } else if (s.t === "product") {
      var p = s.p;
      app.appendChild(el("div", { cls: "card" }, [
        el("span", { cls: "sec", text: s.sec.title + " · " + (s.i + 1) + "/" + s.sec.products.length }),
        el("h2", { text: p.name }),
        el("div", { cls: "imgs" }, [
          p.img ? el("img", { src: "images/" + p.img, alt: p.name, loading: "lazy" }) : null,
          p.pack ? el("img", { src: "images/" + p.pack, alt: "Bao bì " + p.name, loading: "lazy" }) : null
        ])
      ]));
      S.productQuestions.forEach(function (q) {
        var key = p.code + "_" + q.key, label = fill(q.label, p);
        app.appendChild(q.type === "scale" ? scaleQ(key, q, label) : q.type === "single" ? singleQ(key, q, label) : textQ(key, { label: label }));
      });
    } else if (s.t === "rank") {
      var sec = s.sec, cur = rankOf(sec);
      var grid = el("div", { cls: "ranklist" });
      sec.products.forEach(function (p) {
        var label = p.short || p.name, pos = cur.indexOf(label);
        grid.appendChild(el("button", {
          type: "button", cls: pos >= 0 ? "on" : "",
          on: function () {
            var list = rankOf(sec), i = list.indexOf(label);
            if (i >= 0) list.splice(i, 1);
            else if (list.length < sec.rank.top) list.push(label);
            else { toast("Đã chọn đủ " + sec.rank.top + " vị. Chạm vị đã chọn để bỏ."); return; }
            setRank(sec, list); render();
          }
        }, [
          p.pack ? el("img", { src: "images/" + p.pack, alt: "" }) : null,
          el("span", { text: label }),
          pos >= 0 ? el("span", { cls: "badge", text: String(pos + 1) }) : null
        ]));
      });
      app.appendChild(el("div", { cls: "card" }, [
        el("span", { cls: "sec", text: sec.title }),
        el("p", { cls: "q", text: sec.rank.label }),
        el("p", { cls: "picked", text: (sec.rank.hint || "") + " Đã chọn " + cur.length + "/" + sec.rank.top + "." }),
        grid
      ]));
    } else if (s.t === "done") {
      app.appendChild(el("div", { cls: "card done" }, [
        el("div", { cls: "big", text: "✓" }),
        el("h2", { text: S.thankYou }),
        el("p", { cls: "note", id: "send-status", text: "" }),
        el("button", { cls: "btn primary", type: "button", text: "Làm khảo sát mới", on: function () { st = fresh(); save(); render(); } })
      ]));
      showQueueStatus();
    }
    updateNav();
    window.scrollTo(0, 0);
  }

  function queueNote() {
    var q = load(QKEY) || [];
    return q.length ? el("p", { cls: "note", text: q.length + " phiếu đang chờ gửi (sẽ tự gửi khi có mạng)." }) : null;
  }

  function updateNav() {
    var s = steps[st.step];
    nav.classList.toggle("hidden", s.t === "done");
    btnBack.classList.toggle("hidden", st.step === 0);
    var last = st.step === steps.length - 2;
    btnNext.textContent = s.t === "intro" ? "Bắt đầu →" : last ? "Gửi khảo sát ✓" : "Tiếp tục →";
    btnNext.classList.toggle("red", last);
    btnNext.disabled = !valid(s);
  }

  btnBack.addEventListener("click", function () { if (st.step > 0) { st.step--; save(); render(); } });
  btnNext.addEventListener("click", function () {
    if (!valid(steps[st.step])) return;
    if (st.step === steps.length - 2) submit();
    st.step++; save(); render();
  });

  /* ---------- submit + offline queue ---------- */
  function submit() {
    var payload = {
      surveyId: S.id, respondentId: st.rid, startedAt: st.startedAt,
      submittedAt: new Date().toISOString(),
      durationSec: Math.round((Date.now() - Date.parse(st.startedAt)) / 1000),
      answers: st.a
    };
    var q = load(QKEY) || [];
    q.push(payload);
    localStorage.setItem(QKEY, JSON.stringify(q));
    flush();
  }

  var flushing = false;
  function flush() {
    var q = load(QKEY) || [];
    if (!q.length || flushing) return showQueueStatus();
    if (!S.submitUrl) { showQueueStatus(); return; }
    if (!navigator.onLine) return showQueueStatus();
    flushing = true;
    var item = q[0];
    fetch(S.submitUrl, {
      method: "POST", mode: "no-cors",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(item)
    }).then(function () {
      var cur = load(QKEY) || [];
      cur = cur.filter(function (x) { return x.respondentId !== item.respondentId; });
      localStorage.setItem(QKEY, JSON.stringify(cur));
      flushing = false;
      if (cur.length) flush(); else showQueueStatus();
    }).catch(function () { flushing = false; showQueueStatus(); });
  }
  function showQueueStatus() {
    var n = document.getElementById("send-status");
    if (!n) return;
    var q = load(QKEY) || [];
    if (!S.submitUrl) n.textContent = "Chế độ thử: chưa cấu hình nơi nhận dữ liệu, phiếu được lưu tạm trên máy.";
    else if (q.length) n.textContent = "Chưa có mạng, phiếu đã lưu trên máy và sẽ tự gửi khi có mạng.";
    else n.textContent = "Đã gửi thành công.";
  }
  window.addEventListener("online", flush);

  /* ---------- go ---------- */
  if (st.step >= steps.length) st.step = 0;
  render();
  flush();
})();
