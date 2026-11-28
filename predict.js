(function (global) {
  "use strict";
  function score(model, values) {
    if (!Array.isArray(values) || values.length !== model.fields.length) {
      throw new TypeError("指标数量与模型不一致");
    }
    const filled = values.map((value, index) => {
      if (value === null) return model.medians[index];
      if (!Number.isFinite(value)) throw new TypeError("指标必须为有限数值");
      return value;
    });
    const numeric = filled.map(Math.fround);
    let margin = model.baseMargin;
    for (const [left, right, features, thresholds] of model.trees) {
      let i = 0;
      while (left[i] !== -1) {
        i = numeric[features[i]] < Math.fround(thresholds[i]) ? left[i] : right[i];
      }
      margin = Math.fround(margin + Math.fround(thresholds[i]));
    }
    const probability = Math.fround(1 / (1 + Math.fround(Math.exp(-margin))));
    return { probability, margin, filled };
  }
  global.AKI_SCORE = score;
})(globalThis);
