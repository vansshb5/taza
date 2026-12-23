import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import Modal from "../../components/ui/Modal";
import Button from "../../components/ui/Button";
import {
  Sprout,
  PlusCircle,
  Truck,
  TrendingUp,
  Store,
  CheckCircle2,
  Calendar,
  AlertCircle,
  ArrowRight
} from "lucide-react";

export default function FarmerDashboard() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const [crops, setCrops] = useState([
    {
      name: "Tomato",
      quantity: "420 kg",
      health: "94%",
      harvest: "2 days",
      status: "Ready",
    },
    {
      name: "Mango",
      quantity: "180 kg",
      health: "88%",
      harvest: "4 days",
      status: "Soon",
    },
    {
      name: "Capsicum",
      quantity: "260 kg",
      health: "96%",
      harvest: "7 days",
      status: "Healthy",
    },
    {
      name: "Potato",
      quantity: "510 kg",
      health: "97%",
      harvest: "12 days",
      status: "Healthy",
    },
  ]);

  // Modal states
  const [activeModal, setActiveModal] = useState(null);
  const [newCrop, setNewCrop] = useState({
    name: "",
    quantity: "",
    health: "95%",
    harvest: "3 days",
    status: "Healthy",
  });

  const [notification, setNotification] = useState(null);

  function showNotification(msg) {
    setNotification(msg);
    setTimeout(() => setNotification(null), 4000);
  }

  function handleAddCrop(e) {
    e.preventDefault();
    if (!newCrop.name || !newCrop.quantity) return;
    setCrops([
      ...crops,
      {
        ...newCrop,
        quantity: `${newCrop.quantity} kg`,
      },
    ]);
    setActiveModal(null);
    setNewCrop({
      name: "",
      quantity: "",
      health: "95%",
      harvest: "3 days",
      status: "Healthy",
    });
    showNotification(`Added new crop ${newCrop.name} successfully!`);
  }

  return (
    <div className="role-page">
      {/* Toast Notification */}
      {notification && (
        <div className="fixed top-20 right-6 z-50 bg-emerald-600 text-white text-sm px-4 py-3 rounded-xl shadow-lg flex items-center gap-2 animate-bounce">
          <CheckCircle2 size={18} />
          <span>{notification}</span>
        </div>
      )}

      <div className="role-header">
        <div>
          <span className="role-badge">🌾 {t("farmer.badge", "Farmer")}</span>
          <h1>{t("farmer.greeting", "Good morning, Farmer")}</h1>
          <p>{t("farmer.subtitle", "Manage your crops, harvests and farm produce.")}</p>
        </div>
      </div>

      {/* KPIs */}
      <div className="kpi-grid">
        <KPI value="420 kg" label={t("farmer.readyToHarvest", "Ready to Harvest")} />
        <KPI value="180 kg" label={t("farmer.harvestingSoon", "Harvesting Soon")} />
        <KPI value="92%" label={t("farmer.averageCropQuality", "Average Crop Quality")} />
        <KPI value="06" label={t("farmer.activeBatches", "Active Batches")} />
      </div>

      <div className="two-column">
        {/* CROPS */}
        <div className="panel">
          <div className="panel-header">
            <div>
              <h2>{t("farmer.myCrops", "My Crops")}</h2>
              <p>{t("farmer.cropStatus", "Current crop status")}</p>
            </div>

            <button onClick={() => navigate("/inspect")}>
              {t("farmer.inspectCrop", "Inspect Crop")}
            </button>
          </div>

          <table>
            <thead>
              <tr>
                <th>{t("farmer.table.crop", "Crop")}</th>
                <th>{t("farmer.table.quantity", "Quantity")}</th>
                <th>{t("farmer.table.health", "Health")}</th>
                <th>{t("farmer.table.harvest", "Harvest")}</th>
                <th>{t("farmer.table.status", "Status")}</th>
              </tr>
            </thead>

            <tbody>
              {crops.map((crop) => (
                <tr key={crop.name}>
                  <td>
                    <strong>{crop.name}</strong>
                  </td>
                  <td>{crop.quantity}</td>
                  <td>{crop.health}</td>
                  <td>{crop.harvest}</td>
                  <td>
                    <span className="status">{crop.status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* AI */}
        <div className="panel ai-panel">
          <span className="ai-icon">✦</span>
          <h2>{t("farmer.aiHarvestAdvisor", "AI Harvest Advisor")}</h2>
          <p>{t("farmer.advisorText", "Your mango crop has approximately 4 days of optimal freshness remaining. Consider creating a batch and contacting an aggregator today.")}</p>

          <button onClick={() => navigate("/recommendations")}>
            {t("farmer.viewRecommendation", "View Recommendation →")}
          </button>
        </div>
      </div>

      {/* QUICK ACTIONS */}
      <div className="panel">
        <h2>{t("farmer.quickActions", "Quick Actions")}</h2>

        <div className="action-grid">
          <Action
            text={t("farmer.addNewCrop", "Add New Crop")}
            icon={PlusCircle}
            onClick={() => setActiveModal("addCrop")}
          />
          <Action
            text={t("farmer.createBatch", "Create Produce Batch")}
            icon={Sprout}
            onClick={() => navigate("/batches")}
          />
          <Action
            text={t("farmer.findBuyer", "Find Buyer")}
            icon={Store}
            onClick={() => setActiveModal("buyers")}
          />
          <Action
            text={t("farmer.viewMarketPrices", "View Market Prices")}
            icon={TrendingUp}
            onClick={() => setActiveModal("prices")}
          />
        </div>
      </div>

      {/* HARVEST FORECAST */}
      <div className="two-column">
        <div className="panel">
          <h2>{t("farmer.harvestForecast", "Harvest Forecast")}</h2>

          <div className="chart">
            <div style={{ height: "45%" }} />
            <div style={{ height: "65%" }} />
            <div style={{ height: "55%" }} />
            <div style={{ height: "80%" }} />
            <div style={{ height: "70%" }} />
            <div style={{ height: "92%" }} />
            <div style={{ height: "82%" }} />
          </div>

          <div className="chart-labels">
            <span>{t("farmer.days.mon", "Mon")}</span>
            <span>{t("farmer.days.tue", "Tue")}</span>
            <span>{t("farmer.days.wed", "Wed")}</span>
            <span>{t("farmer.days.thu", "Thu")}</span>
            <span>{t("farmer.days.fri", "Fri")}</span>
            <span>{t("farmer.days.sat", "Sat")}</span>
            <span>{t("farmer.days.sun", "Sun")}</span>
          </div>
        </div>

        <div className="panel">
          <h2>{t("farmer.recentActivity", "Recent Activity")}</h2>
          <Activity text="Mango crop inspection completed" />
          <Activity text="Tomato batch created" />
          <Activity text="Harvest recommendation generated" />
          <Activity text="New aggregator nearby" />
        </div>
      </div>

      {/* MODAL 1: ADD NEW CROP */}
      <Modal
        open={activeModal === "addCrop"}
        onClose={() => setActiveModal(null)}
        title={t("farmer.modals.addCropTitle", "Add New Crop Lot")}
      >
        <form onSubmit={handleAddCrop} className="space-y-4 pt-2">
          <div>
            <label className="block text-xs font-semibold text-muted mb-1">
              {t("farmer.modals.cropName", "Crop Name")}
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Cauliflower, Guava"
              value={newCrop.name}
              onChange={(e) => setNewCrop({ ...newCrop, name: e.target.value })}
              className="w-full text-sm border border-border rounded-lg px-3 py-2 text-ink focus:outline-none focus:border-brand-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-muted mb-1">
                {t("farmer.modals.quantity", "Estimated Yield (kg)")}
              </label>
              <input
                type="number"
                required
                placeholder="e.g. 350"
                value={newCrop.quantity}
                onChange={(e) =>
                  setNewCrop({ ...newCrop, quantity: e.target.value })
                }
                className="w-full text-sm border border-border rounded-lg px-3 py-2 text-ink focus:outline-none focus:border-brand-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted mb-1">
                {t("farmer.modals.health", "Estimated Quality (%)")}
              </label>
              <input
                type="text"
                value={newCrop.health}
                onChange={(e) =>
                  setNewCrop({ ...newCrop, health: e.target.value })
                }
                className="w-full text-sm border border-border rounded-lg px-3 py-2 text-ink focus:outline-none focus:border-brand-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-muted mb-1">
                {t("farmer.modals.daysToHarvest", "Days until Harvest")}
              </label>
              <input
                type="text"
                value={newCrop.harvest}
                onChange={(e) =>
                  setNewCrop({ ...newCrop, harvest: e.target.value })
                }
                className="w-full text-sm border border-border rounded-lg px-3 py-2 text-ink focus:outline-none focus:border-brand-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-muted mb-1">
                Status
              </label>
              <select
                value={newCrop.status}
                onChange={(e) =>
                  setNewCrop({ ...newCrop, status: e.target.value })
                }
                className="w-full text-sm border border-border rounded-lg px-3 py-2 text-ink bg-white focus:outline-none focus:border-brand-500"
              >
                <option value="Ready">Ready</option>
                <option value="Soon">Soon</option>
                <option value="Healthy">Healthy</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-border">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setActiveModal(null)}
            >
              {t("farmer.modals.close", "Close")}
            </Button>
            <Button type="submit">
              {t("farmer.modals.saveCrop", "Save Crop")}
            </Button>
          </div>
        </form>
      </Modal>

      {/* MODAL 2: BUYERS */}
      <Modal
        open={activeModal === "buyers"}
        onClose={() => setActiveModal(null)}
        title={t("farmer.modals.buyersTitle", "Nearby Verified Buyers & Mandis")}
      >
        <div className="space-y-3 pt-2">
          {[
            {
              name: "Pune APMC Yard",
              dist: "14 km away",
              rating: "4.9 ★",
              offer: "₹34/kg (Tomato), ₹78/kg (Mango)",
              tag: "Govt Mandi",
            },
            {
              name: "Sahyadri Farmers Producer Co.",
              dist: "22 km away",
              rating: "4.8 ★",
              offer: "Direct pack-house collection, 100% bank transfer",
              tag: "FPC Partner",
            },
            {
              name: "BigBasket Direct Sourcing",
              dist: "18 km away",
              rating: "4.7 ★",
              offer: "Weekly bulk contracts, Grade A produce",
              tag: "Retail Partner",
            },
          ].map((b, i) => (
            <div
              key={i}
              className="p-3.5 rounded-xl border border-border bg-slate-50/50 hover:bg-white hover:border-brand-500 transition-all"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-semibold text-ink">{b.name}</h4>
                  <p className="text-xs text-muted">{b.dist} • {b.rating}</p>
                </div>
                <span className="text-[11px] font-semibold text-brand-700 bg-brand-50 px-2 py-0.5 rounded-full">
                  {b.tag}
                </span>
              </div>
              <p className="text-xs text-emerald-700 font-medium mt-2 bg-emerald-50 px-2.5 py-1.5 rounded-lg">
                {b.offer}
              </p>
              <div className="mt-3 flex justify-end">
                <Button
                  size="sm"
                  onClick={() => {
                    setActiveModal(null);
                    showNotification(`Contact request sent to ${b.name}!`);
                  }}
                >
                  Contact Buyer →
                </Button>
              </div>
            </div>
          ))}
        </div>
      </Modal>

      {/* MODAL 3: MARKET PRICES */}
      <Modal
        open={activeModal === "prices"}
        onClose={() => setActiveModal(null)}
        title={t("farmer.modals.marketPricesTitle", "Live Mandi Benchmark Rates")}
      >
        <div className="space-y-3 pt-2">
          <p className="text-xs text-muted">
            Live prices aggregated across major APMC markets today:
          </p>
          <div className="grid grid-cols-2 gap-3">
            {[
              { crop: "Tomato", modal: "₹32 - ₹36 / kg", trend: "+8% this week", color: "text-emerald-600" },
              { crop: "Mango (Alphonso)", modal: "₹75 - ₹90 / kg", trend: "+12% peak", color: "text-emerald-600" },
              { crop: "Capsicum", modal: "₹42 - ₹48 / kg", trend: "-3% stable", color: "text-amber-600" },
              { crop: "Potato", modal: "₹20 - ₹24 / kg", trend: "+2% steady", color: "text-emerald-600" },
            ].map((p, i) => (
              <div key={i} className="p-3 rounded-xl border border-border bg-bg/50">
                <span className="text-xs font-semibold text-muted">{p.crop}</span>
                <p className="text-base font-bold text-ink mt-0.5">{p.modal}</p>
                <span className={`text-[11px] font-medium ${p.color}`}>{p.trend}</span>
              </div>
            ))}
          </div>

          <div className="mt-4 p-3 rounded-xl bg-brand-50 border border-brand-100 flex items-center justify-between">
            <span className="text-xs text-brand-900 font-medium">
              Want higher margins? Direct distribution recommendations available.
            </span>
            <Button
              size="sm"
              onClick={() => {
                setActiveModal(null);
                navigate("/recommendations");
              }}
            >
              View →
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

function KPI({ value, label }) {
  return (
    <div className="kpi-card">
      <strong>{value}</strong>
      <span>{label}</span>
    </div>
  );
}

function Action({ text, icon: Icon, onClick }) {
  return (
    <button className="action-card text-left" onClick={onClick}>
      <div className="flex items-center gap-2">
        {Icon && <Icon size={16} className="text-brand-600 shrink-0" />}
        <span>{text}</span>
      </div>
      <span>→</span>
    </button>
  );
}

function Activity({ text }) {
  return (
    <div className="activity">
      <span>●</span>
      {text}
    </div>
  );
}
