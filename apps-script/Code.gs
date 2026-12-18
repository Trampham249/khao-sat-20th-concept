/**
 * Google Apps Script – nhận dữ liệu khảo sát và ghi vào Google Sheets.
 * Cách dùng: xem README.md (mục "Nối Google Sheets").
 *  - Sheet "Data": mỗi phiếu 1 dòng, cột tự thêm theo câu hỏi.
 *  - Menu "Khảo sát > Cập nhật báo cáo": tạo/cập nhật sheet "Báo cáo".
 */
var DATA_SHEET = "Data";
var REPORT_SHEET = "Báo cáo";
var BASE_COLS = ["submittedAt", "surveyId", "respondentId", "startedAt", "durationSec"];

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var p = JSON.parse(e.postData.contents);
    var sh = getSheet_(DATA_SHEET);
    var headers = sh.getLastColumn() ? sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0] : [];
    if (!headers.length) { headers = BASE_COLS.slice(); }
    // chống gửi trùng
    if (sh.getLastRow() > 1) {
      var idCol = headers.indexOf("respondentId") + 1;
      var ids = sh.getRange(2, idCol, sh.getLastRow() - 1, 1).getValues().map(function (r) { return r[0]; });
      if (ids.indexOf(p.respondentId) >= 0) return out_({ ok: true, duplicate: true });
    }
    var flat = { submittedAt: new Date(), surveyId: p.surveyId, respondentId: p.respondentId,
                 startedAt: p.startedAt, durationSec: p.durationSec };
    Object.keys(p.answers || {}).forEach(function (k) { flat[k] = p.answers[k]; });
    Object.keys(flat).forEach(function (k) { if (headers.indexOf(k) < 0) headers.push(k); });
    sh.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight("bold");
    sh.appendRow(headers.map(function (h) { return flat[h] === undefined ? "" : flat[h]; }));
    return out_({ ok: true });
  } finally {
    lock.releaseLock();
  }
}

function doGet() { return out_({ ok: true, msg: "Survey endpoint is running" }); }

function out_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
function getSheet_(name) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  return ss.getSheetByName(name) || ss.insertSheet(name);
}

function onOpen() {
  SpreadsheetApp.getUi().createMenu("Khảo sát").addItem("Cập nhật báo cáo", "buildReport").addToUi();
}

/**
 * Báo cáo tổng hợp theo từng vị:
 * Số phiếu · Điểm thích TB (1–9) · % Top-3 box (7–9) · % Bottom-3 (1–3)
 * · % Chưa từng ăn · % Mua thường xuyên/thỉnh thoảng · Số lần vào Top 5 · Số lần hạng 1
 */
function buildReport() {
  var data = getSheet_(DATA_SHEET);
  if (data.getLastRow() < 2) { SpreadsheetApp.getUi().alert("Chưa có dữ liệu."); return; }
  var values = data.getDataRange().getValues();
  var h = values[0], rows = values.slice(1);
  var codes = h.filter(function (c) { return /_like$/.test(c); }).map(function (c) { return c.replace(/_like$/, ""); });
  var rankCols = h.map(function (c, i) { return /_rank\d+$/.test(c) ? i : -1; }).filter(function (i) { return i >= 0; });
  var names = (typeof FLAVOR_NAMES !== "undefined") ? FLAVOR_NAMES : {};

  var out = [["Mã", "Hương vị", "Số phiếu", "Điểm thích TB", "% Thích (7–9)", "% Không thích (1–3)",
              "% Chưa từng ăn", "% Có mua (thỉnh thoảng + thường xuyên)", "Số lần vào Top 5", "Số lần hạng 1"]];
  codes.forEach(function (code) {
    var li = h.indexOf(code + "_like"), ti = h.indexOf(code + "_tried");
    var likes = rows.map(function (r) { return Number(r[li]); }).filter(function (v) { return v > 0; });
    var n = likes.length;
    var sum = likes.reduce(function (a, b) { return a + b; }, 0);
    var top = likes.filter(function (v) { return v >= 7; }).length;
    var bot = likes.filter(function (v) { return v <= 3; }).length;
    var tried = ti >= 0 ? rows.map(function (r) { return String(r[ti]); }) : [];
    var never = tried.filter(function (v) { return v === "Chưa từng ăn"; }).length;
    var buy = tried.filter(function (v) { return v === "Thỉnh thoảng có mua" || v === "Mua thường xuyên"; }).length;
    var nm = names[code] || code;
    var inTop = 0, first = 0;
    rows.forEach(function (r) {
      rankCols.forEach(function (ci) {
        if (String(r[ci]) === nm) { inTop++; if (/_rank1$/.test(h[ci])) first++; }
      });
    });
    out.push([code, nm, n, n ? sum / n : "", n ? top / n : "", n ? bot / n : "",
              n ? never / n : "", n ? buy / n : "", inTop, first]);
  });

  var rep = getSheet_(REPORT_SHEET);
  rep.clear();
  rep.getRange(1, 1).setValue("Cập nhật lúc " + new Date().toLocaleString("vi-VN") + " · Tổng số phiếu: " + rows.length)
     .setFontStyle("italic");
  rep.getRange(3, 1, out.length, out[0].length).setValues(out);
  rep.getRange(3, 1, 1, out[0].length).setFontWeight("bold").setBackground("#d71920").setFontColor("#ffffff").setWrap(true);
  rep.getRange(4, 4, out.length - 1, 1).setNumberFormat("0.00");
  rep.getRange(4, 5, out.length - 1, 4).setNumberFormat("0%");
  rep.setFrozenRows(3);
  rep.autoResizeColumns(1, 2);
  // tô màu điểm thích TB
  var rule = SpreadsheetApp.newConditionalFormatRule().setGradientMaxpoint("#57bb8a")
      .setGradientMidpointWithValue("#ffffff", SpreadsheetApp.InterpolationType.NUMBER, "5")
      .setGradientMinpoint("#e67c73").setRanges([rep.getRange(4, 4, out.length - 1, 1)]).build();
  rep.setConditionalFormatRules([rule]);
}

/* Tên vị dùng trong báo cáo – phải khớp trường "short" trong config.js */
var FLAVOR_NAMES = {
  O01: "Vị khoai tây tự nhiên", O02: "Vị tảo biển", O03: "Vị kim chi", O04: "Vị phô mai trứng muối",
  O05: "Vị cua sốt Singapore", O06: "Vị xốt Mayo kiểu Hàn Quốc", O07: "Vị bơ mật ong", O08: "Vị sườn nướng tảng",
  O09: "Vị tảo đậm", O10: "Vị tôm hùm cháy tỏi", O11: "Vị kem chua hành", O12: "Vị xoài lắc muối ớt",
  O13: "Vị phô mai kiểu Pháp", O14: "Vị cơm tấm sườn trứng", O15: "Vị thịt trâu gác bếp", O16: "Vị mực nướng cay",
  S01: "Vị bò bít tết New York", S02: "Vị gà Teriyaki Osaka", S03: "Vị Double cheese", S04: "Vị tảo nướng",
  S05: "Vị mật ong bơ tỏi", S06: "Vị pizza", S07: "Vị phô mai cay", S08: "Vị lẩu thái Tomyum",
  S09: "Vị Tacos bò bằm", S10: "Vị khô bò xé sợi"
};
