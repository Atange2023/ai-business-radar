export type NewsCategory =
  | "ai-models"
  | "ai-products"
  | "industry"
  | "paper"
  | "tip";

export type NewsItem = {
  id: string;
  title: string;
  summary: string;
  source: string;
  url: string;
  publishedAt: string;
  category: NewsCategory | null;
};

export type ProjectSignal = {
  id: string;
  name: string;
  description: string;
  url: string;
  technicalScore: number;
  businessScore: number;
  compositeScore: number;
  stars: number;
  forks: number;
  language: string;
  category: string;
  stage: string;
  customer: string;
  businessModel: string;
  moat: string;
  risk: string;
  validationPlan: string;
  sourceLabel?: string;
};

export type RoiInput = {
  annualCost: number;
  efficiencyGain: number;
  firstYearInvestment: number;
};

export type RoiResult = {
  annualSavings: number;
  paybackMonths: number;
  firstYearRoi: number;
  verdict: "继续验证" | "谨慎试点" | "暂缓";
};

export type BusinessLens = {
  label: string;
  implication: string;
  action: string;
};

const categories: NewsCategory[] = [
  "ai-models",
  "ai-products",
  "industry",
  "paper",
  "tip",
];

export function calculateCompositeScore(
  technical: number,
  business: number,
) {
  return Math.max(
    0,
    Math.min(100, Math.round(technical * 0.45 + business * 0.55)),
  );
}

export function calculateRoi(input: RoiInput): RoiResult {
  const annualCost = Math.max(0, input.annualCost);
  const efficiencyGain = Math.max(0, Math.min(1, input.efficiencyGain));
  const investment = Math.max(1, input.firstYearInvestment);
  const annualSavings = Math.round(annualCost * efficiencyGain);
  const paybackMonths =
    annualSavings > 0
      ? Math.round((investment / annualSavings) * 120) / 10
      : 0;
  const firstYearRoi = Math.round(
    ((annualSavings - investment) / investment) * 100,
  );
  const verdict =
    firstYearRoi >= 80 && paybackMonths <= 12
      ? "继续验证"
      : firstYearRoi >= 0 && paybackMonths <= 24
        ? "谨慎试点"
        : "暂缓";

  return { annualSavings, paybackMonths, firstYearRoi, verdict };
}

export function filterNews(
  items: NewsItem[],
  category: NewsCategory | "all",
) {
  return category === "all"
    ? items
    : items.filter((item) => item.category === category);
}

export function formatBeijingTime(value: string) {
  return new Intl.DateTimeFormat("zh-CN", {
    timeZone: "Asia/Shanghai",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(new Date(value));
}

export function normalizeNewsItem(value: unknown): NewsItem | null {
  if (!value || typeof value !== "object") return null;
  const row = value as Record<string, unknown>;

  if (
    !["id", "title", "source", "url", "publishedAt"].every(
      (key) => typeof row[key] === "string",
    )
  ) {
    return null;
  }

  try {
    const url = new URL(String(row.url));
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
  } catch {
    return null;
  }

  return {
    id: String(row.id),
    title: String(row.title),
    summary: typeof row.summary === "string" ? row.summary : "",
    source: String(row.source),
    url: String(row.url),
    publishedAt: String(row.publishedAt),
    category: categories.includes(row.category as NewsCategory)
      ? (row.category as NewsCategory)
      : null,
  };
}

export function getBusinessLens(item: NewsItem): BusinessLens {
  const lenses: Record<NewsCategory, BusinessLens> = {
    "ai-models": {
      label: "能力边界变化",
      implication: "新的模型能力可能重写既有流程的成本、质量与专业分工。",
      action: "从企业任务清单中挑选一个高频、高成本环节，在两周内做小样验证。",
    },
    "ai-products": {
      label: "产品化窗口",
      implication: "工具层正在把模型能力封装成可采购、可部署的业务方案。",
      action: "比较自建、开源和采购三种路径，先计算切换成本与首年回收期。",
    },
    industry: {
      label: "利润池迁移",
      implication: "资本、算力与渠道的重新配置可能改变行业议价权。",
      action: "更新价值链地图，标出成本下降最快和新增预算最明确的两个环节。",
    },
    paper: {
      label: "前沿储备",
      implication: "研究信号尚未等于成熟产品，但可能提前暴露下一轮能力曲线。",
      action: "纳入季度技术雷达，设置可验证里程碑而不是立即扩大投入。",
    },
    tip: {
      label: "管理认知",
      implication: "观点与实践样本可用于校正组织对 AI 的预期和风险偏好。",
      action: "在管理会上用一个真实业务指标检验该观点，避免只讨论技术叙事。",
    },
  };

  return lenses[item.category ?? "industry"];
}
