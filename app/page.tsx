import IntelligenceTerminal from "./components/IntelligenceTerminal";
import { fallbackNews, projects, reportMeta } from "./lib/fallback-data";

export default function Home() {
  return (
    <IntelligenceTerminal
      initialNews={fallbackNews}
      projects={projects}
      reportMeta={reportMeta}
    />
  );
}
