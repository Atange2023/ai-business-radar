import assert from "node:assert/strict";
import test from "node:test";
import {
  calculateCompositeScore,
  calculateRoi,
  filterNews,
  formatBeijingTime,
  getBusinessLens,
  normalizeNewsItem,
  type NewsItem,
} from "./domain.ts";

test("commercial value receives the higher composite-score weight", () => {
  assert.equal(calculateCompositeScore(80, 90), 86);
  assert.equal(calculateCompositeScore(200, 200), 100);
  assert.equal(calculateCompositeScore(-20, -10), 0);
});

test("ROI calculation returns savings, payback, ROI and decision", () => {
  assert.deepEqual(
    calculateRoi({
      annualCost: 2_000_000,
      efficiencyGain: 0.18,
      firstYearInvestment: 180_000,
    }),
    {
      annualSavings: 360_000,
      paybackMonths: 6,
      firstYearRoi: 100,
      verdict: "继续验证",
    },
  );
});

test("ROI calculation handles no savings without infinite values", () => {
  const result = calculateRoi({
    annualCost: 1_000_000,
    efficiencyGain: 0,
    firstYearInvestment: 100_000,
  });
  assert.equal(result.annualSavings, 0);
  assert.equal(result.paybackMonths, 0);
  assert.equal(result.firstYearRoi, -100);
  assert.equal(result.verdict, "暂缓");
});

test("news filtering follows AI HOT fixed categories", () => {
  const items: NewsItem[] = [
    {
      id: "model",
      title: "模型",
      summary: "",
      source: "A",
      url: "https://a.test",
      publishedAt: "2026-07-10T00:00:00Z",
      category: "ai-models",
    },
    {
      id: "product",
      title: "产品",
      summary: "",
      source: "B",
      url: "https://b.test",
      publishedAt: "2026-07-10T00:00:00Z",
      category: "ai-products",
    },
  ];

  assert.equal(filterNews(items, "all").length, 2);
  assert.deepEqual(filterNews(items, "ai-models").map((item) => item.id), [
    "model",
  ]);
});

test("news normalization rejects unsafe links and normalizes unknown categories", () => {
  assert.equal(
    normalizeNewsItem({
      id: "x",
      title: "x",
      source: "x",
      url: "javascript:bad",
      publishedAt: "2026-07-10T00:00:00Z",
    }),
    null,
  );

  assert.equal(
    normalizeNewsItem({
      id: "x",
      title: "x",
      summary: "",
      source: "x",
      url: "https://x.test",
      publishedAt: "2026-07-10T00:00:00Z",
      category: "other",
    })?.category,
    null,
  );
});

test("news timestamps are formatted in Asia/Shanghai time", () => {
  assert.match(
    formatBeijingTime("2026-07-10T00:00:00Z"),
    /7月10日.*08:00/,
  );
});

test("business lens turns model news into an executive action", () => {
  const lens = getBusinessLens({
    id: "sensorfm",
    title: "Google 发布健康数据基础模型",
    summary: "可穿戴设备基础模型",
    source: "Google Research",
    url: "https://example.com",
    publishedAt: "2026-07-10T00:00:00Z",
    category: "ai-models",
  });

  assert.equal(lens.label, "能力边界变化");
  assert.match(lens.action, /任务清单/);
});
