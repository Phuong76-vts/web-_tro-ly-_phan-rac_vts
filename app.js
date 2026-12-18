/* =====================================================================
   GREEN AI – MÃ CHÍNH
   Các phần: 1) Tiện ích  2) Thống kê  3) Giao diện kết quả
             4) Tải mô hình  5) Camera  6) Dự đoán và ghi nhận  7) Khởi động
   Mọi cài đặt (đường dẫn mô hình, ngưỡng, nhãn, hướng dẫn) nằm trong config.js
   ===================================================================== */
(function () {
  "use strict";

  var CFG = window.GREEN_AI_CONFIG;
  var STORAGE_KEY = "greenai_stats_v1";

  function $(id) { return document.getElementById(id); }

  /* ---------------------------------------------------------------
     1) TIỆN ÍCH
     --------------------------------------------------------------- */

  // Chuẩn hóa tên: bỏ dấu, chữ thường, bỏ ký tự đặc biệt ("Rác Hữu cơ" -> "rachuuco")
  function norm(text) {
    return String(text || "")
      .toLowerCase()
      .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
      .replace(/đ/g, "d")
      .replace(/[^a-z0-9]/g, "");
  }

  // Xác định tên lớp trong Teachable Machine thuộc nhóm nào
  function resolveClass(label) {
    var n = norm(label);
    var i, key, j, aliases;

    for (i = 0; i < CFG.BACKGROUND_ALIASES.length; i++) {
      if (n === norm(CFG.BACKGROUND_ALIASES[i])) return { type: "background" };
    }
    for (key in CFG.CLASSES) {
      if (!Object.prototype.hasOwnProperty.call(CFG.CLASSES, key)) continue;
      aliases = CFG.CLASSES[key].aliases;
      for (j = 0; j < aliases.length; j++) {
        if (n.indexOf(norm(aliases[j])) !== -1) return { type: "waste", key: key };
      }
    }
    return { type: "unknown" };
  }

  function pct(x) { return (x * 100).toFixed(1) + "%"; }

  function setStatus(msg, kind) {
    var el = $("model-status");
    el.textContent = msg;
    el.className = "status" + (kind ? " " + kind : "");
  }

  /* ---------------------------------------------------------------
     2) THỐNG KÊ (lưu trên thiết bị bằng localStorage)
     --------------------------------------------------------------- */
  var stats = { nhua: 0, giay: 0, huuco: 0 };
  var history = []; // các lần ghi nhận gần đây (chỉ giữ trong phiên làm việc)

  function loadStats() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        var obj = JSON.parse(raw);
        for (var k in stats) {
          if (typeof obj[k] === "number") stats[k] = obj[k];
        }
      }
    } catch (e) { /* trình duyệt chặn lưu trữ: bỏ qua */ }
  }

  function saveStats() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(stats)); } catch (e) { /* bỏ qua */ }
  }

  function renderStats() {
    var total = 0, k;
    for (k in stats) total += stats[k];
    $("stat-total").textContent = total;

    var html = "";
    for (k in CFG.CLASSES) {
      var c = CFG.CLASSES[k];
      var share = total ? (stats[k] / total) * 100 : 0;
      html += "<tr>" +
        "<td>" + c.icon + " " + c.name + "</td>" +
        "<td class='num'>" + stats[k] + "</td>" +
        "<td>" + share.toFixed(0) + "%</td>" +
        "<td class='col-bar'><div class='bar-track'><div class='bar-fill' style='width:" +
        share.toFixed(0) + "%;background:" + c.color + "'></div></div></td>" +
        "</tr>";
    }
    $("stats-body").innerHTML = html;

    var ul = $("history");
    if (!history.length) {
      ul.innerHTML = "<li class='muted'>Chưa có lần nhận diện nào.</li>";
    } else {
      ul.innerHTML = history.map(function (h) {
        return "<li><span>" + h.icon + " " + h.name + "</span><span class='muted'>" +
               h.conf + " · " + h.time + "</span></li>";
      }).join("");
    }
  }

  function addRecord(key, confidence) {
    stats[key] += 1;
    saveStats();
    var c = CFG.CLASSES[key];
    history.unshift({
      icon: c.icon,
      name: c.name,
      conf: pct(confidence),
      time: new Date().toLocaleTimeString("vi-VN")
    });
    if (history.length > 8) history.pop();
    renderStats();
  }

  /* ---------------------------------------------------------------
     3) GIAO DIỆN KẾT QUẢ
     --------------------------------------------------------------- */
  var probRows = {}; // className -> {fill, val}

  function buildProbRows(labels) {
    var box = $("prob-list");
    box.innerHTML = "";
    probRows = {};
    labels.forEach(function (label) {
      var info = resolveClass(label);
      var color = "#9aa8a0";
      var text = label;
      if (info.type === "waste") { color = CFG.CLASSES[info.key].color; text = CFG.CLASSES[info.key].name; }
      if (info.type === "background") { text = "Không có rác"; }

      var row = document.createElement("div");
      row.className = "prob-row";
      row.innerHTML = "<span></span><div class='prob-track'><div class='prob-fill'></div></div><span class='prob-val'>0%</span>";
      row.children[0].textContent = text;
      var fill = row.querySelector(".prob-fill");
      fill.style.background = color;
      box.appendChild(row);
      probRows[label] = { fill: fill, val: row.querySelector(".prob-val") };
    });
  }

  function updateProbRows(preds) {
    preds.forEach(function (p) {
      var r = probRows[p.className];
      if (!r) return;
      r.fill.style.width = (p.probability * 100).toFixed(0) + "%";
      r.val.textContent = (p.probability * 100).toFixed(0) + "%";
    });
  }

  function showGuide(key) {
    var box = $("guide-box");
    if (!key) { box.hidden = true; return; }
    var c = CFG.CLASSES[key];
    $("guide-bin").textContent = "🗑️ Bỏ vào: " + c.bin;
    $("guide-list").innerHTML = c.tips.map(function (t) { return "<li>" + t + "</li>"; }).join("");
    box.hidden = false;
  }

  function showResult(state, icon, name, confText, confValue, color) {
    var main = $("result-main");
    main.setAttribute("data-state", state);
    $("result-icon").textContent = icon;
    $("result-name").textContent = name;
    $("result-conf").textContent = confText;
    var fill = $("conf-meter-fill");
    fill.style.width = (confValue * 100).toFixed(0) + "%";
    fill.style.background = color || "#2fa75f";
  }

  function setProgress(ratio) {
    $("progress-bar").style.width = Math.max(0, Math.min(1, ratio)) * 100 + "%";
  }

  // Hiển thị kết quả và trả về {key, accepted}
  function presentPredictions(preds) {
    var sorted = preds.slice().sort(function (a, b) { return b.probability - a.probability; });
    var top = sorted[0];
    var info = resolveClass(top.className);
    updateProbRows(preds);

    if (info.type === "background") {
      showResult("idle", "🌱", "Chưa thấy rác", "Hãy đưa vật cần phân loại vào khung hình", top.probability, "#8fd9ab");
      showGuide(null);
      return { key: null, accepted: false, confidence: top.probability };
    }

    if (info.type === "unknown") {
      showResult("unknown", "❓", "Nhãn “" + top.className + "” chưa khớp",
        "Kiểm tra tên lớp trong Teachable Machine hoặc mục aliases trong config.js", top.probability, "#d9534f");
      showGuide(null);
      return { key: null, accepted: false, confidence: top.probability };
    }

    var c = CFG.CLASSES[info.key];
    var ok = top.probability >= CFG.CONFIDENCE_THRESHOLD;
    if (ok) {
      showResult("waste", c.icon, c.name, "Độ tin cậy: " + pct(top.probability), top.probability, c.color);
      showGuide(info.key);
    } else {
      showResult("low", c.icon, c.name + " (?)",
        "Độ tin cậy thấp: " + pct(top.probability) + " – hãy xoay vật, tăng ánh sáng hoặc đưa lại gần hơn",
        top.probability, "#f2994a");
      showGuide(null);
    }
    return { key: info.key, accepted: ok, confidence: top.probability };
  }

  function renderGuideCards() {
    var html = "";
    for (var k in CFG.CLASSES) {
      var c = CFG.CLASSES[k];
      html += "<article class='card guide-card'>" +
        "<div class='big-icon'>" + c.icon + "</div>" +
        "<h4>" + c.name + "</h4>" +
        "<span class='tag' style='background:" + c.color + "'>" + c.bin + "</span>" +
        "<ul>" + c.tips.map(function (t) { return "<li>" + t + "</li>"; }).join("") + "</ul>" +
        "</article>";
    }
    $("guide-cards").innerHTML = html;
  }

  /* ---------------------------------------------------------------
     4) TẢI MÔ HÌNH TEACHABLE MACHINE (chạy trong trình duyệt, không API key)
     --------------------------------------------------------------- */
  var model = null;

  async function loadModel() {
    if (typeof tmImage === "undefined") {
      throw new Error("Không tải được thư viện Teachable Machine. Kiểm tra kết nối Internet rồi tải lại trang.");
    }
    var base = CFG.MODEL_URL;
    if (!base) throw new Error("Chưa khai báo MODEL_URL trong config.js.");
    if (base.charAt(base.length - 1) !== "/") base += "/";

    model = await tmImage.load(base + "model.json", base + "metadata.json");
    var labels = model.getClassLabels();
    buildProbRows(labels);

    // Kiểm tra các nhóm có đủ lớp tương ứng không
    var found = {};
    labels.forEach(function (l) {
      var info = resolveClass(l);
      if (info.type === "waste") found[info.key] = true;
    });
    var missing = Object.keys(CFG.CLASSES).filter(function (k) { return !found[k]; });
    var msg = "✅ Mô hình sẵn sàng. Các lớp: " + labels.join(", ") + ".";
    if (missing.length) {
      msg += " ⚠️ Chưa thấy lớp cho: " + missing.map(function (k) { return CFG.CLASSES[k].name; }).join(", ") + ".";
    }
    setStatus(msg, missing.length ? "" : "ok");
  }

  /* ---------------------------------------------------------------
     5) CAMERA (dùng getUserMedia của trình duyệt)
     --------------------------------------------------------------- */
  var video = $("video");
  var previewImg = $("preview-img");
  var cameraBox = $("camera-box");
  var stream = null;
  var facing = "environment"; // "environment" = camera sau (điện thoại), "user" = camera trước
  var running = false;
  var captureCanvas = document.createElement("canvas");
  captureCanvas.width = 224;
  captureCanvas.height = 224;

  function updateButtons() {
    var ready = !!model;
    $("btn-start").disabled = !ready || running;
    $("btn-stop").disabled = !running;
    $("btn-switch").disabled = !running;
    $("btn-upload").setAttribute("aria-disabled", ready ? "false" : "true");
    $("file-input").disabled = !ready;
  }

  function cameraErrorMessage(err) {
    if (!window.isSecureContext) {
      return "Camera chỉ hoạt động trên https:// hoặc localhost. Hãy chạy bằng máy chủ cục bộ hoặc đưa lên Vercel.";
    }
    switch (err && err.name) {
      case "NotAllowedError": return "Em chưa cho phép dùng camera. Hãy bấm vào biểu tượng ổ khóa trên thanh địa chỉ và chọn “Cho phép”.";
      case "NotFoundError": return "Không tìm thấy camera trên thiết bị này. Em có thể dùng nút “Chọn ảnh”.";
      case "NotReadableError": return "Camera đang được ứng dụng khác sử dụng. Hãy đóng ứng dụng đó rồi thử lại.";
      default: return "Không bật được camera: " + (err && err.message ? err.message : err);
    }
  }

  async function startCamera() {
    if (!model) return;
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setStatus("❌ " + cameraErrorMessage(null), "error");
      return;
    }
    try {
      stopCamera(true);
      previewImg.hidden = true;
      stream = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: { facingMode: { ideal: facing }, width: { ideal: 640 }, height: { ideal: 640 } }
      });
      video.srcObject = stream;
      video.classList.toggle("mirror", facing === "user");
      await video.play();
      cameraBox.classList.add("has-media");
      running = true;
      resetCounting();
      updateButtons();
      setStatus("📷 Camera đang chạy. Đưa vật cần phân loại vào khung.", "ok");
      scheduleNext();
    } catch (err) {
      running = false;
      updateButtons();
      setStatus("❌ " + cameraErrorMessage(err), "error");
    }
  }

  function stopCamera(silent) {
    running = false;
    if (timer) { clearTimeout(timer); timer = null; }
    if (stream) {
      stream.getTracks().forEach(function (t) { t.stop(); });
      stream = null;
    }
    video.srcObject = null;
    if (!silent) {
      cameraBox.classList.remove("has-media");
      setProgress(0);
      updateButtons();
      setStatus("⏹ Đã tắt camera.", "");
    }
  }

  // Cắt vuông phần giữa của khung hình và vẽ vào canvas 224x224
  function drawSquare(source, sw, sh) {
    var side = Math.min(sw, sh);
    var sx = (sw - side) / 2;
    var sy = (sh - side) / 2;
    var ctx = captureCanvas.getContext("2d");
    ctx.drawImage(source, sx, sy, side, side, 0, 0, captureCanvas.width, captureCanvas.height);
    return captureCanvas;
  }

  /* ---------------------------------------------------------------
     6) DỰ ĐOÁN VÀ GHI NHẬN VÀO THỐNG KÊ
     Quy tắc ghi nhận: cùng một loại, độ tin cậy ≥ ngưỡng, liên tiếp đủ
     STABLE_FRAMES lần dự đoán -> ghi 1 lần. Muốn ghi tiếp phải bỏ vật ra
     (hoặc đổi vật khác) và hết thời gian nghỉ COOLDOWN_MS.
     --------------------------------------------------------------- */
  var timer = null;
  var busy = false;
  var candidate = null;
  var streak = 0;
  var counted = false;
  var lastCountAt = 0;

  function resetCounting() {
    candidate = null; streak = 0; counted = false; setProgress(0);
  }

  function scheduleNext() {
    if (!running) return;
    timer = setTimeout(predictLoop, CFG.PREDICT_INTERVAL_MS);
  }

  async function predictLoop() {
    if (!running) return;
    if (busy || video.readyState < 2 || !video.videoWidth) { scheduleNext(); return; }
    busy = true;
    try {
      var canvas = drawSquare(video, video.videoWidth, video.videoHeight);
      var preds = await model.predict(canvas);
      if (!running) return;
      handleCameraPrediction(presentPredictions(preds));
    } catch (err) {
      setStatus("❌ Lỗi khi nhận diện: " + err.message, "error");
    } finally {
      busy = false;
    }
    scheduleNext();
  }

  function handleCameraPrediction(res) {
    var now = Date.now();
    if (res.accepted) {
      if (res.key === candidate) {
        streak += 1;
      } else {
        candidate = res.key; streak = 1; counted = false;
      }
      setProgress(counted ? 1 : streak / CFG.STABLE_FRAMES);

      if (!counted && streak >= CFG.STABLE_FRAMES && now - lastCountAt >= CFG.COOLDOWN_MS) {
        addRecord(res.key, res.confidence);
        counted = true;
        lastCountAt = now;
        $("progress-hint").textContent = "✅ Đã ghi nhận! Bỏ vật ra hoặc đưa vật khác vào để nhận diện tiếp.";
      }
    } else {
      candidate = null; streak = 0; counted = false;
      setProgress(0);
      $("progress-hint").textContent = "Giữ vật cố định trước camera khoảng 1–2 giây để hệ thống ghi nhận.";
    }
  }

  // Nhận diện từ ảnh em chọn (dùng khi không có camera)
  function handleFile(file) {
    if (!file || !model) return;
    stopCamera(true);
    running = false;
    updateButtons();
    var url = URL.createObjectURL(file);
    previewImg.onload = async function () {
      try {
        previewImg.hidden = false;
        cameraBox.classList.add("has-media");
        video.classList.remove("mirror");
        var canvas = drawSquare(previewImg, previewImg.naturalWidth, previewImg.naturalHeight);
        var preds = await model.predict(canvas);
        var res = presentPredictions(preds);
        if (res.accepted) {
          addRecord(res.key, res.confidence);
          $("progress-hint").textContent = "✅ Đã ghi nhận từ ảnh.";
          setProgress(1);
        } else {
          $("progress-hint").textContent = "Chưa đủ độ tin cậy để ghi nhận. Thử ảnh rõ hơn.";
          setProgress(0);
        }
        setStatus("🖼️ Đã nhận diện ảnh em chọn.", "ok");
      } catch (err) {
        setStatus("❌ Không nhận diện được ảnh: " + err.message, "error");
      } finally {
        URL.revokeObjectURL(url);
      }
    };
    previewImg.src = url;
  }

  /* ---------------------------------------------------------------
     7) KHỞI ĐỘNG
     --------------------------------------------------------------- */
  function init() {
    loadStats();
    renderStats();
    renderGuideCards();
    updateButtons();

    $("btn-start").addEventListener("click", startCamera);
    $("btn-stop").addEventListener("click", function () { stopCamera(false); });
    $("btn-switch").addEventListener("click", function () {
      facing = facing === "user" ? "environment" : "user";
      startCamera();
    });
    $("file-input").addEventListener("change", function (e) {
      handleFile(e.target.files[0]);
      e.target.value = "";
    });
    $("btn-reset").addEventListener("click", function () {
      if (confirm("Xóa toàn bộ số liệu thống kê?")) {
        for (var k in stats) stats[k] = 0;
        history = [];
        saveStats();
        renderStats();
      }
    });

    // Tải mô hình
    setStatus("⏳ Đang tải mô hình AI…", "");
    loadModel().then(function () {
      updateButtons();
    }).catch(function (err) {
      setStatus("❌ Không tải được mô hình: " + err.message +
        " — Kiểm tra MODEL_URL trong config.js, hoặc chạy bằng máy chủ (không mở trực tiếp file index.html).", "error");
      updateButtons();
    });
  }

  init();
})();
