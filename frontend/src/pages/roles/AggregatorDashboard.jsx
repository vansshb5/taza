import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Plus, Calendar, Package, Truck, Check, X, Sparkles, Navigation, Layers } from "lucide-react";
import Modal from "../../components/ui/Modal";
import Button from "../../components/ui/Button";

const INITIAL_FARMERS = [
  {
    id: "F102",
    name: "Raj Farm",
    crop: "Tomato",
    quantity: "420 kg",
    location: "Nashik",
    status: "Ready",
  },
  {
    id: "F118",
    name: "Green Valley",
    crop: "Mango",
    quantity: "180 kg",
    location: "Pune",
    status: "Pending",
  },
  {
    id: "F121",
    name: "Fresh Fields",
    crop: "Capsicum",
    quantity: "260 kg",
    location: "Nashik",
    status: "Ready",
  },
  {
    id: "F130",
    name: "Punjab Organics",
    crop: "Potato",
    quantity: "510 kg",
    location: "Punjab",
    status: "Scheduled",
  },
];

export default function AggregatorDashboard() {
  const navigate = useNavigate();
  const { t } = useTranslation();

  const [farmersList, setFarmersList] = useState(INITIAL_FARMERS);
  const [activities, setActivities] = useState([
    "Pickup scheduled for Farmer F102",
    "New batch collected from F121",
    "Route optimization completed",
    "Farmer F118 added to network",
  ]);
  const [collectedKg, setCollectedKg] = useState(2400);

  // Modal states: null | 'addFarmer' | 'schedulePickup' | 'createCollection' | 'combineBatches' | 'optimizeRoute'
  const [activeModal, setActiveModal] = useState(null);

  // Form states
  const [newFarmer, setNewFarmer] = useState({ name: "", crop: "Tomato", quantity: "", location: "Nashik", status: "Ready" });
  const [pickupData, setPickupData] = useState({ farmerId: "F102", date: "", timeWindow: "Morning (08:00 - 11:00)", vehicle: "Tata Ace 1.5T (MH15-AB-1024)" });
  const [collectionData, setCollectionData] = useState({ farmerId: "F102", crop: "Tomato", weightKg: "", grade: "Grade A", storageHub: "Nashik Central Hub" });
  const [selectedLots, setSelectedLots] = useState(["F102", "F121"]);
  const [combinedSuccess, setCombinedSuccess] = useState(false);

  // Handlers
  const handleAddFarmerSubmit = (e) => {
    e.preventDefault();
    if (!newFarmer.name.trim() || !newFarmer.quantity) return;
    const nextId = `F${100 + farmersList.length + 15}`;
    const added = {
      id: nextId,
      name: newFarmer.name.trim(),
      crop: newFarmer.crop,
      quantity: `${newFarmer.quantity} kg`,
      location: newFarmer.location,
      status: newFarmer.status,
    };
    setFarmersList((prev) => [added, ...prev]);
    setActivities((prev) => [`Farmer ${added.name} (${added.id}) added to network`, ...prev.slice(0, 5)]);
    setNewFarmer({ name: "", crop: "Tomato", quantity: "", location: "Nashik", status: "Ready" });
    setActiveModal(null);
  };

  const handleScheduleSubmit = (e) => {
    e.preventDefault();
    const targetFarmer = farmersList.find((f) => f.id === pickupData.farmerId);
    if (targetFarmer) {
      setFarmersList((prev) =>
        prev.map((f) => (f.id === pickupData.farmerId ? { ...f, status: "Scheduled" } : f))
      );
      setActivities((prev) => [
        `Pickup scheduled for ${targetFarmer.name} (${pickupData.vehicle})`,
        ...prev.slice(0, 5),
      ]);
    }
    setActiveModal(null);
  };

  const handleCollectionSubmit = (e) => {
    e.preventDefault();
    const weight = Number(collectionData.weightKg) || 0;
    if (weight > 0) {
      setCollectedKg((prev) => prev + weight);
      const target = farmersList.find((f) => f.id === collectionData.farmerId);
      setActivities((prev) => [
        `Recorded ${weight} kg ${collectionData.crop} collected from ${target?.name || collectionData.farmerId}`,
        ...prev.slice(0, 5),
      ]);
    }
    setActiveModal(null);
  };

  const handleCombineSubmit = (e) => {
    e.preventDefault();
    const combinedNames = farmersList
      .filter((f) => selectedLots.includes(f.id))
      .map((f) => f.name)
      .join(" & ");
    setActivities((prev) => [
      `Consolidated batches from ${combinedNames} into dispatch consignment`,
      ...prev.slice(0, 5),
    ]);
    setCombinedSuccess(true);
    setTimeout(() => {
      setCombinedSuccess(false);
      setActiveModal(null);
    }, 1200);
  };

  return (
    <div className="role-page">
      <div className="role-header flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="role-badge">🚚 {t("aggregator.badge", "Aggregator")}</span>
          <h1>{t("aggregator.greeting", "Good morning, Aggregator")}</h1>
          <p>{t("aggregator.subtitle", "Coordinate farmers, collections, routes and produce batches.")}</p>
        </div>

        <button onClick={() => navigate("/batches")}>
          {t("aggregator.viewBatches", "View Batches")}
        </button>
      </div>

      <div className="kpi-grid">
        <KPI value={String(farmersList.length)} label={t("aggregator.activeFarmers", "Active Farmers")} />
        <KPI value={`${(collectedKg / 1000).toFixed(1)} T`} label={t("aggregator.collectedToday", "Collected Today")} />
        <KPI value="18" label={t("aggregator.activeBatchesStat", "Active Batches")} />
        <KPI value="94%" label={t("aggregator.averageQuality", "Average Quality")} />
      </div>

      <div className="two-column">
        {/* FARMER NETWORK TABLE */}
        <div className="panel">
          <div className="panel-header">
            <div>
              <h2>{t("aggregator.farmerNetwork", "Farmer Network")}</h2>
              <p>{t("aggregator.farmerNetworkSub", "Farmers requiring collection today")}</p>
            </div>

            <button onClick={() => setActiveModal("addFarmer")}>
              + {t("aggregator.addFarmer", "Add Farmer")}
            </button>
          </div>

          <table>
            <thead>
              <tr>
                <th>{t("aggregator.table.farmer", "Farmer")}</th>
                <th>{t("aggregator.table.crop", "Crop")}</th>
                <th>{t("aggregator.table.quantity", "Quantity")}</th>
                <th>{t("aggregator.table.location", "Location")}</th>
                <th>{t("aggregator.table.status", "Status")}</th>
              </tr>
            </thead>
            <tbody>
              {farmersList.map((farmer) => (
                <tr key={farmer.id}>
                  <td>
                    <strong>{farmer.name}</strong>
                    <br />
                    <small>{farmer.id}</small>
                  </td>
                  <td>{farmer.crop}</td>
                  <td>{farmer.quantity}</td>
                  <td>{farmer.location}</td>
                  <td>
                    <span
                      className={`status ${
                        farmer.status === "Ready"
                          ? "bg-green-50 text-green-700"
                          : farmer.status === "Scheduled"
                          ? "bg-blue-50 text-blue-700"
                          : "bg-yellow-50 text-yellow-700"
                      }`}
                    >
                      {farmer.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* AI ROUTE ADVISOR */}
        <div className="panel ai-panel">
          <span className="ai-icon">✦</span>
          <h2>{t("aggregator.aiRouteAdvisor", "AI Route Advisor")}</h2>
          <p>
            {t(
              "aggregator.routeAdvisorText",
              "Farmers F102 (Raj Farm) and F121 (Fresh Fields) are located on the same route in Nashik. Combining their pickups can reduce transportation cost by approximately 16%."
            )}
          </p>
          <button onClick={() => setActiveModal("optimizeRoute")}>
            {t("aggregator.optimizeRoute", "Optimize Route →")}
          </button>
        </div>
      </div>

      {/* COLLECTION ACTIONS PANEL */}
      <div className="panel">
        <h2>{t("aggregator.collectionActions", "Collection Actions")}</h2>
        <div className="action-grid">
          <Action
            text={t("aggregator.addFarmer", "Add Farmer")}
            icon={Plus}
            onClick={() => setActiveModal("addFarmer")}
          />
          <Action
            text={t("aggregator.schedulePickup", "Schedule Pickup")}
            icon={Calendar}
            onClick={() => setActiveModal("schedulePickup")}
          />
          <Action
            text={t("aggregator.createCollection", "Create Collection")}
            icon={Package}
            onClick={() => setActiveModal("createCollection")}
          />
          <Action
            text={t("aggregator.combineBatches", "Combine Batches")}
            icon={Layers}
            onClick={() => setActiveModal("combineBatches")}
          />
        </div>
      </div>

      <div className="two-column">
        {/* COLLECTION TREND */}
        <div className="panel">
          <h2>{t("aggregator.collectionTrend", "Collection Trend")}</h2>
          <div className="chart">
            {[45, 60, 72, 55, 85, 92, 78].map((height, index) => (
              <div key={index} style={{ height: `${height}%` }} />
            ))}
          </div>
          <div className="chart-labels">
            <span>{t("common.days.mon", "Mon")}</span>
            <span>{t("common.days.tue", "Tue")}</span>
            <span>{t("common.days.wed", "Wed")}</span>
            <span>{t("common.days.thu", "Thu")}</span>
            <span>{t("common.days.fri", "Fri")}</span>
            <span>{t("common.days.sat", "Sat")}</span>
            <span>{t("common.days.sun", "Sun")}</span>
          </div>
        </div>

        {/* RECENT ACTIVITY */}
        <div className="panel">
          <h2>{t("aggregator.recentActivity", "Recent Activity")}</h2>
          {activities.map((act, index) => (
            <Activity key={index} text={act} />
          ))}
        </div>
      </div>

      {/* ==========================================================
          MODALS FOR COLLECTION ACTIONS
      ========================================================== */}

      {/* 1. ADD FARMER MODAL */}
      <Modal
        open={activeModal === "addFarmer"}
        onClose={() => setActiveModal(null)}
        title={t("aggregator.modals.addFarmerTitle", "Add Farmer to Network")}
      >
        <form onSubmit={handleAddFarmerSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-muted mb-1.5">
              {t("aggregator.modals.nameLabel", "Farmer / Farm Name")} *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Anand Agro Farm"
              value={newFarmer.name}
              onChange={(e) => setNewFarmer({ ...newFarmer, name: e.target.value })}
              className="w-full rounded-lg border border-border bg-white px-3 py-2 text-sm outline-none focus:border-brand-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-muted mb-1.5">
                {t("aggregator.modals.cropLabel", "Crop")}
              </label>
              <select
                value={newFarmer.crop}
                onChange={(e) => setNewFarmer({ ...newFarmer, crop: e.target.value })}
                className="w-full rounded-lg border border-border bg-white px-3 py-2 text-sm outline-none focus:border-brand-500"
              >
                <option value="Tomato">Tomato</option>
                <option value="Mango">Mango</option>
                <option value="Banana">Banana</option>
                <option value="Capsicum">Capsicum</option>
                <option value="Potato">Potato</option>
                <option value="Apple">Apple</option>
                <option value="Orange">Orange</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-muted mb-1.5">
                {t("aggregator.modals.qtyLabel", "Quantity Available (kg)")} *
              </label>
              <input
                type="number"
                required
                min="10"
                placeholder="e.g. 350"
                value={newFarmer.quantity}
                onChange={(e) => setNewFarmer({ ...newFarmer, quantity: e.target.value })}
                className="w-full rounded-lg border border-border bg-white px-3 py-2 text-sm outline-none focus:border-brand-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-muted mb-1.5">
                {t("aggregator.modals.locationLabel", "District / Location")}
              </label>
              <input
                type="text"
                required
                value={newFarmer.location}
                onChange={(e) => setNewFarmer({ ...newFarmer, location: e.target.value })}
                className="w-full rounded-lg border border-border bg-white px-3 py-2 text-sm outline-none focus:border-brand-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-muted mb-1.5">
                {t("aggregator.modals.statusLabel", "Initial Status")}
              </label>
              <select
                value={newFarmer.status}
                onChange={(e) => setNewFarmer({ ...newFarmer, status: e.target.value })}
                className="w-full rounded-lg border border-border bg-white px-3 py-2 text-sm outline-none focus:border-brand-500"
              >
                <option value="Ready">Ready</option>
                <option value="Scheduled">Scheduled</option>
                <option value="Pending">Pending</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-border">
            <Button type="button" variant="secondary" size="sm" onClick={() => setActiveModal(null)}>
              {t("batches.modal.cancel", "Cancel")}
            </Button>
            <Button type="submit" size="sm" icon={Plus}>
              {t("aggregator.modals.saveFarmer", "Add Farmer")}
            </Button>
          </div>
        </form>
      </Modal>

      {/* 2. SCHEDULE PICKUP MODAL */}
      <Modal
        open={activeModal === "schedulePickup"}
        onClose={() => setActiveModal(null)}
        title={t("aggregator.modals.scheduleTitle", "Schedule Farmer Pickup")}
      >
        <form onSubmit={handleScheduleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-muted mb-1.5">
              {t("aggregator.modals.selectFarmer", "Select Farmer")}
            </label>
            <select
              value={pickupData.farmerId}
              onChange={(e) => setPickupData({ ...pickupData, farmerId: e.target.value })}
              className="w-full rounded-lg border border-border bg-white px-3 py-2 text-sm outline-none focus:border-brand-500"
            >
              {farmersList.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name} ({f.id}) — {f.crop} ({f.quantity}) [{f.location}]
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-muted mb-1.5">
                {t("aggregator.modals.pickupDate", "Pickup Date")}
              </label>
              <input
                type="date"
                required
                defaultValue={new Date().toISOString().split("T")[0]}
                onChange={(e) => setPickupData({ ...pickupData, date: e.target.value })}
                className="w-full rounded-lg border border-border bg-white px-3 py-2 text-sm outline-none focus:border-brand-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-muted mb-1.5">
                {t("aggregator.modals.pickupTime", "Pickup Time Window")}
              </label>
              <select
                value={pickupData.timeWindow}
                onChange={(e) => setPickupData({ ...pickupData, timeWindow: e.target.value })}
                className="w-full rounded-lg border border-border bg-white px-3 py-2 text-sm outline-none focus:border-brand-500"
              >
                <option value="Morning (08:00 - 11:00)">Morning (08:00 - 11:00)</option>
                <option value="Mid-day (11:00 - 14:00)">Mid-day (11:00 - 14:00)</option>
                <option value="Afternoon (14:00 - 17:00)">Afternoon (14:00 - 17:00)</option>
                <option value="Evening (17:00 - 20:00)">Evening (17:00 - 20:00)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-muted mb-1.5">
              {t("aggregator.modals.vehicleLabel", "Vehicle / Driver")}
            </label>
            <select
              value={pickupData.vehicle}
              onChange={(e) => setPickupData({ ...pickupData, vehicle: e.target.value })}
              className="w-full rounded-lg border border-border bg-white px-3 py-2 text-sm outline-none focus:border-brand-500"
            >
              <option value="Tata Ace 1.5T (MH15-AB-1024)">Tata Ace 1.5T (MH15-AB-1024) - Driver: Ramesh</option>
              <option value="Refrigerated Van 2.5T (MH12-CD-5678)">Refrigerated Van 2.5T (MH12-CD-5678) - Driver: Suresh</option>
              <option value="Mahindra Bolero Maxi (MH14-EF-9012)">Mahindra Bolero Maxi (MH14-EF-9012) - Driver: Vikas</option>
            </select>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-border">
            <Button type="button" variant="secondary" size="sm" onClick={() => setActiveModal(null)}>
              {t("batches.modal.cancel", "Cancel")}
            </Button>
            <Button type="submit" size="sm" icon={Calendar}>
              {t("aggregator.modals.confirmPickup", "Confirm Schedule")}
            </Button>
          </div>
        </form>
      </Modal>

      {/* 3. CREATE COLLECTION MODAL */}
      <Modal
        open={activeModal === "createCollection"}
        onClose={() => setActiveModal(null)}
        title={t("aggregator.modals.collectionTitle", "Record Produce Collection")}
      >
        <form onSubmit={handleCollectionSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-muted mb-1.5">
              {t("aggregator.modals.selectFarmer", "Select Farmer")}
            </label>
            <select
              value={collectionData.farmerId}
              onChange={(e) => {
                const found = farmersList.find((f) => f.id === e.target.value);
                setCollectionData({
                  ...collectionData,
                  farmerId: e.target.value,
                  crop: found?.crop || "Tomato",
                });
              }}
              className="w-full rounded-lg border border-border bg-white px-3 py-2 text-sm outline-none focus:border-brand-500"
            >
              {farmersList.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name} ({f.id}) — {f.crop}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-muted mb-1.5">
                {t("aggregator.modals.weightLabel", "Collected Weight (kg)")} *
              </label>
              <input
                type="number"
                required
                min="1"
                placeholder="e.g. 420"
                value={collectionData.weightKg}
                onChange={(e) => setCollectionData({ ...collectionData, weightKg: e.target.value })}
                className="w-full rounded-lg border border-border bg-white px-3 py-2 text-sm outline-none focus:border-brand-500"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-muted mb-1.5">
                {t("aggregator.modals.gradeLabel", "Quality Grade")}
              </label>
              <select
                value={collectionData.grade}
                onChange={(e) => setCollectionData({ ...collectionData, grade: e.target.value })}
                className="w-full rounded-lg border border-border bg-white px-3 py-2 text-sm outline-none focus:border-brand-500"
              >
                <option value="Grade A">Grade A (Premium / Export)</option>
                <option value="Grade B">Grade B (Standard Market)</option>
                <option value="Grade C">Grade C (Processing / Value-Add)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-muted mb-1.5">
              Receiving Storage Hub
            </label>
            <input
              type="text"
              value={collectionData.storageHub}
              onChange={(e) => setCollectionData({ ...collectionData, storageHub: e.target.value })}
              className="w-full rounded-lg border border-border bg-white px-3 py-2 text-sm outline-none focus:border-brand-500"
            />
          </div>

          <div className="rounded-lg bg-brand-50/60 border border-brand-200/50 p-3 text-xs text-brand-900 flex items-center justify-between">
            <span>Want to run computer vision quality inspection on this collection?</span>
            <Button
              type="button"
              size="sm"
              variant="secondary"
              icon={Sparkles}
              onClick={() => {
                setActiveModal(null);
                navigate("/analyze");
              }}
            >
              Analyze Batch
            </Button>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-border">
            <Button type="button" variant="secondary" size="sm" onClick={() => setActiveModal(null)}>
              {t("batches.modal.cancel", "Cancel")}
            </Button>
            <Button type="submit" size="sm" icon={Package}>
              {t("aggregator.modals.saveCollection", "Record Collection")}
            </Button>
          </div>
        </form>
      </Modal>

      {/* 4. COMBINE BATCHES MODAL */}
      <Modal
        open={activeModal === "combineBatches"}
        onClose={() => setActiveModal(null)}
        title={t("aggregator.modals.combineTitle", "Consolidate & Combine Batches")}
      >
        <form onSubmit={handleCombineSubmit} className="space-y-4">
          <p className="text-xs text-muted">
            {t("aggregator.modals.combineDesc", "Select farmer lots to pool into a consolidated shipment:")}
          </p>

          <div className="space-y-2 border border-border rounded-xl p-3 max-h-56 overflow-y-auto">
            {farmersList.map((f) => {
              const isChecked = selectedLots.includes(f.id);
              return (
                <label
                  key={f.id}
                  className={`flex items-center justify-between p-2.5 rounded-lg border cursor-pointer transition ${
                    isChecked ? "bg-brand-50/50 border-brand-300" : "bg-white border-border hover:bg-bg"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedLots([...selectedLots, f.id]);
                        } else {
                          setSelectedLots(selectedLots.filter((id) => id !== f.id));
                        }
                      }}
                      className="rounded text-brand-700"
                    />
                    <div>
                      <p className="text-sm font-semibold text-ink">{f.name} ({f.id})</p>
                      <p className="text-xs text-muted">{f.crop} · {f.location}</p>
                    </div>
                  </div>
                  <span className="font-mono text-sm font-semibold text-ink">{f.quantity}</span>
                </label>
              );
            })}
          </div>

          <div className="rounded-lg bg-green-50 border border-green-200 p-3 text-xs text-green-800 flex items-center justify-between">
            <span>{t("aggregator.modals.poolSavings", "Estimated freight & handling savings: 18%")}</span>
            <span className="font-semibold">Consolidated Weight: 680 kg</span>
          </div>

          {combinedSuccess && (
            <div className="rounded-lg bg-brand-700 text-white p-2.5 text-xs font-semibold flex items-center gap-2">
              <Check size={16} /> Batches combined successfully! Updating routes...
            </div>
          )}

          <div className="flex justify-end gap-2 pt-3 border-t border-border">
            <Button type="button" variant="secondary" size="sm" onClick={() => setActiveModal(null)}>
              {t("batches.modal.cancel", "Cancel")}
            </Button>
            <Button type="submit" size="sm" icon={Layers} disabled={selectedLots.length < 2}>
              {t("aggregator.modals.confirmCombine", "Combine Lots")}
            </Button>
          </div>
        </form>
      </Modal>

      {/* 5. OPTIMIZE ROUTE MODAL */}
      <Modal
        open={activeModal === "optimizeRoute"}
        onClose={() => setActiveModal(null)}
        title={t("aggregator.modals.routeTitle", "Route Optimization Plan")}
      >
        <div className="space-y-4">
          <p className="text-xs text-muted">
            {t("aggregator.modals.routeDesc", "AI recommends the following multi-stop route:")}
          </p>

          <div className="border border-border rounded-xl p-4 bg-bg space-y-3">
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 rounded-full bg-brand-700 text-white flex items-center justify-center text-xs font-bold shrink-0">1</div>
              <div>
                <p className="text-xs font-semibold text-ink">Depart from: Nashik Distribution Hub</p>
                <p className="text-[11px] text-muted">07:30 AM · Vehicle: Tata Ace 1.5T</p>
              </div>
            </div>

            <div className="ml-3 pl-3 border-l-2 border-dashed border-border py-1 text-[11px] text-muted">
              Travel: 14 km (22 mins)
            </div>

            <div className="flex items-start gap-3">
              <div className="w-6 h-6 rounded-full bg-lime text-brand-900 flex items-center justify-center text-xs font-bold shrink-0">2</div>
              <div>
                <p className="text-xs font-semibold text-ink">Stop 1: Raj Farm (F102)</p>
                <p className="text-[11px] text-muted">08:00 AM · Collect: 420 kg Tomato</p>
              </div>
            </div>

            <div className="ml-3 pl-3 border-l-2 border-dashed border-border py-1 text-[11px] text-muted">
              Travel: 6 km (10 mins) — Consolidated Pickup
            </div>

            <div className="flex items-start gap-3">
              <div className="w-6 h-6 rounded-full bg-lime text-brand-900 flex items-center justify-center text-xs font-bold shrink-0">3</div>
              <div>
                <p className="text-xs font-semibold text-ink">Stop 2: Fresh Fields (F121)</p>
                <p className="text-[11px] text-muted">08:35 AM · Collect: 260 kg Capsicum</p>
              </div>
            </div>

            <div className="ml-3 pl-3 border-l-2 border-dashed border-border py-1 text-[11px] text-muted">
              Direct Highway Transit: 32 km
            </div>

            <div className="flex items-start gap-3">
              <div className="w-6 h-6 rounded-full bg-brand-900 text-white flex items-center justify-center text-xs font-bold shrink-0">4</div>
              <div>
                <p className="text-xs font-semibold text-ink">Final Delivery: Vashi APMC Mandi, Navi Mumbai</p>
                <p className="text-[11px] text-muted">11:15 AM · Offload 680 kg produce at peak morning rates</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="p-3 rounded-lg border border-border bg-white">
              <span className="text-muted block">Fuel & Distance Saved</span>
              <span className="text-sm font-semibold text-green-700">18 km (16% cost reduction)</span>
            </div>
            <div className="p-3 rounded-lg border border-border bg-white">
              <span className="text-muted block">Transit Quality Retention</span>
              <span className="text-sm font-semibold text-ink">98.2% fresh arrival score</span>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-border">
            <Button
              size="sm"
              onClick={() => {
                setActiveModal(null);
                setActivities((prev) => ["Nashik multi-stop route dispatched to Driver Ramesh", ...prev.slice(0, 5)]);
              }}
            >
              Dispatch Route to Driver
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
    <button type="button" onClick={onClick} className="action-card cursor-pointer">
      <div className="flex items-center gap-2.5">
        {Icon && <Icon size={16} className="text-brand-700" />}
        <span>{text}</span>
      </div>
      <span>→</span>
    </button>
  );
}

function Activity({ text }) {
  const { t } = useTranslation();

  const activityKeyMap = {
    "Pickup scheduled for Farmer F102": "aggregator.activities.pickupScheduledF102",
    "New batch collected from F121": "aggregator.activities.batchCollectedF121",
    "Route optimization completed": "aggregator.activities.routeOptimizationDone",
    "Farmer F118 added to network": "aggregator.activities.farmerAddedF118",
  };

  const displayText = activityKeyMap[text] ? t(activityKeyMap[text], text) : text;

  return (
    <div className="activity">
      <span>●</span>
      {displayText}
    </div>
  );
}
