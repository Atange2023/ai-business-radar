"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  calculateRoi,
  filterNews,
  formatBeijingTime,
  getBusinessLens,
  type NewsCategory,
  type NewsItem,
  type ProjectSignal,
} from "../lib/domain";

const categoryOptions: Array<{
  value: NewsCategory | "all";
  label: string;
}> = [
  { value: "all", label: "全部" },
  { value: "ai-models", label: "模型发布" },
  { value: "ai-products", label: "产品更新" },
  { value: "industry", label: "行业动态" },
  { value: "paper", label: "论文研究" },
  { value: "tip", label: "技巧与观点" },
];

const categoryLabels: Record<NewsCategory, string> = {
  "ai-models": "模型",
  "ai-products": "产品",
  industry: "行业",
  paper: "研究",
  tip: "观点",
};

type Props = {
  initialNews: NewsItem[];
  projects: ProjectSignal[];
  reportMeta: {
    generatedAt: string;
    window: string;
    candidates: number;
    sourceMix: string;
  };
};

export default function IntelligenceTerminal({
  initialNews,
  projects,
  reportMeta,
}: Props) {
  const [news, setNews] = useState(initialNews);
  const [category, setCategory] = useState<NewsCategory | "all">("all");
  const [stale, setStale] = useState(false);
  const [selectedProject, setSelectedProject] =
    useState<ProjectSignal | null>(null);
  const [savedProjects, setSavedProjects] = useState<string[]>([]);
  const [annualCost, setAnnualCost] = useState(2_000_000);
  const [efficiencyGain, setEfficiencyGain] = useState(18);
  const [investment, setInvestment] = useState(180_000);
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    fetch("/api/aihot")
      .then((response) => response.json())
      .then((payload: { items?: NewsItem[]; stale?: boolean }) => {
        if (payload.items?.length) setNews(payload.items);
        setStale(Boolean(payload.stale));
      })
      .catch(() => setStale(true));

    try {
      const saved = JSON.parse(
        localStorage.getItem("ai-business-radar:saved-projects") ?? "[]",
      );
      if (Array.isArray(saved)) setSavedProjects(saved);
    } catch {
      setSavedProjects([]);
    }
  }, []);

  useEffect(() => {
    if (!selectedProject) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSelectedProject(null);
        triggerRef.current?.focus();
      }
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [selectedProject]);

  const visibleNews = useMemo(
    () => filterNews(news, category),
    [news, category],
  );
  const lead = news[0] ?? initialNews[0];
  const leadLens = getBusinessLens(lead);
  const roi = calculateRoi({
    annualCost,
    efficiencyGain: efficiencyGain / 100,
    firstYearInvestment: investment,
  });

  const toggleSaved = (projectId: string) => {
    const next = savedProjects.includes(projectId)
      ? savedProjects.filter((id) => id !== projectId)
      : [...savedProjects, projectId];
    setSavedProjects(next);
    localStorage.setItem(
      "ai-business-radar:saved-projects",
      JSON.stringify(next),
    );
  };

  return (
    <main className="terminal-shell">
      <header className="masthead">
        <div className="utility-bar">
          <span>中国 · 商学院 AI 商业情报</span>
          <span>北京时间 2026.07.10</span>
          <span className={stale ? "status-warn" : "status-live"}>
            {stale ? "数据暂未刷新" : "● LIVE"}
          </span>
        </div>
        <div className="brand-row">
          <a className="brand" href="#today" aria-label="AI 商业雷达首页">
            <span className="brand-mark">AI</span>
            <span>商业雷达</span>
          </a>
          <p>MBA / DBA DAILY INTELLIGENCE</p>
          <a className="brief-button" href="#method">
            阅读方法 →
          </a>
        </div>
        <nav className="main-nav" aria-label="主导航">
          <a href="#today">今日情报</a>
          <a href="#news">AI 新闻</a>
          <a href="#projects">开源雷达</a>
          <a href="#roi">商业评估</a>
          <a href="#method">方法论</a>
        </nav>
      </header>

      <section className="ticker" aria-label="今日情报指标">
        <div className="ticker-label">今日信号</div>
        <div className="ticker-item">
          <span>AI HOT 精选</span>
          <strong>{news.length}</strong>
          <em className="up">24H</em>
        </div>
        <div className="ticker-item">
          <span>模型 / 产品</span>
          <strong>
            {
              news.filter(
                (item) =>
                  item.category === "ai-models" ||
                  item.category === "ai-products",
              ).length
            }
          </strong>
          <em className="up">↑</em>
        </div>
        <div className="ticker-item">
          <span>高潜候选</span>
          <strong>{reportMeta.candidates}</strong>
          <em>12H</em>
        </div>
        <div className="ticker-item">
          <span>商业分最高</span>
          <strong>{Math.max(...projects.map((project) => project.businessScore))}</strong>
          <em className="up">/100</em>
        </div>
        <div className="ticker-item">
          <span>已收藏</span>
          <strong>{savedProjects.length}</strong>
          <em>本机</em>
        </div>
      </section>

      <section className="lead-grid" id="today">
        <article className="lead-story">
          <div className="eyebrow-row">
            <span className="signal-tag">今日头条</span>
            <span>{categoryLabels[lead.category ?? "industry"]}</span>
            <span>{formatBeijingTime(lead.publishedAt)}</span>
          </div>
          <h1>{lead.title}</h1>
          <p className="lead-summary">{lead.summary}</p>
          <div className="executive-callout">
            <span>企业家判断</span>
            <strong>{leadLens.label}</strong>
            <p>{leadLens.implication}</p>
            <p className="action-line">行动：{leadLens.action}</p>
          </div>
          <a
            className="source-link"
            href={lead.url}
            target="_blank"
            rel="noreferrer"
          >
            阅读原始来源 · {lead.source} ↗
          </a>
        </article>

        <section className="news-pulse" aria-labelledby="pulse-title">
          <div className="section-kicker" id="pulse-title">
            <span>持续更新</span>
            <strong>NEWS PULSE</strong>
          </div>
          {news.slice(1, 6).map((item, index) => (
            <article className="pulse-item" key={item.id}>
              <span className="pulse-index">0{index + 1}</span>
              <div>
                <a href={item.url} target="_blank" rel="noreferrer">
                  {item.title}
                </a>
                <p>
                  {item.source} · {formatBeijingTime(item.publishedAt)}
                </p>
              </div>
            </article>
          ))}
        </section>

        <aside className="radar-rail" aria-labelledby="radar-rail-title">
          <div className="section-kicker dark" id="radar-rail-title">
            <span>12H SCAN</span>
            <strong>GITHUB RADAR</strong>
          </div>
          {projects.slice(0, 3).map((project, index) => (
            <article className="rail-project" key={project.id}>
              <div className="score-orbit">
                <strong>{project.compositeScore}</strong>
                <span>综合分</span>
              </div>
              <div>
                <span className="rank">#{index + 1}</span>
                <h2>{project.name}</h2>
                <p>{project.category}</p>
                <button
                  type="button"
                  onClick={(event) => {
                    triggerRef.current = event.currentTarget;
                    setSelectedProject(project);
                  }}
                  aria-label={`查看 ${project.name}`}
                >
                  商业拆解 →
                </button>
              </div>
            </article>
          ))}
          <p className="rail-meta">{reportMeta.sourceMix}</p>
        </aside>
      </section>

      <section className="news-desk" id="news">
        <div className="section-heading">
          <div>
            <span>01 / DAILY SIGNALS</span>
            <h2>AI 新闻 · 企业家视角</h2>
          </div>
          <p>从“发生了什么”推进到“谁的利润池会变化”。</p>
        </div>
        <div className="filter-bar" aria-label="新闻分类筛选">
          {categoryOptions.map((option) => (
            <button
              type="button"
              key={option.value}
              aria-pressed={category === option.value}
              onClick={() => setCategory(option.value)}
            >
              {option.label}
            </button>
          ))}
        </div>
        {visibleNews.length ? (
          <div className="news-grid">
            {visibleNews.slice(0, 12).map((item, index) => {
              const lens = getBusinessLens(item);
              return (
                <article className="news-card" key={item.id}>
                  <div className="card-meta">
                    <span>{String(index + 1).padStart(2, "0")}</span>
                    <span>{categoryLabels[item.category ?? "industry"]}</span>
                    <span>{formatBeijingTime(item.publishedAt)}</span>
                  </div>
                  <h3>{item.title}</h3>
                  <p>{item.summary || "原始来源暂未提供摘要。"}</p>
                  <div className="lens-strip">
                    <strong>{lens.label}</strong>
                    <span>{lens.implication}</span>
                  </div>
                  <a href={item.url} target="_blank" rel="noreferrer">
                    {item.source} ↗
                  </a>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="empty-state">
            <p>当前筛选暂无条目。</p>
            <button type="button" onClick={() => setCategory("all")}>
              清除筛选
            </button>
          </div>
        )}
      </section>

      <section className="project-section" id="projects">
        <div className="section-heading inverse">
          <div>
            <span>02 / OPEN-SOURCE ALPHA</span>
            <h2>高潜开源项目雷达</h2>
          </div>
          <p>
            技术信号 45% + 商业潜力 55% · {reportMeta.window} · {reportMeta.generatedAt}
          </p>
        </div>
        <div className="project-table" role="table" aria-label="高潜开源项目排行">
          <div className="project-row project-head" role="row">
            <span role="columnheader">排名 / 项目</span>
            <span role="columnheader">赛道</span>
            <span role="columnheader">技术信号</span>
            <span role="columnheader">商业潜力</span>
            <span role="columnheader">综合分</span>
            <span role="columnheader">行动</span>
          </div>
          {projects.map((project, index) => (
            <div className="project-row" role="row" key={project.id}>
              <div role="cell" className="project-identity">
                <span>{String(index + 1).padStart(2, "0")}</span>
                <div>
                  <a href={project.url} target="_blank" rel="noreferrer">
                    {project.name} ↗
                  </a>
                  <p>{project.description}</p>
                </div>
              </div>
              <span role="cell" data-label="赛道">
                {project.category}
              </span>
              <span role="cell" data-label="技术信号">
                {project.technicalScore}
              </span>
              <span role="cell" data-label="商业潜力" className="business-score">
                {project.businessScore}
              </span>
              <strong role="cell" data-label="综合分">
                {project.compositeScore}
              </strong>
              <div role="cell" className="row-actions">
                <button
                  type="button"
                  onClick={(event) => {
                    triggerRef.current = event.currentTarget;
                    setSelectedProject(project);
                  }}
                  aria-label={`查看 ${project.name}`}
                >
                  评估
                </button>
                <button
                  type="button"
                  className={
                    savedProjects.includes(project.id) ? "is-saved" : ""
                  }
                  onClick={() => toggleSaved(project.id)}
                  aria-label={`${
                    savedProjects.includes(project.id) ? "取消收藏" : "收藏"
                  } ${project.name}`}
                >
                  {savedProjects.includes(project.id) ? "已存" : "+"}
                </button>
              </div>
            </div>
          ))}
        </div>
        <p className="source-note">
          数据源：github-high-potential · 本次共扫描 {reportMeta.candidates} 个候选。技术热度不等于商业价值，综合分用于安排验证顺序。
        </p>
      </section>

      <section className="roi-section" id="roi">
        <div className="roi-copy">
          <span>03 / ROI WORKBENCH</span>
          <h2>把“感觉有用”变成投资假设</h2>
          <p>
            输入一个真实流程的成本、可实现的效率提升和首年投入。结果只用于情景判断，真正的决策应由小范围试点数据校准。
          </p>
          <div className="roi-rule">
            <strong>决策纪律</strong>
            <p>回收期 &lt; 12 个月：继续验证</p>
            <p>回收期 12–24 个月：谨慎试点</p>
            <p>收益为负或不可测：暂缓扩张</p>
          </div>
        </div>
        <div className="roi-calculator">
          <h2>ROI 快算</h2>
          <label>
            当前流程年成本（元）
            <input
              type="number"
              min="0"
              value={annualCost}
              onChange={(event) =>
                setAnnualCost(Math.max(0, Number(event.target.value)))
              }
            />
          </label>
          <label>
            预计效率提升（%）
            <input
              type="number"
              min="0"
              max="100"
              value={efficiencyGain}
              onChange={(event) =>
                setEfficiencyGain(
                  Math.max(0, Math.min(100, Number(event.target.value))),
                )
              }
            />
          </label>
          <label>
            首年投入（元）
            <input
              type="number"
              min="1"
              value={investment}
              onChange={(event) =>
                setInvestment(Math.max(1, Number(event.target.value)))
              }
            />
          </label>
          <div className="roi-results" aria-live="polite">
            <div>
              <span>预计年节省</span>
              <strong>¥{roi.annualSavings.toLocaleString("zh-CN")}</strong>
            </div>
            <div>
              <span>回收期</span>
              <strong>{roi.paybackMonths || "—"} 个月</strong>
            </div>
            <div>
              <span>首年 ROI</span>
              <strong>{roi.firstYearRoi}%</strong>
            </div>
            <div className={`verdict verdict-${roi.verdict}`}>
              <span>建议</span>
              <strong>{roi.verdict}</strong>
            </div>
          </div>
        </div>
      </section>

      <section className="method-section" id="method">
        <div className="section-heading">
          <div>
            <span>04 / METHOD</span>
            <h2>从技术信号到企业核心竞争力</h2>
          </div>
          <p>把新闻消费变成持续的组织学习闭环。</p>
        </div>
        <div className="method-grid">
          <article>
            <span className="method-number">01</span>
            <h3>AI HOT · 发现变化</h3>
            <p>默认读取近 24 小时中文精选，按模型、产品、行业、研究和观点分层，保留原始来源。</p>
          </article>
          <article>
            <span className="method-number">02</span>
            <h3>High Potential · 捕捉弱信号</h3>
            <p>用新鲜度、相关性、增长速度、讨论度和新颖性扫描 GitHub、HN、ArXiv 与 RSS。</p>
          </article>
          <article>
            <span className="method-number">03</span>
            <h3>MBA / DBA · 形成判断</h3>
            <p>追问客户是谁、预算从哪里来、价值链如何变化、回收期多长，以及护城河能否持续。</p>
          </article>
          <article className="method-question">
            <span>今日课堂问题</span>
            <h3>当算力从内部资源变成可交易商品，谁会获得新的定价权？</h3>
            <p>用交易成本理论与资源基础观分别作答，再给出一个可验证的企业行动。</p>
          </article>
        </div>
      </section>

      <footer className="site-footer">
        <div className="footer-brand">AI 商业雷达</div>
        <p>每日筛选技术变化，长期沉淀企业判断力。</p>
        <div>
          <a href="https://aihot.virxact.com" target="_blank" rel="noreferrer">
            AI HOT ↗
          </a>
          <a
            href="https://github.com/PnakotusLabs/github-high-potential"
            target="_blank"
            rel="noreferrer"
          >
            GitHub High Potential ↗
          </a>
        </div>
      </footer>

      {selectedProject ? (
        <div className="drawer-backdrop" onMouseDown={() => setSelectedProject(null)}>
          <aside
            className="project-drawer"
            role="dialog"
            aria-modal="true"
            aria-label={`${selectedProject.name} 商业评估`}
            onMouseDown={(event) => event.stopPropagation()}
          >
            <button
              className="drawer-close"
              type="button"
              onClick={() => {
                setSelectedProject(null);
                triggerRef.current?.focus();
              }}
              aria-label="关闭项目评估"
            >
              ×
            </button>
            <span className="drawer-kicker">商业拆解 / {selectedProject.sourceLabel}</span>
            <h2>{selectedProject.name}</h2>
            <p className="drawer-description">{selectedProject.description}</p>
            <div className="drawer-scores">
              <div>
                <span>技术信号</span>
                <strong>{selectedProject.technicalScore}</strong>
              </div>
              <div>
                <span>商业潜力</span>
                <strong>{selectedProject.businessScore}</strong>
              </div>
              <div>
                <span>综合分</span>
                <strong>{selectedProject.compositeScore}</strong>
              </div>
            </div>
            <dl className="drawer-analysis">
              <div>
                <dt>潜在客户</dt>
                <dd>{selectedProject.customer}</dd>
              </div>
              <div>
                <dt>商业模式</dt>
                <dd>{selectedProject.businessModel}</dd>
              </div>
              <div>
                <dt>可持续护城河</dt>
                <dd>{selectedProject.moat}</dd>
              </div>
              <div>
                <dt>主要风险</dt>
                <dd>{selectedProject.risk}</dd>
              </div>
              <div className="validation-plan">
                <dt>30 天验证建议</dt>
                <dd>{selectedProject.validationPlan}</dd>
              </div>
            </dl>
            <div className="drawer-actions">
              <button
                type="button"
                onClick={() => toggleSaved(selectedProject.id)}
              >
                {savedProjects.includes(selectedProject.id)
                  ? "移出观察清单"
                  : "加入观察清单"}
              </button>
              <a
                href={selectedProject.url}
                target="_blank"
                rel="noreferrer"
              >
                查看 GitHub ↗
              </a>
            </div>
          </aside>
        </div>
      ) : null}
    </main>
  );
}
