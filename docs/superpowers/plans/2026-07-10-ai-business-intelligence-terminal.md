# AI 商业情报终端 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 构建并发布一个面向中国 MBA/DBA 学生的单页 AI 商业情报终端，将每日 AI 新闻和高潜 GitHub 项目转化为企业战略与 ROI 判断。

**Architecture:** 使用 Sites 的 React/Vite/vinext 单路由结构。AI HOT 由同源服务端代理获取并校验，GitHub High Potential 报告在构建前转换成前端 JSON；页面交互集中在客户端组件，评分与 ROI 计算保持为可单元测试的纯函数。

**Tech Stack:** React 19、TypeScript、Vite/vinext、CSS、Vitest、Sites Hosting

## Global Constraints

- 视觉采用黑白骨架、橙色信号色、行情 ticker、硬分隔线和高密度多栏布局，不复制 Bloomberg 品牌资产。
- AI HOT 默认读取近 24 小时精选，不默认读取全量内容。
- AI HOT 时间显示为北京时间和人类可读的相对时间，并保留原始来源链接。
- GitHub 技术信号分维度固定为新鲜度 20、AI 相关性 25、增长速度 30、讨论度 15、新颖性 10。
- 商业潜力分固定为痛点 20、预算 15、ROI 20、落地难度 15、护城河 15、市场窗口 10、风险 5。
- 综合分公式固定为技术信号分 × 45% + 商业潜力分 × 55%。
- 首版无需账号；收藏使用浏览器本地存储。
- 移动端不得产生页面级横向溢出，所有核心操作支持键盘访问。

---

## File Structure

- `app/page.tsx`：页面入口，组合各业务区块。
- `app/layout.tsx`：站点标题、描述、Open Graph 与 X 元数据。
- `app/globals.css`：视觉系统、响应式网格和所有组件样式。
- `app/api/aihot/route.ts`：AI HOT 同源代理、字段校验与错误响应。
- `app/components/IntelligenceTerminal.tsx`：新闻筛选、项目详情、收藏和 ROI 交互状态。
- `app/lib/domain.ts`：新闻、项目、评分、ROI 类型与纯函数。
- `app/lib/fallback-data.ts`：明确标记的演示新闻与项目回退数据。
- `app/lib/github-report.json`：最近一次 GitHub High Potential 报告转换结果。
- `app/lib/domain.test.ts`：评分、筛选、北京时间和 ROI 测试。
- `scripts/build-github-report.mjs`：将半日报 Markdown 转换为精简 JSON。
- `public/og.png`：与成品一致的社交分享卡。

### Task 1: 初始化站点并建立可测试的业务模型

**Files:**
- Create: `app/lib/domain.ts`
- Create: `app/lib/domain.test.ts`
- Modify: `package.json`

**Interfaces:**
- Produces: `calculateCompositeScore(technical: number, business: number): number`
- Produces: `calculateRoi(input: RoiInput): RoiResult`
- Produces: `filterNews(items: NewsItem[], category: NewsCategory | "all"): NewsItem[]`
- Produces: `formatBeijingTime(value: string, now?: Date): string`
- Produces: `normalizeNewsItem(value: unknown): NewsItem | null`

- [ ] **Step 1: 初始化 Sites 项目并保持生成的 vinext 配置**

Run: `/Users/ansontang/.codex/plugins/cache/openai-bundled/sites/0.1.27/scripts/init-site.sh "$PWD"`

Expected: `app/page.tsx`、`app/layout.tsx`、`app/globals.css`、`.openai/hosting.json` 和依赖文件存在。

- [ ] **Step 2: 添加 Vitest 并写失败测试**

