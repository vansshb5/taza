import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  ArrowRight,
  Boxes,
  CalendarDays,
  LayoutGrid,
  List,
  MapPin,
  Plus,
  RefreshCw,
  ScanLine,
  Search,
  X,
  Sparkles,
  ShieldAlert,
  Trash2,
} from "lucide-react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";

import PageContainer from "../components/layout/PageContainer";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import Loader from "../components/ui/Loader";
import EmptyState from "../components/ui/EmptyState";
import Modal from "../components/ui/Modal";

import { useBatches } from "../hooks/useBatches";
import { createBatch, deleteBatch } from "../api/batches";
import { PRODUCE_TYPES } from "../utils/constants";

const EXTENDED_PRODUCE_LIST = [
  "Apple",
  "Banana",
  "Orange",
  "Potato",
  "Capsicum",
  "Onion",
  "Grapes",
  "Papaya",
];

const PRODUCE_ICONS = {
  apple: "🍎",
  banana: "🍌",
  orange: "🍊",
  mango: "🥭",
  tomato: "🍅",
  potato: "🥔",
  capsicum: "🫑",
  onion: "🧅",
  grapes: "🍇",
  papaya: "🍈",
};

const EMPTY_FORM = {
  produce: "",
  origin: "",
  harvestDate: "",
  arrivalDate: "",
  currentLocation: "",
  quantityKg: "",
};

function formatNumber(value, decimals = 0) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) {
    return "—";
  }
  return Number(value).toLocaleString("en-IN", {
    maximumFractionDigits: decimals,
  });
}

function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function riskClasses(risk) {
  const value = String(risk ?? "").toUpperCase();
  if (value === "HIGH" || value === "CRITICAL") {
    return "bg-red-50 text-red-700 border-red-200";
  }
  if (value === "MEDIUM") {
    return "bg-amber-50 text-amber-700 border-amber-200";
  }
  if (value === "LOW") {
    return "bg-green-50 text-green-700 border-green-200";
  }
  return "bg-bg text-muted border-border";
}

function getRiskCategory(risk) {
  if (risk === null || risk === undefined) return null;
  const percentage = Number(risk);
  if (percentage >= 70) return "HIGH";
  if (percentage >= 35) return "MEDIUM";
  return "LOW";
}

// ============================================================
// BATCH ITEM (GRID VIEW)
// ============================================================

