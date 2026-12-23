import { useState, useMemo } from "react";
import { useTranslation } from "react-i18next";
import { motion, AnimatePresence } from "framer-motion";
import {
  ListChecks,
  AlertTriangle,
  TrendingDown,
  Coins,
  Search,
  Filter,
  CheckCircle2,
  Sparkles,
  ArrowRight,
  Truck,
} from "lucide-react";
import PageContainer from "../components/layout/PageContainer";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import RecommendationCard from "../components/recommendations/RecommendationCard";
import Loader from "../components/ui/Loader";
import EmptyState from "../components/ui/EmptyState";
import Modal from "../components/ui/Modal";
import { useRecommendations } from "../hooks/useRecommendations";
import { formatKg, formatInr } from "../utils/formatting";

export default function Recommendations() {
  const { t } = useTranslation();
  const { recommendations, loading, error } = useRecommendations();

  const [search, setSearch] = useState("");
  const [urgencyFilter, setUrgencyFilter] = useState("all");
  const [actionFilter, setActionFilter] = useState("all");
  const [executingRec, setExecutingRec] = useState(null);
  const [executedIds, setExecutedIds] = useState([]);
  const [dispatchSuccess, setDispatchSuccess] = useState(false);

  // Filter recommendations
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return recommendations.filter((r) => {
      const matchSearch =
        !q ||
        (r.batchId && r.batchId.toLowerCase().includes(q)) ||
        (r.produce && r.produce.toLowerCase().includes(q)) ||
        (r.action && r.action.toLowerCase().includes(q));

      const matchUrgency =
        urgencyFilter === "all" || (r.urgency || "").toLowerCase() === urgencyFilter.toLowerCase();

      const actionLower = (r.action || "").toLowerCase();
      let matchAction = actionFilter === "all";
      if (actionFilter === "sell") matchAction = actionLower.includes("sell");
      if (actionFilter === "move") matchAction = actionLower.includes("move") || actionLower.includes("ship");
      if (actionFilter === "discount") matchAction = actionLower.includes("discount");
      if (actionFilter === "process") matchAction = actionLower.includes("processing") || actionLower.includes("redirect");

      return matchSearch && matchUrgency && matchAction;
    });
  }, [recommendations, search, urgencyFilter, actionFilter]);

  // Aggregate stats
  const stats = useMemo(() => {
    const total = recommendations.length;
    const urgent = recommendations.filter((r) => (r.urgency || "").toLowerCase() === "high").length;
    const totalWasteKg = recommendations.reduce((sum, r) => sum + (Number(r.quantityKg) || 0), 0);
    // Average ₹40/kg estimated produce value
    const estValue = Math.round(totalWasteKg * 42);

    return { total, urgent, totalWasteKg, estValue };
  }, [recommendations]);

  function handleConfirmDispatch() {
    if (!executingRec) return;
    setDispatchSuccess(true);
    setExecutedIds((prev) => [...prev, executingRec.id]);
    setTimeout(() => {
      setDispatchSuccess(false);
      setExecutingRec(null);
    }, 1200);
  }

  return (
    <PageContainer
      title={t("recommendations.title", "Recommendations")}
      subtitle={t("recommendations.subtitle", "AI-generated actions to reduce waste and maximize recovery value")}
    >
      <div className="space-y-6">
        {/* STATS OVERVIEW */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="hover:shadow-pop transition-shadow">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-muted uppercase tracking-wider">
                {t("recommendations.stats.total", "Total Recommendations")}
              </span>
              <ListChecks size={16} className="text-brand-700" />
            </div>
            <p className="text-2xl font-bold font-mono text-ink mt-2">{stats.total}</p>
            <p className="text-[11px] text-muted mt-1">Active AI action plans</p>
          </Card>

          <Card className="hover:shadow-pop transition-shadow">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-muted uppercase tracking-wider">
                {t("recommendations.stats.urgent", "Urgent Actions")}
              </span>
              <AlertTriangle size={16} className="text-risk-high" />
            </div>
            <p className="text-2xl font-bold font-mono text-risk-high mt-2">{stats.urgent}</p>
            <p className="text-[11px] text-risk-high font-medium mt-1">Requires same-day dispatch</p>
          </Card>

          <Card className="hover:shadow-pop transition-shadow">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-muted uppercase tracking-wider">
                {t("recommendations.stats.wasteAvoided", "Waste Avoided")}
              </span>
              <TrendingDown size={16} className="text-green-600" />
            </div>
            <p className="text-2xl font-bold font-mono text-ink mt-2">{formatKg(stats.totalWasteKg)}</p>
            <p className="text-[11px] text-muted mt-1">Redirected from landfill</p>
          </Card>

          <Card className="hover:shadow-pop transition-shadow">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-muted uppercase tracking-wider">
                {t("recommendations.stats.valueRecovered", "Recovered Value")}
              </span>
              <Coins size={16} className="text-lime-700" />
            </div>
            <p className="text-2xl font-bold font-mono text-brand-700 mt-2">{formatInr(stats.estValue)}</p>
            <p className="text-[11px] text-muted mt-1">Preserved revenue</p>
          </Card>
        </div>

        {/* CONTROLS & FILTERS */}
        <div className="flex flex-col gap-3.5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            {/* Search */}
            <div className="relative w-full md:max-w-md">
              <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t("recommendations.filters.searchPlaceholder", "Search by batch ID or crop...")}
                className="w-full rounded-xl border border-border bg-white pl-10 pr-4 py-2.5 text-sm outline-none focus:border-brand-500 transition-colors shadow-sm"
              />
            </div>

            {/* Urgency Filter */}
            <div className="flex items-center gap-1.5 flex-wrap">
              {[
                { key: "all", label: t("recommendations.filters.allUrgency", "All Urgencies") },
                { key: "high", label: t("recommendations.filters.urgent", "Urgent") },
                { key: "medium", label: t("recommendations.filters.soon", "Soon") },
                { key: "low", label: t("recommendations.filters.routine", "Routine") },
              ].map(({ key, label }) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setUrgencyFilter(key)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                    urgencyFilter === key
                      ? "bg-brand-700 text-white border-brand-700 shadow-sm"
                      : "bg-white text-muted border-border hover:text-ink hover:bg-bg"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Action Filter Pills */}
          <div className="flex items-center gap-2 flex-wrap text-xs">
            <span className="text-muted font-medium flex items-center gap-1 mr-1">
              <Filter size={12} /> Action:
            </span>
            {[
              { key: "all", label: t("recommendations.filters.allActions", "All Actions") },
              { key: "sell", label: t("recommendations.filters.sellLocal", "Sell Locally") },
              { key: "move", label: t("recommendations.filters.moveMarket", "Move to Market") },
              { key: "discount", label: t("recommendations.filters.discount", "Discount") },
              { key: "process", label: t("recommendations.filters.process", "Processing") },
            ].map(({ key, label }) => (
              <button
                key={key}
                type="button"
                onClick={() => setActionFilter(key)}
                className={`px-2.5 py-1 rounded-lg border text-xs font-medium transition ${
                  actionFilter === key
                    ? "bg-brand-100 text-brand-900 border-brand-300 font-semibold"
                    : "bg-white text-muted border-border hover:text-ink"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* LOADING STATE */}
        {loading && <Loader label={t("recommendations.generating", "Generating recommendations...")} />}

        {/* ERROR STATE */}
        {!loading && error && (
          <div
            role="alert"
            className="rounded-2xl border border-risk-high/30 bg-risk-high/5 text-risk-high px-5 py-4 text-sm"
          >
            {error}
          </div>
        )}

        {/* EMPTY STATE */}
        {!loading && !error && filtered.length === 0 && (
          <Card className="py-12">
            <EmptyState
              icon={ListChecks}
              title={
                recommendations.length === 0
                  ? t("recommendations.noRecsTitle", "No recommendations right now")
                  : "No matching recommendations"
              }
              description={
                recommendations.length === 0
                  ? t("recommendations.noRecsDesc", "All batches are within healthy freshness and risk ranges.")
                  : "Try clearing your search or changing the urgency filters."
              }
            />
          </Card>
        )}

        {/* RECOMMENDATIONS GRID */}
        {!loading && filtered.length > 0 && (
          <motion.div
            initial="hidden"
            animate="show"
            variants={{ show: { transition: { staggerChildren: 0.06 } } }}
            className="grid grid-cols-1 md:grid-cols-2 gap-5"
          >
            {filtered.map((rec) => (
              <motion.div
                key={rec.id}
                variants={{ hidden: { opacity: 0, y: 12 }, show: { opacity: 1, y: 0 } }}
                transition={{ duration: 0.3 }}
              >
                <RecommendationCard
                  rec={rec}
                  isExecuted={executedIds.includes(rec.id)}
                  onExecute={(target) => setExecutingRec(target)}
                />
              </motion.div>
            ))}
          </motion.div>
        )}

        {/* EXECUTE ACTION MODAL */}
        <Modal
          open={Boolean(executingRec)}
          onClose={() => setExecutingRec(null)}
          title={t("recommendations.modal.title", "Execute Recommendation")}
        >
          {executingRec && (
            <div className="space-y-4">
              <p className="text-xs text-muted">
                {t("recommendations.modal.confirm", "Confirm action dispatch for batch")}{" "}
                <strong className="text-ink">{executingRec.batchId}</strong> ({executingRec.produce} · {formatKg(executingRec.quantityKg)}):
              </p>

              <div className="p-4 rounded-xl bg-bg border border-border space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted">Recommended Strategy</span>
                  <span className="font-semibold text-brand-700">{executingRec.action}</span>
                </div>
                {executingRec.targetMarket && (
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-muted">Target Destination</span>
                    <span className="font-semibold text-ink">{executingRec.targetMarket}</span>
                  </div>
                )}
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted">Urgency Tier</span>
                  <span className="font-semibold text-ink capitalize">{executingRec.urgency}</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted">Decision Engine Reason</span>
                  <span className="text-right text-ink/80 max-w-[240px] truncate">{executingRec.reason}</span>
                </div>
              </div>

              {dispatchSuccess ? (
                <div className="rounded-xl bg-brand-700 text-white p-3 text-xs font-semibold flex items-center gap-2">
                  <CheckCircle2 size={16} /> Action dispatched and scheduled into logistics pipeline!
                </div>
              ) : (
                <div className="flex justify-end gap-2 pt-3 border-t border-border">
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => setExecutingRec(null)}
                  >
                    {t("recommendations.modal.close", "Close")}
                  </Button>
                  <Button
                    size="sm"
                    icon={Truck}
                    onClick={handleConfirmDispatch}
                  >
                    {t("recommendations.modal.confirmButton", "Confirm & Dispatch")}
                  </Button>
                </div>
              )}
            </div>
          )}
        </Modal>
      </div>
    </PageContainer>
  );
}