```ts
import { describe, expect, it } from "vitest";
import { calculateCompositeScore, calculateRoi, filterNews } from "./domain";

describe("domain", () => {
  it("weights business value above technical heat", () => {
    expect(calculateCompositeScore(80, 90)).toBe(86);
  });

  it("calculates annual savings, payback and first-year ROI", () => {
    expect(calculateRoi({ annualCost: 2_000_000, efficiencyGain: 0.18, firstYearInvestment: 180_000 }))
      .toEqual({ annualSavings: 360_000, paybackMonths: 6, firstYearRoi: 100, verdict: "继续验证" });
  });

  it("filters by the fixed AI HOT category", () => {
    const items = [
      { id: "1", title: "模型", summary: "", source: "A", url: "https://a.test", publishedAt: "2026-07-10T00:00:00Z", category: "ai-models" as const },
      { id: "2", title: "产品", summary: "", source: "B", url: "https://b.test", publishedAt: "2026-07-10T00:00:00Z", category: "ai-products" as const },
    ];
    expect(filterNews(items, "ai-models")).toHaveLength(1);
  });
});
```

Run: `npm test -- --run app/lib/domain.test.ts`

Expected: FAIL because `app/lib/domain.ts` does not exist.

- [ ] **Step 3: 实现最小业务模型**

```ts
export type NewsCategory = "ai-models" | "ai-products" | "industry" | "paper" | "tip";
export type NewsItem = { id: string; title: string; summary: string; source: string; url: string; publishedAt: string; category: NewsCategory | null };
export type RoiInput = { annualCost: number; efficiencyGain: number; firstYearInvestment: number };
export type RoiResult = { annualSavings: number; paybackMonths: number; firstYearRoi: number; verdict: "继续验证" | "谨慎试点" | "暂缓" };

export function calculateCompositeScore(technical: number, business: number) {
  return Math.max(0, Math.min(100, Math.round(technical * 0.45 + business * 0.55)));
}

export function calculateRoi(input: RoiInput): RoiResult {
  const annualSavings = Math.max(0, input.annualCost * input.efficiencyGain);
  const paybackMonths = annualSavings > 0 ? Math.round((input.firstYearInvestment / annualSavings) * 12 * 10) / 10 : 0;
  const firstYearRoi = input.firstYearInvestment > 0 ? Math.round(((annualSavings - input.firstYearInvestment) / input.firstYearInvestment) * 100) : 0;
  const verdict = firstYearRoi >= 80 && paybackMonths <= 12 ? "继续验证" : firstYearRoi >= 0 && paybackMonths <= 24 ? "谨慎试点" : "暂缓";
  return { annualSavings, paybackMonths, firstYearRoi, verdict };
}

export function filterNews(items: NewsItem[], category: NewsCategory | "all") {
  return category === "all" ? items : items.filter((item) => item.category === category);
}

export function formatBeijingTime(value: string) {
  return new Intl.DateTimeFormat("zh-CN", { timeZone: "Asia/Shanghai", month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit", hour12: false }).format(new Date(value));
}

export function normalizeNewsItem(value: unknown): NewsItem | null {
  if (!value || typeof value !== "object") return null;
  const row = value as Record<string, unknown>;
  if (!["id", "title", "source", "url", "publishedAt"].every((key) => typeof row[key] === "string")) return null;
  try {
    const url = new URL(String(row.url));
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
  } catch { return null; }
  const allowed: NewsCategory[] = ["ai-models", "ai-products", "industry", "paper", "tip"];
  return { id: String(row.id), title: String(row.title), summary: typeof row.summary === "string" ? row.summary : "", source: String(row.source), url: String(row.url), publishedAt: String(row.publishedAt), category: allowed.includes(row.category as NewsCategory) ? row.category as NewsCategory : null };
}
```

- [ ] **Step 4: 运行单元测试**

Run: `npm test -- --run app/lib/domain.test.ts`

Expected: PASS with 3 tests.

### Task 2: 接入 AI HOT 与 GitHub High Potential 数据

**Files:**
- Create: `app/api/aihot/route.ts`
- Create: `app/lib/fallback-data.ts`
- Create: `scripts/build-github-report.mjs`
- Create: `app/lib/github-report.json`

**Interfaces:**
- Consumes: `NewsItem` from `app/lib/domain.ts`
- Produces: `GET(): Promise<Response>` returning `{ items: NewsItem[], fetchedAt: string, stale: boolean }`
- Produces: `ProjectSignal[]` in `app/lib/github-report.json`

- [ ] **Step 1: 扩展字段校验和综合分测试**