function BatchItem({ batch, onDelete }) {
  const { t } = useTranslation();
  const hasPrediction = batch.freshness !== null && batch.freshness !== undefined;
  const risk = batch.spoilageRisk !== null && batch.spoilageRisk !== undefined ? batch.spoilageRisk : null;
  const riskTier = getRiskCategory(risk);
  const produceKey = (batch.produce || "").toLowerCase();
  const icon = PRODUCE_ICONS[produceKey] || "📦";

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
    >
      <Card className="h-full flex flex-col justify-between hover:shadow-pop transition-all duration-200">
        <div>
          {/* Header */}
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-bg text-ink font-mono text-xs font-semibold">
                <span>{icon}</span> {batch.id}
              </span>
              <h3 className="text-base font-semibold text-ink mt-2 capitalize">
                {t(`common.produce.${produceKey}`, batch.produce || t("batches.produce", "Produce"))}
              </h3>
              <p className="text-xs text-muted mt-0.5">
                {formatNumber(batch.quantityKg, 1)} kg
              </p>
            </div>

            <div
              className={`shrink-0 px-2.5 py-1 rounded-full border text-[11px] font-semibold ${riskClasses(
                riskTier
              )}`}
            >
              {riskTier === "HIGH"
                ? t("common.risk.high", "High risk")
                : riskTier === "MEDIUM"
                ? t("common.risk.medium", "Medium risk")
                : riskTier === "LOW"
                ? t("common.risk.low", "Low risk")
                : t("batches.notAnalyzed", "Not analyzed")}
            </div>
          </div>

          {/* AI Status */}
          <div className="mt-4 rounded-xl bg-bg p-3.5 border border-border/60">
            <div className="flex items-center justify-between mb-2.5">
              <div className="flex items-center gap-2">
                <div
                  className={`w-7 h-7 rounded-lg flex items-center justify-center ${
                    hasPrediction ? "bg-green-100 text-green-700" : "bg-brand-100 text-brand-700"
                  }`}
                >
                  <ScanLine size={14} />
                </div>
                <div>
                  <p className="text-xs font-semibold text-ink">
                    {t("batches.aiAnalyzed", "AI analysis")}
                  </p>
                  <p className="text-[11px] text-muted">
                    {hasPrediction
                      ? t("batches.predictionAvailable", "Prediction available")
                      : t("batches.notAnalyzed", "Not analyzed yet")}
                  </p>
                </div>
              </div>

              {hasPrediction && (
                <div className="text-right">
                  <span className="text-sm font-mono font-bold text-ink">
                    {Math.round(Number(batch.freshness))}/100
                  </span>
                  <span className="block text-[10px] text-muted">Freshness</span>
                </div>
              )}
            </div>

            {hasPrediction ? (
              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-border/40 text-xs">
                <div>
                  <span className="text-[11px] text-muted">{t("batches.shelfLife", "Shelf life")}</span>
                  <p className="font-semibold text-ink font-mono mt-0.5">
                    {batch.shelfLifeDays != null
                      ? `${batch.shelfLifeDays} ${t("batches.days", "days")}`
                      : "—"}
                  </p>
                </div>
                <div>
                  <span className="text-[11px] text-muted">{t("batches.spoilage", "Spoilage")}</span>
                  <p className="font-semibold text-ink font-mono mt-0.5">
                    {risk !== null ? `${Math.round(risk)}%` : "—"}
                  </p>
                </div>
              </div>
            ) : (
              <p className="text-xs text-muted leading-relaxed">
                {t(
                  "batches.uploadPrompt",
                  "Upload produce images and run AI analysis to calculate freshness, shelf life and spoilage risk."
                )}
              </p>
            )}
          </div>

          {/* Details */}
          <div className="mt-3.5 space-y-1.5 text-xs text-muted">
            <div className="flex items-center gap-1.5 truncate">
              <MapPin size={13} className="shrink-0 text-muted" />
              <span className="truncate">{batch.currentLocation || batch.origin || t("batches.originNotAvailable", "Origin not available")}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <CalendarDays size={13} className="shrink-0 text-muted" />
              <span>
                {t("batches.harvested", "Harvested")}: {formatDate(batch.harvestDate)}
              </span>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2 mt-5 pt-3.5 border-t border-border">
          <Link to={`/batches/${batch.id}`} className="flex-1">
            <Button variant="secondary" size="sm" className="w-full justify-center">
              {t("batches.viewBatch", "View batch")}
            </Button>
          </Link>
          <Link to={`/analyze?batch=${batch.id}`}>
            <Button size="sm" icon={ScanLine}>
              {t("batches.analyze", "Analyze")}
            </Button>
          </Link>
          {onDelete && (
            <button
              type="button"
              onClick={() => onDelete(batch)}
              className="p-2 rounded-lg text-muted hover:text-red-600 hover:bg-red-50 transition-colors"
              title={t("batches.deleteBatch", "Delete batch")}
            >
              <Trash2 size={16} />
            </button>
          )}
        </div>
      </Card>
    </motion.div>
  );
}

// ============================================================
// CREATE BATCH MODAL
// ============================================================

