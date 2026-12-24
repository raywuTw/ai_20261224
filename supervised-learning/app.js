(() => {
  "use strict";

  const { examples, makeData, splitData, fitClassification, fitRegression, evaluateClassification, evaluateRegression } = window.LearningModels;
  const root = document.getElementById("app");
  const id = document.body.dataset.model;
  const active = examples[id];
  const sections = {
    classification: { name: "分類模型", en: "Classification", description: "預測資料所屬的類別，例如判斷一封信是否為垃圾郵件。" },
    regression: { name: "迴歸模型", en: "Regression", description: "預測連續數值，例如估計房價、銷量或溫度。" },
  };
  const entries = Object.entries(examples);
  const indicators = {
    classification: [
      { key: "accuracy", name: "準確率", detail: "所有資料中，判對的比例。", percent: true },
      { key: "precision", name: "精確率", detail: "被判為 B 類的資料中，實際屬於 B 類的比例。", percent: true },
      { key: "recall", name: "召回率", detail: "實際屬於 B 類的資料中，成功找出的比例。", percent: true },
      { key: "f1", name: "F1 分數", detail: "精確率與召回率的調和平均，介於 0 與 1。" },
    ],
    regression: [
      { key: "mae", name: "平均絕對誤差", abbr: "MAE", detail: "預測與觀測值之間的平均絕對差，越小越好。" },
      { key: "rmse", name: "均方根誤差", abbr: "RMSE", detail: "平方誤差平均後開根號，對大誤差較敏感。" },
      { key: "r2", name: "決定係數", abbr: "R²", detail: "1 代表完全吻合。小於 0 表示誤差大於以該資料集的目標平均值預測。" },
    ],
  };
  const icon = (name) => {
    const paths = {
      logo: '<rect x="3" y="3" width="18" height="18" rx="5"/><path d="m7 14 4-4 2 2 4-4M14 8h3v3"/>',
      home: '<path d="m3 10 9-7 9 7v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z"/><path d="M9 20v-6h6v6"/>',
      arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
      out: '<path d="M6 18 18 6M8 6h10v10"/>',
      chart: '<path d="M4 4v16h16M8 15l4-5 3 2 5-6"/>',
      code: '<path d="m7 6-6 6 6 6m10-12 6 6-6 6m-3-15-4 18"/>',
      reset: '<path d="M3 12a9 9 0 1 1 2.7 6.4M3 12V5m0 7h7"/>',
      menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
      copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
      dots: '<circle cx="6" cy="15" r="2"/><circle cx="10" cy="8" r="2"/><circle cx="17" cy="7" r="2"/><circle cx="18" cy="16" r="2"/>',
    };
    return '<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">' + paths[name] + '</svg>';
  };

  function modelLink(key, model) {
    return '<a class="nav-link' + (id === key ? ' selected' : '') + '" href="' + key + '.html"' + (id === key ? ' aria-current="page"' : '') + '><span class="nav-symbol" aria-hidden="true">' + model.symbol + '</span>' + model.name + '</a>';
  }

  function shell(content) {
    const breadcrumb = active ? '<a href="index.html#' + active.type + '">' + sections[active.type].name + '</a><span aria-hidden="true">/</span><span>' + active.name + '</span>' : '<span>總覽</span>';
    return '<a class="skip-link" href="#main">跳至主要內容</a>'
      + '<aside class="sidebar" id="sidebar"><a class="brand" href="index.html"><span class="brand-icon">' + icon("logo") + '</span><span>模型實驗室<small>MODEL LAB</small></span></a>'
      + '<nav aria-label="模型導覽"><a class="nav-link' + (!active ? ' selected" aria-current="page' : '') + '" href="index.html">' + icon("home") + '學習總覽</a>'
      + Object.entries(sections).map(([type, section]) => '<div class="nav-group"><p>' + section.name + '</p>' + entries.filter(([, model]) => model.type === type).map(([key, model]) => modelLink(key, model)).join('') + '</div>').join('')
      + '</nav><div class="sidebar-footer"><span></span>監督式學習</div></aside>'
      + '<div class="workspace"><header class="topbar"><button class="menu-button" type="button" aria-label="切換模型選單" aria-expanded="false" aria-controls="sidebar">' + icon("menu") + '</button><div class="breadcrumb"><a href="index.html">模型實驗室</a><span aria-hidden="true">/</span>' + breadcrumb + '</div></header>'
      + '<main id="main" class="main" tabindex="-1">' + content + '</main></div>';
  }

  function modelCard(key, model) {
    return '<a class="model-card ' + model.type + '" href="' + key + '.html"><div class="card-top"><span class="model-symbol" aria-hidden="true">' + model.symbol + '</span><span class="card-arrow">' + icon("out") + '</span></div>'
      + '<h3>' + model.name + '</h3><div class="card-en" lang="en">' + model.en + '</div><p>' + model.summary + '</p></a>';
  }

  function overview() {
    return '<section class="hero"><div class="hero-copy"><p class="hero-kicker"><span></span> SUPERVISED LEARNING</p>'
      + '<h1>監督式學習<br><em>模型實驗室</em></h1><p class="hero-description">操作資料與參數，觀察模型如何找出決策邊界、擬合數值曲線，再用 Python 重現。</p>'
      + '<a class="primary-button" href="#classification">瀏覽模型 ' + icon("arrow") + '</a></div>'
      + '<a class="hero-preview" href="logistic.html" aria-label="開啟羅吉斯迴歸實驗"><div class="preview-header"><span><i></i> 決策邊界</span><span>' + icon("out") + '</span></div>'
      + '<canvas id="hero-plot" aria-hidden="true"></canvas><div class="preview-footer"><span><i class="dot a"></i> A 類</span><span><i class="dot b"></i> B 類</span><span class="preview-model" lang="en">Logistic Regression</span></div></a></section>'
      + Object.entries(sections).map(([type, section]) => '<section class="model-section" id="' + type + '"><div class="section-heading ' + type + '"><span class="section-icon">' + icon(type === "classification" ? "dots" : "chart") + '</span><div><div class="section-title"><h2>' + section.name + '</h2><span lang="en">' + section.en + '</span></div><p>' + section.description + '</p></div></div><div class="card-grid">'
        + entries.filter(([, model]) => model.type === type).map(([key, model]) => modelCard(key, model)).join('') + '</div></section>').join('');
  }

  function renderControl(control) {
    return '<div class="control"><label for="setting-' + control.key + '">' + control.label + '<output for="setting-' + control.key + '" id="value-' + control.key + '"></output></label>'
      + '<input type="range" id="setting-' + control.key + '" data-setting="' + control.key + '" min="' + control.min + '" max="' + control.max + '" step="' + control.step + '" value="' + control.initial + '"' + (control.hint ? ' aria-describedby="hint-' + control.key + '"' : '') + '>'
      + (control.hint ? '<p id="hint-' + control.key + '">' + control.hint + '</p>' : '') + '</div>';
  }

  function pythonExample(model) {
    const classification = model.type === "classification";
    const imports = [
      "from sklearn." + model.module + " import " + model.estimator.split("(")[0],
      "from sklearn.model_selection import train_test_split",
      "from sklearn.metrics import " + (classification
        ? "accuracy_score, confusion_matrix, precision_recall_fscore_support"
        : "mean_absolute_error, mean_squared_error, r2_score"),
      "from sklearn.datasets import " + (classification ? "make_moons" : "make_regression"),
    ];
    if (model.scale || model.polynomial) imports.push("from sklearn.pipeline import make_pipeline");
    if (model.scale || model.polynomial) imports.push("from sklearn.preprocessing import " + [model.polynomial && "PolynomialFeatures", model.scale && "StandardScaler"].filter(Boolean).join(", "));
    const pipeline = [model.polynomial && "PolynomialFeatures(degree=" + model.degree + ", include_bias=False)", model.scale && "StandardScaler()", model.estimator].filter(Boolean);
    const metrics = classification ? [
      "precision, recall, f1, _ = precision_recall_fscore_support(",
      "    y_test, predictions, average='binary', pos_label=1, zero_division=float('nan')",
      ")",
      "print('Accuracy:', accuracy_score(y_test, predictions))",
      "print('Precision:', precision, 'Recall:', recall, 'F1:', f1)",
      "print('Confusion matrix (actual × predicted):')",
      "print(confusion_matrix(y_test, predictions, labels=[0, 1]))",
    ] : [
      "print('MAE:', mean_absolute_error(y_test, predictions))",
      "print('RMSE:', mean_squared_error(y_test, predictions) ** 0.5)",
      "print('R²:', r2_score(y_test, predictions))",
    ];
    return [
      ...imports,
      "",
      "# 產生示範資料並保留測試集",
      classification ? "X, y = make_moons(n_samples=240, noise=0.24, random_state=42)" : "X, y = make_regression(n_samples=240, n_features=1, noise=12, random_state=42)",
      "X_train, X_test, y_train, y_test = train_test_split(",
      classification ? "    X, y, test_size=0.25, random_state=42, stratify=y" : "    X, y, test_size=0.25, random_state=42",
      ")",
      "",
      "# 訓練與評估",
      pipeline.length === 1 ? "model = " + pipeline[0] : "model = make_pipeline(\n    " + pipeline.join(",\n    ") + ",\n)",
      "model.fit(X_train, y_train)",
      "predictions = model.predict(X_test)",
      ...metrics,
    ].join("\n");
  }

  function evaluationPanel(type) {
    const classification = type === "classification";
    return '<section id="evaluation" class="lesson-section evaluation ' + type + '"><div class="section-heading"><span class="section-icon">' + icon("chart") + '</span><div><h2>評估指標</h2><p id="sample-counts"></p></div></div>'
      + '<p class="section-description evaluation-note">預設資料約四分之一保留作測試。同一資料集的測試樣本固定，新增資料點只加入訓練集。'
      + (classification ? '以 B 類為正類，無法計算的指標以「—」顯示。' : 'MAE 與 RMSE 的單位和目標值相同。') + '</p>'
      + '<div class="indicator-grid">' + indicators[type].map(indicator => '<article class="indicator-card"><h3>' + indicator.name + (indicator.abbr ? ' <span>' + indicator.abbr + '</span>' : '') + '</h3>'
        + '<dl><div><dt>測試集</dt><dd id="test-' + indicator.key + '">—</dd></div><div><dt>訓練集</dt><dd id="train-' + indicator.key + '">—</dd></div></dl><p>' + indicator.detail + '</p></article>').join('') + '</div>'
      + (classification ? '<div class="matrix-card"><h3 id="matrix-title">測試集混淆矩陣</h3><p>列是實際類別，欄是預測類別，對角線是判對的筆數。</p><table aria-labelledby="matrix-title"><thead><tr><td></td><th scope="col">預測 A 類</th><th scope="col">預測 B 類</th></tr></thead><tbody>'
        + [0, 1].map(row => '<tr><th scope="row">實際 ' + (row === 0 ? 'A' : 'B') + ' 類</th>' + [0, 1].map(col => '<td id="matrix-' + row + col + '"' + (row === col ? ' class="matrix-correct"' : '') + '>—</td>').join('') + '</tr>').join('') + '</tbody></table></div>' : '')
      + '</section>';
  }

  function lesson() {
    const model = active;
    const classification = model.type === "classification";
    const options = classification ? [["separable", "線性可分"], ["overlap", "類別重疊"], ["xor", "交錯群集"], ["ring", "同心圓"]] : [["trend", "線性趨勢"], ["curve", "彎曲趨勢"], ["outliers", "含離群值"]];
    const list = items => items.map(item => '<li>' + item + '</li>').join('');
    const peers = entries.filter(([key, other]) => key !== id && other.type === model.type);
    return '<header class="lesson-header ' + model.type + '"><span class="lesson-symbol" aria-hidden="true">' + model.symbol + '</span><div class="lesson-heading"><p lang="en">' + model.en + '</p><h1>' + model.name + '</h1><p>' + model.summary + '</p></div></header>'
      + '<nav class="lesson-jump" aria-label="頁內導覽"><a href="#experiment">互動實驗</a><a href="#evaluation">評估指標</a><a href="#principle">原理與運作</a><a href="#tradeoffs">優缺點</a><a href="#example">Python 範例</a></nav>'
      + '<section id="experiment" class="lesson-section experiment ' + model.type + '"><div class="experiment-heading"><div class="section-heading"><span class="section-icon">' + icon("chart") + '</span><div><h2>互動實驗</h2><p>' + (classification ? "調整參數並觀察決策邊界。" : "調整參數並觀察擬合曲線。") + '</p></div></div><button id="reset" class="secondary-button" type="button">' + icon("reset") + '重設</button></div>'
      + '<div class="lab"><div class="lab-plot"><div class="plot-header"><h3>' + (classification ? '決策區域' : '預測曲線') + '</h3><div id="metric" class="metric" aria-live="polite"></div></div>'
      + '<canvas id="lab-plot" aria-label="' + (classification ? '顯示兩類資料點與決策區域' : '顯示資料點與預測曲線') + '" role="img"></canvas>'
      + '<div class="plot-footer"><div class="legend">' + (classification ? '<span><i class="dot a"></i>A 類</span><span><i class="dot b"></i>B 類</span>' + (id === "svm" ? '<span><i class="line dashed"></i>間隔</span>' : '') : '<span><i class="dot observation"></i>觀測值</span><span><i class="line"></i>預測曲線</span>') + '<label class="test-toggle"><input id="show-test" type="checkbox">顯示測試點（空心）</label></div><p>點擊圖表可加入訓練點。</p></div>'
      + '</div><div class="lab-controls"><h3>實驗設定</h3><div class="control"><label for="data-select">資料集</label><select id="data-select">'
      + options.map(([value, label]) => '<option value="' + value + '">' + label + '</option>').join('')
      + '</select></div>' + model.controls.map(renderControl).join('')
      + (classification ? '<fieldset class="point-classes"><legend>新增資料點的類別</legend><label><input type="radio" name="point-class" value="0" checked><i class="dot a"></i>A 類</label><label><input type="radio" name="point-class" value="1"><i class="dot b"></i>B 類</label></fieldset>' : '<div id="weights" class="weights"></div>')
      + '<details class="coordinate-entry"><summary>輸入資料點座標</summary><form id="point-form"><label>' + (classification ? 'x₁' : 'x') + '<input name="x" type="number" min="' + (classification ? '-2.8' : '-3') + '" max="' + (classification ? '2.8' : '3') + '" step="any" required></label><label>' + (classification ? 'x₂' : 'y') + '<input name="y" type="number" min="' + (classification ? '-2.35' : '-5.2') + '" max="' + (classification ? '2.35' : '5.2') + '" step="any" required></label><button class="secondary-button" type="submit">新增</button></form></details>'
      + '</div></div></section>'
      + evaluationPanel(model.type)
      + '<section id="principle" class="lesson-section reading"><h2>原理與運作</h2><div class="concept-grid"><article class="info-card"><h3>模型原理</h3><p>' + model.principle + '</p><div class="formula">' + model.formula + '</div></article><article class="info-card"><h3>運作步驟</h3><ol>' + list(model.steps) + '</ol></article></div></section>'
      + '<section id="tradeoffs" class="lesson-section reading"><h2>優缺點</h2><div class="concept-grid"><article class="info-card benefits"><h3>優點</h3><ul>' + list(model.pros) + '</ul></article><article class="info-card limits"><h3>缺點</h3><ul>' + list(model.cons) + '</ul></article></div></section>'
      + '<section id="example" class="lesson-section reading"><h2>Python 程式碼</h2><p class="section-description">用 scikit-learn 訓練模型，並在獨立的測試集評估。執行前請安裝 <code>scikit-learn</code>。</p>'
      + (model.note ? '<p class="section-description">' + model.note + '</p>' : '')
      + '<div class="code-panel"><div class="code-bar"><span>' + icon("code") + 'example.py</span><button id="copy" type="button" class="secondary-button">' + icon("copy") + '<span>複製程式碼</span></button></div><pre><code id="python-code"></code></pre></div><p id="copy-status" class="sr-only" role="status"></p></section>'
      + '<section class="lesson-section reading related"><h2>同類型模型</h2><div class="related-links">' + peers.map(([key, other]) => '<a href="' + key + '.html">' + other.name + icon("arrow") + '</a>').join('') + '</div></section>';
  }

  function graph(canvas, data, model, classification, { preview = false, testing = [] } = {}) {
    const bounds = canvas.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return null;
    const width = bounds.width;
    const height = bounds.height;
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    const ctx = canvas.getContext("2d");
    ctx.scale(pixelRatio, pixelRatio);

    const domain = classification ? { x: 2.8, y: 2.35 } : { x: 3, y: 5.2 };
    const left = preview ? 2 : 42;
    const right = width - (preview ? 2 : 16);
    const top = preview ? 2 : 14;
    const bottom = height - (preview ? 2 : 32);
    const plotWidth = right - left;
    const plotHeight = bottom - top;
    const toX = x => left + (x + domain.x) * plotWidth / (2 * domain.x);
    const toY = y => top + (domain.y - y) * plotHeight / (2 * domain.y);
    const fromX = px => (px - left) * 2 * domain.x / plotWidth - domain.x;
    const fromY = py => domain.y - (py - top) * 2 * domain.y / plotHeight;

    ctx.save();
    ctx.beginPath();
    ctx.rect(left, top, plotWidth, plotHeight);
    ctx.clip();
    ctx.fillStyle = preview ? "#25234b" : "#f8fafc";
    ctx.fillRect(left, top, plotWidth, plotHeight);
    if (classification) {
      const cols = 76;
      const rows = 59;
      const cellWidth = plotWidth / cols;
      const cellHeight = plotHeight / rows;
      const colors = preview ? ["#252b52", "#3b2860"] : ["#e9f1ff", "#f0eaff"];
      for (let row = 0; row < rows; row++) {
        for (let column = 0; column < cols; column++) {
          const x = left + column * cellWidth;
          const y = top + row * cellHeight;
          ctx.fillStyle = colors[model.predict(fromX(x + cellWidth / 2), fromY(y + cellHeight / 2))];
          ctx.fillRect(x, y, cellWidth + .55, cellHeight + .55);
        }
      }
    }

    ctx.strokeStyle = preview ? "#ffffff24" : "#3d4f7925";
    ctx.lineWidth = 1;
    ctx.beginPath();
    const yStep = classification ? 1 : 2;
    for (let tick = Math.ceil(-domain.x); tick <= domain.x; tick++) {
      ctx.moveTo(toX(tick), top);
      ctx.lineTo(toX(tick), bottom);
    }
    for (let tick = Math.ceil(-domain.y / yStep) * yStep; tick <= domain.y; tick += yStep) {
      ctx.moveTo(left, toY(tick));
      ctx.lineTo(right, toY(tick));
    }
    ctx.stroke();

    if (model.contours) {
      const { wx, wy, bias, levels } = model.contours;
      for (const level of levels) {
        ctx.strokeStyle = preview ? "#ddd0ff" : "#7445bd";
        ctx.lineWidth = level === 0 || levels.length === 1 ? 2 : 1.3;
        ctx.setLineDash(levels.length > 1 && level !== 0 ? [5, 5] : []);
        ctx.beginPath();
        if (Math.abs(wy) > 1e-7) {
          ctx.moveTo(left, toY((level + wx * domain.x - bias) / wy));
          ctx.lineTo(right, toY((level - wx * domain.x - bias) / wy));
        } else if (Math.abs(wx) > 1e-7) {
          const x = toX((level - bias) / wx);
          ctx.moveTo(x, top);
          ctx.lineTo(x, bottom);
        }
        ctx.stroke();
      }
      ctx.setLineDash([]);
    }

    if (!classification) {
      ctx.strokeStyle = "#087a64";
      ctx.lineWidth = 3;
      ctx.beginPath();
      for (let step = 0; step <= 150; step++) {
        const x = left + step * plotWidth / 150;
        const y = toY(model.predict(fromX(x)));
        if (step === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    function drawPoint(point, heldOut) {
      ctx.beginPath();
      ctx.arc(toX(point.x), toY(point.y), preview ? 3.1 : heldOut ? 5.1 : 4.2, 0, Math.PI * 2);
      const color = classification ? (point.label ? (preview ? "#cba8ff" : "#7c45cb") : (preview ? "#85bfff" : "#2d6dcc")) : "#12816b";
      ctx.fillStyle = heldOut ? "#fff" : color;
      ctx.fill();
      ctx.strokeStyle = heldOut ? color : preview ? "#ffffff80" : "#fff";
      ctx.lineWidth = heldOut ? 2 : 1;
      ctx.stroke();
    }
    for (const point of data) drawPoint(point, false);
    for (const point of testing) drawPoint(point, true);
    ctx.restore();

    if (!preview) {
      ctx.strokeStyle = "#9aa9bf";
      ctx.strokeRect(left, top, plotWidth, plotHeight);
      ctx.fillStyle = "#4c5974";
      ctx.font = "11px system-ui";
      ctx.textAlign = "center";
      for (let tick = Math.ceil(-domain.x); tick <= domain.x; tick++) ctx.fillText(tick, toX(tick), bottom + 15);
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      for (let tick = Math.ceil(-domain.y / yStep) * yStep; tick <= domain.y; tick += yStep) ctx.fillText(tick, left - 8, toY(tick));
      ctx.fillText(classification ? "x₁" : "x", right, bottom + 25);
      ctx.fillText(classification ? "x₂" : "y", left - 23, top - 3);
    }

    return { left, right, top, bottom, fromX, fromY };
  }

  function setupLesson() {
    const classification = active.type === "classification";
    const canvas = document.getElementById("lab-plot");
    const presets = document.getElementById("data-select");
    const metric = document.getElementById("metric");
    const counts = document.getElementById("sample-counts");
    const showTest = document.getElementById("show-test");
    const pointForm = document.getElementById("point-form");
    const inputs = [...document.querySelectorAll("[data-setting]")];
    const preferred = { tree: "xor", forest: "xor", knn: "ring", lasso: "curve", ridge: "curve" };
    const defaultPreset = preferred[id] || (classification ? "separable" : "trend");
    let training, testing, model, geometry, pending;

    function draw() {
      if (model) geometry = graph(canvas, training, model, classification, { testing: showTest.checked ? testing : [] });
    }

    function renderEvaluation() {
      const evaluate = classification ? evaluateClassification : evaluateRegression;
      const trainResult = evaluate(training, model.predict);
      const testResult = evaluate(testing, model.predict);
      function format(value, percent) {
        if (value === null) return "—";
        return percent ? (value * 100).toFixed(1) + "%" : value.toFixed(3);
      }

      counts.textContent = "訓練集 " + training.length + " 筆 · 測試集 " + testing.length + " 筆";
      for (const { key, percent } of indicators[active.type]) {
        document.getElementById("train-" + key).textContent = format(trainResult[key], percent);
        document.getElementById("test-" + key).textContent = format(testResult[key], percent);
      }
      if (classification) {
        metric.textContent = "測試準確率 " + format(testResult.accuracy, true);
        testResult.matrix.forEach((row, i) => row.forEach((value, j) => {
          document.getElementById("matrix-" + i + j).textContent = value;
        }));
      } else {
        metric.textContent = "測試 RMSE " + format(testResult.rmse);
      }
    }

    function render() {
      const settings = Object.fromEntries(inputs.map(input => [input.dataset.setting, Number(input.value)]));
      for (const input of inputs) document.getElementById("value-" + input.dataset.setting).textContent = Number(input.value).toString();
      model = classification ? fitClassification(id, training, settings) : fitRegression(id, training, settings);
      renderEvaluation();
      if (!classification) {
        const powers = "¹²³⁴⁵⁶";
        document.getElementById("weights").innerHTML = '<h4>標準化特徵的係數</h4>' + model.weights.map((weight, j) => '<span>x' + powers[j] + ' <strong>' + (Math.abs(weight) < .0005 ? "0.000" : weight.toFixed(3)) + '</strong></span>').join('');
      }
      draw();
      pending = null;
    }

    function schedule() {
      if (pending == null) pending = requestAnimationFrame(render);
    }

    function loadPreset() {
      ({ training, testing } = splitData(makeData(active.type, presets.value), classification));
      schedule();
    }

    function reset() {
      presets.value = defaultPreset;
      showTest.checked = false;
      inputs.forEach(input => { input.value = input.defaultValue; });
      const firstClass = document.querySelector("[name='point-class']");
      if (firstClass) firstClass.checked = true;
      pointForm.reset();
      loadPreset();
    }

    function addPoint(x, y) {
      const point = { x, y };
      if (classification) point.label = Number(document.querySelector("[name='point-class']:checked").value);
      training.push(point);
      schedule();
    }

    pointForm.addEventListener("submit", event => {
      event.preventDefault();
      addPoint(pointForm.elements.x.valueAsNumber, pointForm.elements.y.valueAsNumber);
      pointForm.reset();
    });

    canvas.addEventListener("click", event => {
      if (!geometry) return;
      const bounds = canvas.getBoundingClientRect();
      const x = event.clientX - bounds.left;
      const y = event.clientY - bounds.top;
      const { left, right, top, bottom, fromX, fromY } = geometry;
      if (x < left || x > right || y < top || y > bottom) return;
      addPoint(fromX(x), fromY(y));
    });

    const code = document.getElementById("python-code");
    const script = pythonExample(active);
    code.textContent = script;
    const copy = document.getElementById("copy");
    const status = document.getElementById("copy-status");
    copy.addEventListener("click", async () => {
      try {
        if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(script);
        else throw new Error("Clipboard unavailable");
        copy.querySelector("span").textContent = "已複製";
        status.textContent = "程式碼已複製";
      } catch {
        const range = document.createRange();
        range.selectNodeContents(code);
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        const copied = document.execCommand("copy");
        if (copied) selection.removeAllRanges();
        copy.querySelector("span").textContent = copied ? "已複製" : "已選取程式碼";
        status.textContent = copied ? "程式碼已複製" : "程式碼已選取，可使用 Ctrl+C 複製";
      }
    });

    inputs.forEach(input => input.addEventListener("input", schedule));
    presets.addEventListener("change", loadPreset);
    showTest.addEventListener("change", draw);
    document.getElementById("reset").addEventListener("click", reset);
    new ResizeObserver(draw).observe(canvas);
    reset();
  }

  root.innerHTML = shell(active ? lesson() : overview());

  const menu = document.querySelector(".menu-button");
  function closeMenu() { menu.setAttribute("aria-expanded", "false"); }
  menu.addEventListener("click", () => menu.setAttribute("aria-expanded", String(menu.getAttribute("aria-expanded") === "false")));
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && menu.getAttribute("aria-expanded") === "true") {
      closeMenu();
      menu.focus();
    }
  });
  if (active) setupLesson();
  else {
    const canvas = document.getElementById("hero-plot");
    const points = makeData("classification", "overlap");
    const model = fitClassification("logistic", points, { value: .5 });
    new ResizeObserver(() => graph(canvas, points, model, true, { preview: true })).observe(canvas);
  }
})();
