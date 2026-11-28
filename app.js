"use strict";
const model = globalThis.AKI_MODEL;
const table = document.querySelector("#measurements");
const form = document.querySelector("#form");
const score = document.querySelector("#score");
const fields = model.fields.map(([key, name, unit]) => {
  const row = document.createElement("div");
  row.className = "measure";
  const label = document.createElement("label");
  label.htmlFor = key;
  label.textContent = name;
  if (unit !== "分类") {
    const suffix = document.createElement("span");
    suffix.className = "unit";
    suffix.textContent = unit;
    label.append(suffix);
  }
  const input = document.createElement(unit === "分类" ? "select" : "input");
  input.id = key;
  input.name = key;
  input.className = "field";
  if (unit === "分类") {
    [["","请选择"],["0","无记录"],["1","有记录"]].forEach(([v,t]) => input.add(new Option(t,v)));
  } else {
    input.type = "number";
    input.step = "any";
    input.placeholder = "可留空";
  }
  row.append(label, input);
  table.append(row);
  return input;
});
form.addEventListener("submit", event => {
  event.preventDefault();
  const values = fields.map(input => input.value === "" ? null : Number(input.value));
  if (values.some(value => value !== null && !Number.isFinite(value))) return;
  const result = globalThis.AKI_SCORE(model, values);
  score.value = new Intl.NumberFormat("zh-CN", {style:"percent", minimumFractionDigits:2, maximumFractionDigits:2}).format(result.probability);
  score.dataset.raw = String(result.probability);
  const missing = values.map((value, i) => value === null ? i : -1).filter(i => i >= 0);
  document.querySelector("#imputation-count").textContent = "已填补 " + missing.length + " 项";
  document.querySelector("#imputed").textContent = missing.map(i => {
    const [key,name,unit] = model.fields[i];
    const value = unit === "分类" ? (result.filled[i] === 1 ? "有记录" : "无记录") : result.filled[i];
    return name + " " + value + (unit === "分类" ? "" : " " + unit);
  }).join("、");
});
document.querySelector("#reset").addEventListener("click", () => {
  form.reset();
  score.value = "—";
  delete score.dataset.raw;
  document.querySelector("#imputation-count").textContent = "";
  document.querySelector("#imputed").textContent = "";
});

