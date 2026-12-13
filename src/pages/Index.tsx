import Sidebar from "@/components/Sidebar";
import PromptGrid from "@/components/PromptGrid";
import SiteTopBar from "@/components/SiteTopBar";
import RouteBanner from "@/components/RouteBanner";
import { useSeo } from "@/hooks/useSeo";
import { useViewPref } from "@/hooks/useViewPref";
import { ProPopupPages } from "@/components/ProPopup";

const Index = () => {
  const [view, pickView] = useViewPref("il-pages-view", "crate");

  useSeo({
    title: "Landing Pages — One-Shot HTML Library",
    description:
      "Premium landing pages built for humans and agents. Each one is a single HTML file with no dependencies, plus the one-shot prompt that builds it. Copy it, remix it, ship it. Free and MIT.",
    canonical: "/pages",
  });
  return (
  <div className="app-layout">
    <Sidebar />
    <main>
      <SiteTopBar />
      {view === "grid" && (
      <RouteBanner
        tone="pages"
        title="LANDING PAGES"
        description="Premium pages built for humans and agents. One file. No dependencies. Copy it, remix it, ship it."
      />
      )}
      <PromptGrid views={{ view, pick: pickView }} />
    </main>
    <ProPopupPages />
  </div>
  );
};

export default Index;
