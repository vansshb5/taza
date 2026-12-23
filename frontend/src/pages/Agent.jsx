import { useTranslation } from "react-i18next";
import { Bot, Sparkles, ShieldCheck, Database, TrendingUp, AlertTriangle } from "lucide-react";
import PageContainer from "../components/layout/PageContainer";
import Card from "../components/ui/Card";
import ChatWindow from "../components/agent/ChatWindow";
import { useBatches } from "../hooks/useBatches";

export default function Agent() {
  const { t } = useTranslation();
  const { batches } = useBatches();

  const totalBatches = batches.length;
  const highRisk = batches.filter((b) => b.spoilageRisk != null && b.spoilageRisk >= 70).length;
  const analyzed = batches.filter((b) => b.freshness != null).length;

  return (
    <PageContainer
      title={t("agent.title", "Ops Agent")}
      subtitle={t("agent.subtitle", "Interactive AI intelligence for produce inventory, spoilage risks, and logistics")}
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT / SIDEBAR CONTEXT PANEL */}
        <div className="lg:col-span-4 space-y-4">
          {/* Status Card */}
          <Card className="border-border">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-brand-100 text-brand-900 flex items-center justify-center shrink-0">
                <Bot size={20} />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                  <h3 className="text-sm font-bold text-ink">
                    {t("agent.status", "Online & Grounded")}
                  </h3>
                </div>
                <p className="text-xs text-muted mt-1 leading-relaxed">
                  {t("agent.connectedDesc", "Connected to MongoDB real-time batch data")}
                </p>
              </div>
            </div>

            {/* Inventory Snapshot */}
            <div className="mt-4 pt-3.5 border-t border-border space-y-2">
              <span className="text-[11px] font-bold text-muted uppercase tracking-wider block">
                {t("agent.inventorySnapshot", "Inventory Snapshot")}
              </span>
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="p-2 rounded-lg bg-bg border border-border/60">
                  <span className="block text-sm font-mono font-bold text-ink">{totalBatches}</span>
                  <span className="text-[10px] text-muted">{t("agent.activeBatches", "Active")}</span>
                </div>
                <div className="p-2 rounded-lg bg-red-50 border border-red-200">
                  <span className="block text-sm font-mono font-bold text-red-700">{highRisk}</span>
                  <span className="text-[10px] text-red-700">{t("agent.atRiskBatches", "At Risk")}</span>
                </div>
                <div className="p-2 rounded-lg bg-green-50 border border-green-200">
                  <span className="block text-sm font-mono font-bold text-green-700">{analyzed}</span>
                  <span className="text-[10px] text-green-700">{t("agent.analyzedCoverage", "Analyzed")}</span>
                </div>
              </div>
            </div>
          </Card>

          {/* Capabilities Card */}
          <Card className="border-border space-y-3">
            <h4 className="text-xs font-bold text-ink uppercase tracking-wider flex items-center gap-1.5">
              <Sparkles size={14} className="text-brand-700" />
              {t("agent.capabilitiesTitle", "Agent Capabilities")}
            </h4>
            <ul className="space-y-2.5 text-xs text-muted">
              <li className="flex items-start gap-2">
                <TrendingUp size={14} className="text-brand-700 shrink-0 mt-0.5" />
                <span>{t("agent.cap1", "Real-time freshness & shelf-life ranking")}</span>
              </li>
              <li className="flex items-start gap-2">
                <Database size={14} className="text-brand-700 shrink-0 mt-0.5" />
                <span>{t("agent.cap2", "Route & cold-chain distribution advice")}</span>
              </li>
              <li className="flex items-start gap-2">
                <AlertTriangle size={14} className="text-brand-700 shrink-0 mt-0.5" />
                <span>{t("agent.cap3", "Spoilage loss estimation & prevention")}</span>
              </li>
              <li className="flex items-start gap-2">
                <ShieldCheck size={14} className="text-brand-700 shrink-0 mt-0.5" />
                <span>{t("agent.cap4", "Dynamic discount & rescue strategy")}</span>
              </li>
            </ul>
          </Card>
        </div>

        {/* RIGHT / MAIN CHAT AREA */}
        <div className="lg:col-span-8">
          <ChatWindow />
        </div>
      </div>
    </PageContainer>
  );
}