function CreateBatchModal({ open, onClose, onCreated }) {
  const { t } = useTranslation();
  const [form, setForm] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const canSubmit = form.produce && form.quantityKg && form.harvestDate;

  function update(key, value) {
    setForm((curr) => ({ ...curr, [key]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (!canSubmit || submitting) return;
    setSubmitting(true);
    setError(null);

    try {
      await createBatch({
        produce: form.produce,
        origin: form.origin || "Nashik, Maharashtra",
        quantityKg: Number(form.quantityKg),
        harvestDate: form.harvestDate,
        arrivalDate: form.arrivalDate || form.harvestDate,
        currentLocation: form.currentLocation || form.origin || "Nashik Hub",
      });
      setForm(EMPTY_FORM);
      onCreated();
      onClose();
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || "Failed to create batch.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={() => {
        if (!submitting) onClose();
      }}
      title={t("batches.modal.title", "Create produce batch")}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-muted mb-1.5">
            {t("batches.modal.produce", "Produce")} <span className="text-red-500">*</span>
          </label>
          <select
            value={form.produce}
            onChange={(e) => update("produce", e.target.value)}
            className="w-full rounded-lg border border-border bg-white px-3 py-2.5 text-sm outline-none focus:border-brand-500"
            required
          >
            <option value="">{t("batches.modal.selectProduce", "Select produce")}</option>
            {EXTENDED_PRODUCE_LIST.map((produce) => (
              <option key={produce} value={produce}>
                {PRODUCE_ICONS[produce.toLowerCase()] || "📦"}{" "}
                {t(`common.produce.${produce.toLowerCase()}`, produce)}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-muted mb-1.5">
            {t("batches.modal.quantity", "Quantity (kg)")} <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <input
              type="number"
              min="1"
              step="0.5"
              value={form.quantityKg}
              onChange={(e) => update("quantityKg", e.target.value)}
              placeholder="e.g. 250"
              className="w-full rounded-lg border border-border bg-white px-3 py-2.5 pr-12 text-sm outline-none focus:border-brand-500"
              required
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted">kg</span>
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-muted mb-1.5">
            {t("batches.modal.origin", "Origin / Farm")}
          </label>
          <input
            type="text"
            value={form.origin}
            onChange={(e) => update("origin", e.target.value)}
            placeholder={t("batches.modal.originPlaceholder", "e.g. Nashik, Maharashtra")}
            className="w-full rounded-lg border border-border bg-white px-3 py-2.5 text-sm outline-none focus:border-brand-500"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-muted mb-1.5">
              {t("batches.modal.harvestDate", "Harvest date")} <span className="text-red-500">*</span>
            </label>
            <input
              type="date"
              value={form.harvestDate}
              onChange={(e) => update("harvestDate", e.target.value)}
              className="w-full rounded-lg border border-border bg-white px-3 py-2.5 text-sm outline-none focus:border-brand-500"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-muted mb-1.5">
              {t("batches.modal.arrivalDate", "Arrival date")}
            </label>
            <input
              type="date"
              value={form.arrivalDate}
              onChange={(e) => update("arrivalDate", e.target.value)}
              className="w-full rounded-lg border border-border bg-white px-3 py-2.5 text-sm outline-none focus:border-brand-500"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-muted mb-1.5">
            {t("batches.modal.currentLocation", "Current location / Warehouse")}
          </label>
          <input
            type="text"
            value={form.currentLocation}
            onChange={(e) => update("currentLocation", e.target.value)}
            placeholder={t("batches.modal.locationPlaceholder", "e.g. Gurgaon Central Hub")}
            className="w-full rounded-lg border border-border bg-white px-3 py-2.5 text-sm outline-none focus:border-brand-500"
          />
        </div>

        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-xs text-red-700">
            {error}
          </div>
        )}

        <div className="flex justify-end gap-2 pt-3 border-t border-border">
          <Button type="button" variant="secondary" disabled={submitting} onClick={onClose}>
            {t("batches.modal.cancel", "Cancel")}
          </Button>
          <Button type="submit" disabled={!canSubmit || submitting} icon={Plus}>
            {submitting ? t("batches.modal.creating", "Creating...") : t("batches.modal.create", "Create batch")}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

// ============================================================
// MAIN BATCHES PAGE
// ============================================================

export default function Batches() {
  const { t } = useTranslation();
  const { batches, loading, error, refresh } = useBatches();

  const [view, setView] = useState("grid");
  const [produceFilter, setProduceFilter] = useState("All");
  const [riskFilter, setRiskFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [showCreate, setShowCreate] = useState(false);
  const [batchToDelete, setBatchToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [deleteToast, setDeleteToast] = useState(null);

  async function handleDeleteBatch() {
    if (!batchToDelete) return;
    setDeleting(true);
    try {
      await deleteBatch(batchToDelete.id);
      setDeleteToast(t("batches.deleteSuccess", "Batch deleted successfully"));
      setTimeout(() => setDeleteToast(null), 3500);
      setBatchToDelete(null);
      await refresh();
    } catch (err) {
      alert(err?.response?.data?.message || err?.message || "Failed to delete batch.");
    } finally {
      setDeleting(false);
    }
  }

  // Dynamic produce filter list that includes supported types + batches in DB, excluding tomato and mango
  const allProduceTypes = useMemo(() => {
    const fromBatches = batches.map((b) => b.produce).filter(Boolean);
    const lowerSet = new Set();
    [...PRODUCE_TYPES, ...fromBatches].forEach((p) => {
      const lower = String(p).trim().toLowerCase();
      // Remove tomato and mango as requested, and deduplicate by lowercasing before adding to Set
      if (lower && lower !== "tomato" && lower !== "mango") {
        lowerSet.add(lower);
      }
    });
    return Array.from(lowerSet).map(
      (p) => p.charAt(0).toUpperCase() + p.slice(1)
    );
  }, [batches]);

  const filteredBatches = useMemo(() => {
    const query = search.trim().toLowerCase();

    return batches.filter((batch) => {
      const batchProduce = (batch.produce || "").toLowerCase();
      const matchesProduce =
        produceFilter === "All" || batchProduce === produceFilter.toLowerCase();

      const risk = batch.spoilageRisk;
      const matchesRisk =
        riskFilter === "All" ||
        (riskFilter === "Analyzed" && risk !== null && risk !== undefined) ||
        (riskFilter === "Unanalyzed" && (risk === null || risk === undefined)) ||
        (riskFilter === "High" && risk >= 70) ||
        (riskFilter === "Medium" && risk >= 35 && risk < 70) ||
        (riskFilter === "Low" && risk < 35);

      const searchable = [
        batch.id,
        batch.produce,
        batch.origin,
        batch.currentLocation,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      const matchesSearch = !query || searchable.includes(query);

      return matchesProduce && matchesRisk && matchesSearch;
    });
  }, [batches, produceFilter, riskFilter, search]);

  const analyzedCount = batches.filter(
    (b) => b.freshness !== null && b.freshness !== undefined
  ).length;

  const highRiskCount = batches.filter(
    (b) => b.spoilageRisk != null && b.spoilageRisk >= 70
  ).length;

  const totalKg = batches.reduce(
    (sum, b) => sum + Number(b.quantityKg || 0),
    0
  );

  if (loading && batches.length === 0) {
    return (
      <PageContainer
        title={t("batches.title", "Batches")}
        subtitle={t("batches.subtitle", "Manage inventory and send batches to the AI analysis pipeline.")}
      >
        <div className="min-h-[450px] flex items-center justify-center">
          <Loader label={t("common.loading", "Loading batches...")} />
        </div>
      </PageContainer>
    );
  }

  return (
    <PageContainer
      title={t("batches.title", "Batches")}
      subtitle={t("batches.subtitle", "Manage inventory and send batches to the AI analysis pipeline.")}
    >
      <div className="space-y-6">
        {/* STATS SECTION */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="hover:shadow-pop transition-shadow">
            <p className="text-xs font-semibold text-muted uppercase tracking-wider">
              {t("batches.totalBatches", "Total batches")}
            </p>
            <p className="text-2xl font-bold font-mono text-ink mt-2">
              {formatNumber(batches.length)}
            </p>
            <p className="text-[11px] text-muted mt-1">
              {t("batches.activeBatches", "active batches")}
            </p>
          </Card>

          <Card className="hover:shadow-pop transition-shadow">
            <p className="text-xs font-semibold text-muted uppercase tracking-wider">
              {t("batches.inventory", "Inventory")}
            </p>
            <p className="text-2xl font-bold font-mono text-ink mt-2">
              {formatNumber(totalKg, 1)} kg
            </p>
            <p className="text-[11px] text-muted mt-1">
              {t("batches.acrossAllHubs", "Across all hubs")}
            </p>
          </Card>

          <Card className="hover:shadow-pop transition-shadow">
            <p className="text-xs font-semibold text-muted uppercase tracking-wider">
              {t("batches.aiAnalyzed", "AI analyzed")}
            </p>
            <p className="text-2xl font-bold font-mono text-brand-700 mt-2">
              {formatNumber(analyzedCount)}
            </p>
            <p className="text-[11px] text-muted mt-1">
              {batches.length > 0
                ? `${Math.round((analyzedCount / batches.length) * 100)}% ${t("batches.coverage", "coverage")}`
                : `0% ${t("batches.coverage", "coverage")}`}
            </p>
          </Card>

          <Card className="hover:shadow-pop transition-shadow">
            <p className="text-xs font-semibold text-muted uppercase tracking-wider">
              {t("batches.highRisk", "High risk")}
            </p>
            <p className="text-2xl font-bold font-mono text-risk-high mt-2">
              {formatNumber(highRiskCount)}
            </p>
            <p className="text-[11px] text-risk-high mt-1 font-medium">
              {t("batches.requiresAttention", "Requires attention")}
            </p>
          </Card>
        </div>

        {/* TOOLBAR & CONTROLS */}
        <div className="flex flex-col gap-3.5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            {/* Search */}
            <div className="relative w-full sm:max-w-md">
              <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t("batches.searchPlaceholder", "Search batch, produce or location...")}
                className="w-full h-10 rounded-xl border border-border bg-white pl-10 pr-9 text-sm outline-none focus:border-brand-500 transition-colors shadow-sm"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-ink"
                >
                  <X size={14} />
                </button>
              )}
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2.5 shrink-0">
              <Button
                variant="secondary"
                icon={RefreshCw}
                disabled={loading}
                onClick={refresh}
                className="h-10 px-4 text-xs font-semibold justify-center"
              >
                {t("batches.refresh", "Refresh")}
              </Button>
              <Button
                icon={Plus}
                onClick={() => setShowCreate(true)}
                className="h-10 px-4 text-xs font-semibold justify-center"
              >
                {t("batches.createBatch", "Create batch")}
              </Button>
            </div>
          </div>

          {/* Filters Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex gap-1.5 flex-wrap items-center">
              <button
                type="button"
                onClick={() => setProduceFilter("All")}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                  produceFilter === "All"
                    ? "bg-brand-700 text-white border-brand-700 shadow-sm"
                    : "bg-white text-muted border-border hover:text-ink hover:bg-bg"
                }`}
              >
                {t("batches.all", "All")}
              </button>

              {allProduceTypes.map((produce) => {
                const isSelected = produceFilter.toLowerCase() === produce.toLowerCase();
                const icon = PRODUCE_ICONS[produce.toLowerCase()] || "📦";
                const translatedProduce = t(`common.produce.${produce.toLowerCase()}`, produce);
                return (
                  <button
                    key={produce}
                    type="button"
                    onClick={() => setProduceFilter(produce)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                      isSelected
                        ? "bg-brand-700 text-white border-brand-700 shadow-sm"
                        : "bg-white text-muted border-border hover:text-ink hover:bg-bg"
                    }`}
                  >
                    <span>{icon}</span> {translatedProduce}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2">
              <select
                value={riskFilter}
                onChange={(e) => setRiskFilter(e.target.value)}
                className="rounded-xl border border-border bg-white px-3 py-2 text-xs font-semibold text-ink outline-none shadow-sm cursor-pointer"
              >
                <option value="All">{t("batches.allStates", "All analysis states")}</option>
                <option value="Analyzed">{t("batches.analyzed", "Analyzed")}</option>
                <option value="Unanalyzed">{t("batches.notAnalyzed", "Not analyzed")}</option>
                <option value="High">{t("common.risk.high", "High risk")}</option>
                <option value="Medium">{t("common.risk.medium", "Medium risk")}</option>
                <option value="Low">{t("common.risk.low", "Low risk")}</option>
              </select>

              <div className="flex gap-1 bg-white border border-border rounded-xl p-1 shadow-sm">
                <button
                  type="button"
                  onClick={() => setView("grid")}
                  className={`p-1.5 rounded-lg transition ${
                    view === "grid" ? "bg-brand-100 text-brand-900 font-bold" : "text-muted hover:text-ink"
                  }`}
                  aria-label="Grid view"
                >
                  <LayoutGrid size={15} />
                </button>
                <button
                  type="button"
                  onClick={() => setView("table")}
                  className={`p-1.5 rounded-lg transition ${
                    view === "table" ? "bg-brand-100 text-brand-900 font-bold" : "text-muted hover:text-ink"
                  }`}
                  aria-label="Table view"
                >
                  <List size={15} />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* ERROR DISPLAY */}
        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-4">
            <p className="text-sm font-semibold text-red-800">{t("batches.unableToLoad", "Unable to load batches")}</p>
            <p className="text-xs text-red-700 mt-1">
              {error?.response?.data?.message || error?.message || t("batches.tryAgain", "Please try again.")}
            </p>
          </div>
        )}

        {/* RESULTS HEADER */}
        <div className="flex items-center justify-between text-xs text-muted">
          <div className="flex items-center gap-2">
            <Boxes size={15} className="text-muted" />
            <p>
              {t("batches.showing", "Showing")}{" "}
              <span className="font-semibold text-ink">{filteredBatches.length}</span>{" "}
              {t("batches.of", "of")}{" "}
              <span className="font-semibold text-ink">{batches.length}</span>{" "}
              {t("batches.batchesWord", "batches")}
            </p>
          </div>

          {filteredBatches.length > 0 && (
            <Link
              to="/analyze"
              className="font-semibold text-brand-700 inline-flex items-center gap-1 hover:text-brand-900 transition-colors"
            >
              {t("batches.analyzeBatch", "Analyze a batch")} <ArrowRight size={13} />
            </Link>
          )}
        </div>

        {/* EMPTY STATE */}
        {!loading && filteredBatches.length === 0 && (
          <Card className="py-12">
            <EmptyState
              icon={Boxes}
              title={
                batches.length === 0
                  ? t("batches.noBatchesYetTitle", "No batches yet")
                  : t("batches.noBatchesTitle", "No batches found")
              }
              description={
                batches.length === 0
                  ? t("batches.noBatchesYetDesc", "Create your first produce batch, then upload its images for AI freshness analysis.")
                  : t("batches.noBatchesDesc", "Try changing your search or filters.")
              }
            />
            {batches.length === 0 && (
              <div className="flex justify-center mt-6">
                <Button icon={Plus} onClick={() => setShowCreate(true)}>
                  {t("batches.createFirstBatch", "Create first batch")}
                </Button>
              </div>
            )}
          </Card>
        )}

        {/* BATCH GRID VIEW */}
        <AnimatePresence mode="wait">
          {filteredBatches.length > 0 && view === "grid" && (
            <motion.div
              key="grid"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5"
            >
              {filteredBatches.map((batch) => (
                <BatchItem key={batch.id} batch={batch} onDelete={setBatchToDelete} />
              ))}
            </motion.div>
          )}

          {/* TABLE VIEW */}
          {filteredBatches.length > 0 && view === "table" && (
            <motion.div
              key="table"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="overflow-x-auto rounded-2xl border border-border bg-white shadow-sm"
            >
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-bg/50 text-left text-xs font-semibold text-muted uppercase tracking-wider">
                    <th className="px-5 py-3.5">{t("batches.table.batch", "Batch")}</th>
                    <th className="px-4 py-3.5">{t("batches.table.produce", "Produce")}</th>
                    <th className="px-4 py-3.5">{t("batches.table.quantity", "Quantity")}</th>
                    <th className="px-4 py-3.5">{t("batches.table.location", "Location")}</th>
                    <th className="px-4 py-3.5">{t("batches.table.freshness", "Freshness")}</th>
                    <th className="px-4 py-3.5">{t("batches.table.shelfLife", "Shelf life")}</th>
                    <th className="px-4 py-3.5">{t("batches.table.risk", "Risk")}</th>
                    <th className="px-5 py-3.5 text-right">{t("batches.table.action", "Action")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {filteredBatches.map((batch) => {
                    const riskTier = getRiskCategory(batch.spoilageRisk);
                    const icon = PRODUCE_ICONS[(batch.produce || "").toLowerCase()] || "📦";
                    return (
                      <tr key={batch.id} className="hover:bg-bg/60 transition-colors">
                        <td className="px-5 py-4">
                          <Link
                            to={`/batches/${batch.id}`}
                            className="font-mono font-semibold text-ink hover:text-brand-700 flex items-center gap-1.5"
                          >
                            <span>{icon}</span> {batch.id}
                          </Link>
                        </td>
                        <td className="px-4 py-4 font-medium text-ink capitalize">
                          {t(`common.produce.${(batch.produce || "").toLowerCase()}`, batch.produce || "—")}
                        </td>
                        <td className="px-4 py-4 font-mono text-ink">
                          {formatNumber(batch.quantityKg, 1)} kg
                        </td>
                        <td className="px-4 py-4 text-muted max-w-[180px] truncate">
                          {batch.currentLocation || batch.origin || "—"}
                        </td>
                        <td className="px-4 py-4 font-mono font-medium text-ink">
                          {batch.freshness != null ? `${Math.round(Number(batch.freshness))}/100` : "—"}
                        </td>
                        <td className="px-4 py-4 font-mono text-ink">
                          {batch.shelfLifeDays != null ? `${batch.shelfLifeDays} d` : "—"}
                        </td>
                        <td className="px-4 py-4">
                          <span
                            className={`inline-flex px-2.5 py-1 rounded-full border text-[11px] font-semibold ${riskClasses(
                              riskTier
                            )}`}
                          >
                            {riskTier === "HIGH"
                              ? t("common.risk.high", "High risk")
                              : riskTier === "MEDIUM"
                              ? t("common.risk.medium", "Medium risk")
                              : riskTier === "LOW"
                              ? t("common.risk.low", "Low risk")
                              : t("batches.notAnalyzed", "Not analyzed")}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-right">
                          <div className="flex items-center justify-end gap-3">
                            <Link
                              to={`/batches/${batch.id}`}
                              className="text-xs font-semibold text-muted hover:text-ink"
                            >
                              {t("batches.viewBatch", "View")}
                            </Link>
                            <Link
                              to={`/analyze?batch=${batch.id}`}
                              className="inline-flex items-center gap-1 text-xs font-semibold text-brand-700 hover:text-brand-900"
                            >
                              {t("batches.analyze", "Analyze")} <ArrowRight size={12} />
                            </Link>
                            <button
                              type="button"
                              onClick={() => setBatchToDelete(batch)}
                              className="p-1 rounded text-muted hover:text-red-600 hover:bg-red-50 transition-colors"
                              title={t("batches.deleteBatch", "Delete batch")}
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </motion.div>
          )}
        </AnimatePresence>

        {/* MODAL */}
        <CreateBatchModal
          open={showCreate}
          onClose={() => setShowCreate(false)}
          onCreated={() => refresh()}
        />

        {/* DELETE CONFIRMATION MODAL */}
        <Modal
          open={Boolean(batchToDelete)}
          onClose={() => !deleting && setBatchToDelete(null)}
          title={t("batches.confirmDeleteTitle", "Delete Batch")}
        >
          <div className="space-y-4">
            <p className="text-sm text-ink leading-relaxed">
              {t("batches.confirmDeleteDesc", { id: batchToDelete?.id || "" })}
            </p>
            <div className="flex justify-end gap-2 pt-3 border-t border-border">
              <Button
                type="button"
                variant="secondary"
                disabled={deleting}
                onClick={() => setBatchToDelete(null)}
              >
                {t("batches.modal.cancel", "Cancel")}
              </Button>
              <Button
                type="button"
                variant="danger"
                disabled={deleting}
                onClick={handleDeleteBatch}
                icon={Trash2}
              >
                {deleting ? t("batches.deleting", "Deleting...") : t("batches.deleteBatch", "Delete batch")}
              </Button>
            </div>
          </div>
        </Modal>

        {/* TOAST NOTIFICATION */}
        {deleteToast && (
          <div className="fixed bottom-6 right-6 z-50 bg-ink text-white text-xs font-semibold px-4 py-3 rounded-xl shadow-pop flex items-center gap-2">
            <span>✓</span> {deleteToast}
          </div>
        )}
      </div>
    </PageContainer>
  );
}
