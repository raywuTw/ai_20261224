(() => {
  "use strict";

  const examples = {
    logistic: {
      name: "羅吉斯迴歸", en: "Logistic Regression", type: "classification", symbol: "σ",
      summary: "將線性分數轉成機率，再用門檻判定類別。",
      principle: "先對特徵做加權加總，再用 sigmoid 把分數轉成 0 到 1 的機率。訓練時最小化交叉熵，讓正類的預測機率提高、負類的預測機率降低。",
      formula: "P(y = 1 | x) = σ(w · x + b)",
      steps: ["計算線性分數 w · x + b。", "用 sigmoid 轉換成正類機率，依交叉熵更新權重。", "以門檻將機率轉成類別。移動門檻時，模型權重維持原值。"],
      pros: ["訓練速度快，預測時可同時提供機率。", "係數可解讀為特徵對對數勝算的影響。"],
      cons: ["原始特徵只能形成線性決策邊界。", "類別不平衡時，預設門檻可能不適合實際需求。"],
      controls: [{ key: "value", label: "正類判定門檻", min: .15, max: .85, step: .05, initial: .5, hint: "調高門檻後，模型需要更有把握才會判為 B 類。" }],
      estimator: "LogisticRegression(max_iter=1000)", module: "linear_model", scale: true,
    },
    tree: {
      name: "決策樹", en: "Decision Tree", type: "classification", symbol: "⫯",
      summary: "依特徵與門檻逐層分割資料，形成一組判斷規則。",
      principle: "分類樹嘗試不同特徵和切點，找出能讓子節點類別更純的分割。此示範使用吉尼不純度，葉節點以其中的多數類別預測。",
      formula: "Gini = 1 − Σ pₖ²",
      steps: ["遍歷候選特徵與切點。", "選擇能使加權吉尼不純度降幅最大的分割。", "遞迴建立子節點，達最大深度或無法改善時停止。"],
      pros: ["可沿著樹的分支解釋個別預測。", "可表達非線性規則，通常不需標準化特徵。"],
      cons: ["深樹容易擬合樣本中的雜訊。", "資料稍微改動就可能得到不同的分割規則。"],
      controls: [{ key: "value", label: "最大深度", min: 1, max: 8, step: 1, initial: 3, hint: "增加深度，觀察直角區塊如何逐步分割。" }],
      estimator: "DecisionTreeClassifier(max_depth=3, random_state=42)", module: "tree",
    },
    forest: {
      name: "隨機森林", en: "Random Forest", type: "classification", symbol: "⋮⋮",
      summary: "讓多棵具差異的決策樹共同預測，降低單棵樹的波動。",
      principle: "每棵樹以有放回抽樣取得訓練資料，每個節點只從隨機選出的特徵中尋找切點。示範中，各樹投票決定類別。",
      formula: "ŷ = mode(T₁(x), …, Tₘ(x))",
      steps: ["以有放回抽樣產生多組訓練樣本。", "每棵樹獨立訓練，每次分割重新抽取候選特徵。", "取得各樹的預測類別，以多數票決定結果。"],
      pros: ["通常比單棵樹穩定，可建立非線性邊界。", "訓練各棵樹的工作可平行處理。"],
      cons: ["樹越多，訓練和預測成本通常越高。", "單筆預測難以用一條分支規則解釋。"],
      controls: [{ key: "value", label: "決策樹數量", min: 3, max: 39, step: 2, initial: 15, hint: "每棵樹使用不同的抽樣結果。比較樹少與樹多時的邊界。" }, { key: "depth", label: "每棵樹的最大深度", min: 1, max: 7, step: 1, initial: 4 }],
      estimator: "RandomForestClassifier(n_estimators=15, max_depth=4, random_state=42)", module: "ensemble",
      note: "圖表採類別多數決。下方 scikit-learn 範例採各棵樹的類別機率平均，個別預測可能不同。"
    },
    knn: {
      name: "KNN", en: "K-Nearest Neighbors", type: "classification", symbol: "∴",
      summary: "找出離新樣本最近的 K 個鄰居，再用它們的類別投票。",
      principle: "KNN 保留訓練資料。預測新樣本時，用歐氏距離找出最近的 K 個鄰居。本示範讓每位鄰居擁有相同票數。",
      formula: "d(x, z) = √Σ (xⱼ − zⱼ)²",
      steps: ["計算新樣本與每筆訓練資料的距離。", "依距離由小到大，取前 K 筆。", "計算各類別票數，以得票最多的類別作為預測。"],
      pros: ["原理直觀，可描繪複雜的決策邊界。", "加入新資料後即可納入後續預測。"],
      cons: ["特徵尺度不同時，較大尺度可能主導距離。", "資料量或維度變大後，鄰居搜尋可能變慢或失準。"],
      controls: [{ key: "value", label: "鄰居數 K", min: 1, max: 25, step: 2, initial: 5, hint: "K 較小時容易跟隨局部樣本。K 較大時，決策邊界通常更平滑。" }],
      estimator: "KNeighborsClassifier(n_neighbors=5)", module: "neighbors", scale: true,
    },
    svm: {
      name: "SVM", en: "Support Vector Machine", type: "classification", symbol: "⟂",
      summary: "在容許部分樣本落入間隔的情況下，找出能區分類別的寬間隔。",
      principle: "線性支援向量機尋找分類超平面。軟間隔目標同時懲罰過小的間隔與間隔內的樣本，參數 C 控制後者的權重。貼近間隔或落入間隔的樣本影響分隔面。",
      formula: "min  ½‖w‖² + C Σ max(0, 1 − yᵢ(w · xᵢ + b))",
      steps: ["以 −1 和 +1 代表兩個類別。", "最小化權重平方與 hinge loss 組成的目標函數。", "以分數正負判定類別。圖中虛線表示分數為 ±1 的間隔邊界。"],
      pros: ["在高維特徵空間仍可使用線性模型。", "可透過核函數擴充到非線性分類。"],
      cons: ["對特徵尺度及 C 的設定敏感。", "線性版本無法畫出環形邊界，核 SVM 的訓練成本則可能較高。"],
      controls: [{ key: "value", label: "間隔違規的懲罰 C", min: .05, max: 5, step: .05, initial: 1, hint: "調高 C 會提高違規樣本的代價。圖中的虛線會隨模型改變。" }],
      estimator: "SVC(kernel='linear', C=1.0)", module: "svm", scale: true,
    },
    linear: {
      name: "線性迴歸", en: "Linear Regression", type: "regression", symbol: "↗",
      summary: "用特徵的線性組合預測連續值，讓殘差平方和最小。",
      principle: "普通最小平方法估計截距和各特徵的係數，使觀察值與預測值之間的殘差平方和最小。示範可加入多項式特徵，曲線對原始 x 可彎曲，對模型係數仍維持線性。",
      formula: "min Σ (yᵢ − ŷᵢ)²",
      steps: ["依次數產生 x、x² 等特徵。", "估計使訓練殘差平方和最小的係數。", "代入新 x 得到 ŷ，並用 RMSE 量化預測誤差。"],
      pros: ["方向與幅度可透過係數解讀。", "擬合速度快，適合當作迴歸基準。"],
      cons: ["最小平方法對離群值敏感。", "特徵高度相關時，係數可能不穩定。"],
      controls: [{ key: "degree", label: "多項式次數", min: 1, max: 6, step: 1, initial: 1, hint: "改用彎曲資料，再增加次數，觀察曲線可如何貼合資料。" }],
      estimator: "LinearRegression()", module: "linear_model", polynomial: true, degree: 1,
    },
    lasso: {
      name: "Lasso", en: "Lasso Regression", type: "regression", symbol: "L₁",
      summary: "對係數絕對值加總施加懲罰，部分係數可直接縮到零。",
      principle: "Lasso 同時考量平方誤差與 L1 懲罰。隨著 α 增加，較弱的特徵係數可能變成零。本示範先標準化各多項式特徵，再迭代更新係數。",
      formula: "min  ½ MSE + α Σ |wⱼ|",
      steps: ["產生多項式特徵並標準化。", "逐一更新係數，以軟閾值運算將較小的係數推到零。", "用保留的係數做連續值預測。截距不受懲罰。"],
      pros: ["可得到稀疏模型，方便檢視保留的特徵。", "適當的正則化可抑制過度擬合。"],
      cons: ["相關性高的特徵之間，保留哪一個可能不穩定。", "α 過大時，重要特徵也可能被排除。"],
      controls: [{ key: "value", label: "正則化強度 α", min: .01, max: 1.5, step: .01, initial: .18, hint: "拉高 α，觀察有多少特徵係數變成零。" }, { key: "degree", label: "多項式次數", min: 1, max: 6, step: 1, initial: 4 }],
      estimator: "Lasso(alpha=0.18, max_iter=10000)", module: "linear_model", polynomial: true, degree: 4, scale: true,
    },
    ridge: {
      name: "Ridge", en: "Ridge Regression", type: "regression", symbol: "L₂",
      summary: "對係數平方和施加懲罰，讓大係數收縮並穩定預測。",
      principle: "Ridge 把 L2 懲罰加入平方誤差的目標函數。它會讓係數逐步縮小，通常保留所有特徵。示範標準化多項式特徵，並令 α 對應 scikit-learn 的 Ridge 定義。",
      formula: "min  Σ (yᵢ − ŷᵢ)² + α Σ wⱼ²",
      steps: ["產生多項式特徵並標準化。", "同時最小化殘差平方和與係數平方懲罰。", "用收縮後的係數預測連續值。截距不受懲罰。"],
      pros: ["可降低多重共線性造成的係數波動。", "通常保留各項特徵的貢獻。"],
      cons: ["通常無法直接透過係數為零篩選特徵。", "α 需要調整，過大時曲線可能過於平坦。"],
      controls: [{ key: "value", label: "正則化強度 α", min: .1, max: 100, step: .1, initial: 8, hint: "提高 α 後，觀察曲線和係數大小如何改變。" }, { key: "degree", label: "多項式次數", min: 1, max: 6, step: 1, initial: 4 }],
      estimator: "Ridge(alpha=8.0)", module: "linear_model", polynomial: true, degree: 4, scale: true,
    }
  };

  function seededRandom(seed) {
    return () => {
      seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  }

  function makeData(type, preset) {
    const random = seededRandom(73);
    if (type === "classification") {
      return Array.from({ length: 72 }, (_, i) => {
        const label = i % 2;
        const sign = label ? 1 : -1;
        const angle = random() * Math.PI * 2;
        if (preset === "ring") {
          const radius = (label ? 1.65 : .54) + (random() - .5) * .58;
          return { x: radius * Math.cos(angle), y: radius * Math.sin(angle), label };
        }
        if (preset === "xor") {
          const side = i % 4 < 2 ? 1 : -1;
          return { x: side * (.28 + random() * 1.8), y: side * sign * (.28 + random() * 1.5), label };
        }
        const width = preset === "overlap" ? 2.45 : 1.62;
        return {
          x: sign * .88 + (random() - .5) * width,
          y: sign * .66 + (random() - .5) * width * 1.1,
          label,
        };
      });
    }
    return Array.from({ length: 45 }, (_, i) => {
      const x = -2.65 + i * 5.3 / 44;
      const noise = (random() - .5) * 1.32;
      const curve = preset === "curve" ? .55 * x ** 2 - .38 * x - 1.55 : .84 * x + .25;
      const outlier = preset === "outliers" && i % 11 === 0 ? (i % 2 ? -1 : 1) * 2.5 : 0;
      return { x, y: curve + noise + outlier };
    });
  }

  const sigmoid = score => 1 / (1 + Math.exp(-score));

  function fitLogistic(points, threshold) {
    let wx = 0, wy = 0, bias = 0;
    for (let step = 0; step < 400; step++) {
      let dx = 0, dy = 0, db = 0;
      for (const point of points) {
        const error = sigmoid(wx * point.x + wy * point.y + bias) - point.label;
        dx += error * point.x;
        dy += error * point.y;
        db += error;
      }
      wx -= .25 * dx / points.length;
      wy -= .25 * dy / points.length;
      bias -= .25 * db / points.length;
    }
    const score = (x, y) => wx * x + wy * y + bias;
    return { predict: (x, y) => +(sigmoid(score(x, y)) >= threshold), contours: { wx, wy, bias, levels: [Math.log(threshold / (1 - threshold))] } };
  }

  function fitSvm(points, penalty) {
    let wx = 0, wy = 0, bias = 0;
    for (let step = 0; step < 850; step++) {
      let dx = wx, dy = wy, db = 0;
      for (const point of points) {
        const sign = point.label ? 1 : -1;
        if (sign * (wx * point.x + wy * point.y + bias) < 1) {
          dx -= penalty * sign * point.x;
          dy -= penalty * sign * point.y;
          db -= penalty * sign;
        }
      }
      const rate = .16 / (Math.sqrt(step + 1) * Math.max(1, penalty * points.length / 8));
      wx -= rate * dx;
      wy -= rate * dy;
      bias -= rate * db;
    }
    return { predict: (x, y) => +(wx * x + wy * y + bias >= 0), contours: { wx, wy, bias, levels: [-1, 0, 1] } };
  }

  const impurity = (positive, count) => 2 * (positive / count) * (1 - positive / count);

  function buildTree(points, depth, random) {
    const positive = points.reduce((sum, point) => sum + point.label, 0);
    const label = +(positive * 2 >= points.length);
    if (depth === 0 || positive === 0 || positive === points.length) return { label };

    const features = random ? [random() < .5 ? "x" : "y"] : ["x", "y"];
    let best = { cost: impurity(positive, points.length) * points.length };
    for (const feature of features) {
      const sorted = points.slice().sort((a, b) => a[feature] - b[feature]);
      let leftPositive = 0;
      for (let i = 1; i < sorted.length; i++) {
        leftPositive += sorted[i - 1].label;
        if (sorted[i - 1][feature] === sorted[i][feature]) continue;
        const rightCount = sorted.length - i;
        const cost = i * impurity(leftPositive, i) + rightCount * impurity(positive - leftPositive, rightCount);
        if (cost < best.cost - 1e-10) {
          best = { cost, feature, cut: (sorted[i - 1][feature] + sorted[i][feature]) / 2, sorted, i };
        }
      }
    }
    if (!best.feature) return { label };
    return {
      feature: best.feature, cut: best.cut,
      left: buildTree(best.sorted.slice(0, best.i), depth - 1, random),
      right: buildTree(best.sorted.slice(best.i), depth - 1, random),
    };
  }

  function treeLabel(tree, x, y) {
    while (tree.feature) {
      const value = tree.feature === "x" ? x : y;
      tree = value < tree.cut ? tree.left : tree.right;
    }
    return tree.label;
  }

  function fitClassification(id, points, settings) {
    const value = settings.value;
    if (id === "logistic") return fitLogistic(points, value);
    if (id === "svm") return fitSvm(points, value);
    if (id === "tree") {
      const tree = buildTree(points, value);
      return { predict: (x, y) => treeLabel(tree, x, y) };
    }
    if (id === "forest") {
      const random = seededRandom(2026);
      const trees = Array.from({ length: value }, () => {
        const sample = points.map(() => points[Math.floor(random() * points.length)]);
        return buildTree(sample, settings.depth, random);
      });
      return { predict: (x, y) => +(trees.reduce((sum, tree) => sum + treeLabel(tree, x, y), 0) > trees.length / 2) };
    }
    return {
      predict(x, y) {
        const nearest = points.map(point => ({
          distance: (point.x - x) ** 2 + (point.y - y) ** 2, label: point.label,
        })).sort((a, b) => a.distance - b.distance).slice(0, value);
        return +(nearest.reduce((sum, point) => sum + point.label, 0) * 2 >= nearest.length);
      }
    };
  }

  const average = values => values.reduce((sum, value) => sum + value, 0) / values.length;
  const dot = (a, b) => a.reduce((sum, value, i) => sum + value * b[i], 0);

  function splitData(points, classification) {
    const random = seededRandom(42);
    const groups = classification ? [points.filter(point => point.label === 0), points.filter(point => point.label === 1)] : [points.slice()];
    const heldOut = new Set();
    for (const group of groups) {
      for (let i = group.length - 1; i > 0; i--) {
        const j = Math.floor(random() * (i + 1));
        [group[i], group[j]] = [group[j], group[i]];
      }
      group.slice(0, Math.round(group.length / 4)).forEach(point => heldOut.add(point));
    }
    return {
      training: points.filter(point => !heldOut.has(point)),
      testing: points.filter(point => heldOut.has(point)),
    };
  }

  function evaluateClassification(points, predict) {
    const matrix = [[0, 0], [0, 0]];
    for (const { x, y, label } of points) matrix[label][predict(x, y)]++;
    const [[tn, fp], [fn, tp]] = matrix;
    const ratio = (numerator, denominator) => denominator ? numerator / denominator : null;
    return {
      accuracy: ratio(tp + tn, points.length),
      precision: ratio(tp, tp + fp),
      recall: ratio(tp, tp + fn),
      f1: ratio(2 * tp, 2 * tp + fp + fn),
      matrix,
    };
  }

  function evaluateRegression(points, predict) {
    const mean = average(points.map(point => point.y));
    let absoluteError = 0, squaredError = 0, totalSquares = 0;
    for (const { x, y } of points) {
      const residual = y - predict(x);
      absoluteError += Math.abs(residual);
      squaredError += residual ** 2;
      totalSquares += (y - mean) ** 2;
    }
    return {
      mae: absoluteError / points.length,
      rmse: Math.sqrt(squaredError / points.length),
      r2: totalSquares ? 1 - squaredError / totalSquares : null,
    };
  }

  function fitLasso(columns, targets, alpha) {
    const weights = columns.map(() => 0);
    const residuals = targets.slice();
    const n = targets.length;
    for (let step = 0; step < 1800; step++) {
      let maxChange = 0;
      columns.forEach((column, j) => {
        const score = dot(column, residuals) / n + weights[j];
        const updated = Math.sign(score) * Math.max(0, Math.abs(score) - alpha);
        const change = updated - weights[j];
        for (let i = 0; i < n; i++) residuals[i] -= change * column[i];
        weights[j] = updated;
        maxChange = Math.max(maxChange, Math.abs(change));
      });
      if (maxChange < 1e-8) break;
    }
    return weights;
  }

  function solve(matrix, targets) {
    const rows = matrix.map((row, i) => [...row, targets[i]]);
    const size = rows.length;
    for (let i = 0; i < size; i++) {
      let pivot = i;
      for (let j = i + 1; j < size; j++) {
        if (Math.abs(rows[j][i]) > Math.abs(rows[pivot][i])) pivot = j;
      }
      [rows[i], rows[pivot]] = [rows[pivot], rows[i]];
      const divisor = rows[i][i];
      for (let k = i; k <= size; k++) rows[i][k] /= divisor;
      for (let j = 0; j < size; j++) {
        if (j === i) continue;
        const factor = rows[j][i];
        for (let k = i; k <= size; k++) rows[j][k] -= factor * rows[i][k];
      }
    }
    return rows.map(row => row[size]);
  }

  function fitRegression(id, points, settings) {
    const exponents = Array.from({ length: settings.degree }, (_, i) => i + 1);
    const raw = exponents.map(power => points.map(point => point.x ** power));
    const means = raw.map(average);
    const scales = raw.map((column, j) => Math.sqrt(average(column.map(value => (value - means[j]) ** 2))) || 1);
    const columns = raw.map((column, j) => column.map(value => (value - means[j]) / scales[j]));
    const yMean = average(points.map(point => point.y));
    const targets = points.map(point => point.y - yMean);
    const ridge = id === "ridge" ? settings.value : 0;
    const weights = id === "lasso"
      ? fitLasso(columns, targets, settings.value)
      : solve(columns.map((a, i) => columns.map((b, j) => dot(a, b) + (i === j ? ridge : 0))), columns.map(column => dot(column, targets)));
    const predict = x => yMean + dot(weights, exponents.map((power, j) => (x ** power - means[j]) / scales[j]));
    return { predict, weights };
  }

  window.LearningModels = {
    examples, makeData, splitData, fitClassification, fitRegression, evaluateClassification, evaluateRegression,
  };
})();

