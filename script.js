(function () {
  const textInput = document.getElementById("textInput");
  const fileInput = document.getElementById("fileInput");
  const galleryBtn = document.getElementById("galleryBtn");
  const fileName = document.getElementById("fileName");
  const generateBtn = document.getElementById("generateBtn");
  const clearBtn = document.getElementById("clearBtn");
  const qrCanvas = document.getElementById("qrCanvas");
  const qrBox = document.getElementById("qrBox");
  const downloadWrap = document.getElementById("downloadWrap");
  const downloadToggle = document.getElementById("downloadToggle");
  const dropdownMenu = document.getElementById("dropdownMenu");
  const dropdown = downloadToggle.parentElement;

  let currentValue = "";
  let objectUrl = null;
  let generated = false;

  function updateButtons() {
    generateBtn.disabled = !currentValue.trim();
    clearBtn.disabled = !currentValue;
  }

  function generateQR() {
    if (!currentValue.trim()) return;
    new QRious({
      element: qrCanvas,
      value: currentValue.trim(),
      size: 240,
      backgroundAlpha: 0,
      foreground: "#1a1a2e",
      level: "H",
    });
    generated = true;
    qrBox.classList.add("active");
    downloadWrap.style.display = "flex";
  }

  function clearAll() {
    currentValue = "";
    textInput.value = "";
    fileName.textContent = "";
    generated = false;
    qrBox.classList.remove("active");
    downloadWrap.style.display = "none";
    dropdown.classList.remove("open");
    if (objectUrl) { URL.revokeObjectURL(objectUrl); objectUrl = null; }
    var ctx = qrCanvas.getContext("2d");
    ctx.clearRect(0, 0, qrCanvas.width, qrCanvas.height);
    updateButtons();
  }

  function makeHighRes(format) {
    var c = document.createElement("canvas");
    new QRious({
      element: c,
      value: currentValue.trim(),
      size: 1000,
      backgroundAlpha: format === "image/jpeg" ? 1 : 0,
      background: "#ffffff",
      foreground: "#1a1a2e",
      level: "H",
    });
    return c;
  }

  function downloadFile(url, name) {
    var a = document.createElement("a");
    a.href = url; a.download = name; a.click();
  }

  function downloadPNG() {
    downloadFile(makeHighRes("image/png").toDataURL("image/png", 1), "qrcode.png");
  }

  function downloadJPEG() {
    downloadFile(makeHighRes("image/jpeg").toDataURL("image/jpeg", 1), "qrcode.jpg");
  }

  function downloadSVG() {
    var size = 1000;
    var c = makeHighRes("image/png");
    var ctx = c.getContext("2d");
    var imgData = ctx.getImageData(0, 0, size, size).data;
    var modSize = 1, firstDark = -1;
    for (var i = 0; i < size && firstDark === -1; i++) {
      var idx = (i * size + i) * 4;
      if (imgData[idx + 3] > 128 && imgData[idx] < 128) firstDark = i;
    }
    if (firstDark >= 0) {
      for (var x = firstDark + 1; x < size; x++) {
        var idx2 = (firstDark * size + x) * 4;
        if (imgData[idx2 + 3] < 128 || imgData[idx2] > 128) { modSize = x - firstDark; break; }
      }
    }
    if (modSize < 1) modSize = 1;
    var modules = Math.round(size / modSize), rects = "";
    for (var r = 0; r < modules; r++) {
      for (var col = 0; col < modules; col++) {
        var px = Math.floor(col * modSize + modSize / 2);
        var py = Math.floor(r * modSize + modSize / 2);
        if (px < size && py < size) {
          var idx3 = (py * size + px) * 4;
          if (imgData[idx3 + 3] > 128 && imgData[idx3] < 128)
            rects += '<rect x="'+col+'" y="'+r+'" width="1" height="1" fill="#1a1a2e"/>';
        }
      }
    }
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+modules+' '+modules+'" width="1000" height="1000">'+rects+'</svg>';
    var blob = new Blob([svg], { type: "image/svg+xml" });
    var url = URL.createObjectURL(blob);
    downloadFile(url, "qrcode.svg");
    URL.revokeObjectURL(url);
  }

  // Events
  textInput.addEventListener("input", function () {
    fileName.textContent = "";
    currentValue = textInput.value;
    updateButtons();
    if (currentValue.trim()) generateQR();
    else { generated = false; qrBox.classList.remove("active"); downloadWrap.style.display = "none"; }
  });

  galleryBtn.addEventListener("click", function () { fileInput.click(); });

  fileInput.addEventListener("change", function (e) {
    var file = e.target.files[0];
    if (!file) return;
    if (objectUrl) URL.revokeObjectURL(objectUrl);
    objectUrl = URL.createObjectURL(file);
    currentValue = objectUrl;
    textInput.value = "";
    fileName.textContent = "📎 " + file.name;
    fileInput.value = "";
    updateButtons();
    generateQR();
  });

  generateBtn.addEventListener("click", generateQR);
  clearBtn.addEventListener("click", clearAll);

  downloadToggle.addEventListener("click", function (e) {
    e.stopPropagation();
    dropdown.classList.toggle("open");
  });

  document.querySelectorAll(".dropdown-item").forEach(function (item) {
    item.addEventListener("click", function () {
      var fmt = this.dataset.format;
      if (fmt === "png") downloadPNG();
      else if (fmt === "jpeg") downloadJPEG();
      else if (fmt === "svg") downloadSVG();
      dropdown.classList.remove("open");
    });
  });

  document.addEventListener("click", function () { dropdown.classList.remove("open"); });

  updateButtons();
})();