```ts
import { calculateCompositeScore, normalizeNewsItem } from "./domain";

it("rejects an item without an http source URL", () => {
  expect(normalizeNewsItem({ id: "x", title: "x", source: "x", url: "javascript:bad", publishedAt: "2026-07-10T00:00:00Z" })).toBeNull();
});

it("normalizes an unknown category to null", () => {
  expect(normalizeNewsItem({ id: "x", title: "x", summary: "", source: "x", url: "https://x.test", publishedAt: "2026-07-10T00:00:00Z", category: "other" })?.category).toBeNull();
});

it("clamps composite scores", () => {
  expect(calculateCompositeScore(200, 200)).toBe(100);
  expect(calculateCompositeScore(-20, -10)).toBe(0);
});
```

Run: `npm test -- --run app/lib/domain.test.ts`

Expected: FAIL until normalizers are implemented.

- [ ] **Step 2: 实现 AI HOT 同源代理**

The route requests the previous 24 hours from `https://aihot.virxact.com/api/public/items`, sends the required browser User-Agent, accepts only `selected` items, maps fields to `NewsItem`, and returns fallback data with `stale: true` when the upstream response is unavailable.

```ts
const headers = { "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/124 Safari/537.36" };
const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
const upstream = `https://aihot.virxact.com/api/public/items?mode=selected&since=${encodeURIComponent(since)}&take=50`;
```

- [ ] **Step 3: 转换最近一次 GitHub 半日报**

The converter extracts candidate count, section, title, score, source, URL, summary and reasons from the generated Markdown. It emits an array whose project records include `technicalScore`, `businessScore`, `compositeScore`, `stars`, `forks`, `language`, `businessModel`, `moat`, `risk`, and `validationPlan`.

Run: `node scripts/build-github-report.mjs /tmp/github-high-potential/reports/halfday/latest.md app/lib/github-report.json`

Expected: valid JSON containing at least 5 ranked records; if the live report is unavailable, write the explicitly labelled fallback dataset from `app/lib/fallback-data.ts`.

- [ ] **Step 4: 验证数据函数**

Run: `npm test -- --run app/lib/domain.test.ts`

Expected: PASS including validation and score clamp tests.

### Task 3: 构建 Bloomberg 式情报首页

**Files:**
- Modify: `app/page.tsx`
- Create: `app/components/IntelligenceTerminal.tsx`
- Modify: `app/globals.css`
- Modify: `app/layout.tsx`
- Delete: `app/_sites-preview/*`

**Interfaces:**
- Consumes: `NewsItem[]`, `ProjectSignal[]`, `calculateCompositeScore`, `filterNews`
- Produces: accessible sections with ids `today`, `news`, `projects`, `roi`, `method`

- [ ] **Step 1: 写组件渲染测试**

```tsx
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import IntelligenceTerminal from "./IntelligenceTerminal";

describe("IntelligenceTerminal", () => {
  it("renders the complete intelligence navigation and accessible filters", () => {
    render(<IntelligenceTerminal initialNews={[]} projects={[]} stale={false} />);
    expect(screen.getByText("AI 商业雷达")).toBeInTheDocument();
    for (const label of ["今日情报", "AI 新闻", "开源雷达", "商业评估", "方法论"]) expect(screen.getByText(label)).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "ROI 快算" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "全部" })).toHaveAttribute("aria-pressed", "true");
  });
});
```

Run: `npm test -- --run app/components/IntelligenceTerminal.test.tsx`

Expected: FAIL before the component exists.

- [ ] **Step 2: 实现页面结构与真实中文文案**

Build the header, ticker, three-column first viewport, AI news desk, project ranking table, ROI section and methodology footer. Use actual fetched or labelled fallback data; never render infrastructure parameters or API paths in the UI.

- [ ] **Step 3: 实现视觉系统**

Use CSS custom properties `--ink: #0b0b0b`, `--paper: #f7f4ed`, `--signal: #ff5a1f`, `--up: #138a55`, `--down: #c6302c`; use 1px hard dividers, square controls, compact type, a 12-column desktop grid, a two-column tablet grid, and a single-column mobile layout below 720px.

- [ ] **Step 4: 更新元数据并移除 starter**

Set title to `AI 商业雷达｜MBA/DBA 每日 AI 商业情报`, description to `从企业家视角筛选 AI 新闻与高潜开源项目，用战略、商业模式和 ROI 框架形成企业行动。`, remove preview imports and the temporary metadata marker.

- [ ] **Step 5: 运行渲染测试**

Run: `npm test -- --run app/components/IntelligenceTerminal.test.tsx`

Expected: PASS for structure, links and filter accessibility.

### Task 4: 完成筛选、详情、收藏与 ROI 交互

**Files:**
- Modify: `app/components/IntelligenceTerminal.tsx`
- Modify: `app/lib/domain.ts`
- Modify: `app/lib/domain.test.ts`
- Modify: `app/globals.css`

**Interfaces:**
- Consumes: `calculateRoi`, `filterNews`, `ProjectSignal`
- Produces: keyboard-accessible project drawer and localStorage key `ai-business-radar:saved-projects`

- [ ] **Step 1: 写交互测试**

```tsx
it("filters news and opens a project detail dialog", async () => {
  const user = userEvent.setup();
  render(<IntelligenceTerminal initialNews={newsFixture} projects={projectFixture} stale={false} />);
  await user.click(screen.getByRole("button", { name: "模型发布" }));
  expect(screen.queryByText("产品样例")).not.toBeInTheDocument();
  await user.click(screen.getByRole("button", { name: /查看 project-one/ }));
  expect(screen.getByRole("dialog", { name: "project-one 商业评估" })).toBeInTheDocument();
  await user.keyboard("{Escape}");
  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
});

it("persists saved project ids", async () => {
  const user = userEvent.setup();
  render(<IntelligenceTerminal initialNews={newsFixture} projects={projectFixture} stale={false} />);
  await user.click(screen.getByRole("button", { name: /收藏 project-one/ }));
  expect(JSON.parse(localStorage.getItem("ai-business-radar:saved-projects") || "[]")).toEqual(["project-one"]);
});
```

Run: `npm test -- --run app/components/IntelligenceTerminal.test.tsx app/lib/domain.test.ts`

Expected: FAIL for unimplemented interactions.

- [ ] **Step 2: 实现交互**

Use buttons with `aria-pressed`, a drawer with `role="dialog"`, an explicit close button, Escape handling, and focus restoration. Persist only project ids. Clamp efficiency to 0–100%, annual cost to non-negative values and investment to at least 1 yuan.

- [ ] **Step 3: 实现空状态与失败状态**

Display “当前筛选暂无条目” with a clear-filter button, “数据暂未刷新” for stale AI data, and “演示数据” beside fallback GitHub projects.

- [ ] **Step 4: 运行全部测试**

Run: `npm test -- --run`

Expected: all domain and component tests PASS.

### Task 5: 社交卡、生产构建与发布

**Files:**
- Create: `public/og.png`
- Modify: `app/layout.tsx`
- Modify: `.openai/hosting.json` only if required by generated Sites configuration

**Interfaces:**
- Consumes: final site palette, headline and visual motifs
- Produces: a production build and deployed Sites URL

- [ ] **Step 1: 生成并检查社交分享卡**

Generate exactly one landscape card using the finished brand palette and the exact title `AI 商业雷达`, subtitle `MBA/DBA 每日 AI 商业情报`, and motifs of an orange signal strip, compact data grid and project score. Inspect text before wiring it to metadata.

- [ ] **Step 2: 配置 Open Graph 与 X 元数据**

Use the incoming request host to form the absolute `/og.png` URL. Omit the image metadata if the card text is incorrect after one retry.

- [ ] **Step 3: 执行生产构建**

Run: `npm run build`

Expected: successful Cloudflare Worker-compatible ESM output with no TypeScript errors.

- [ ] **Step 4: 发布到 Sites**

Use the Sites hosting workflow against the validated project.

Expected: a publicly accessible Sites URL displaying the finished terminal.

- [ ] **Step 5: 停止本地开发服务并报告结果**

Return the deployed URL as the primary deliverable and summarize live AI news, GitHub radar, business scoring, ROI calculator and responsive behavior.
