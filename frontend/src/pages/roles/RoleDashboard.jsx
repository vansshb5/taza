import { Navigate, useParams } from "react-router-dom";
import FarmerDashboard from "./FarmerDashboard";
import AggregatorDashboard from "./AggregatorDashboard";
import PackHouseDashboard from "./PackHouseDashboard";
import MandiDashboard from "./MandiDashboard";
import ColdChainDashboard from "./ColdChainDashboard";
import RetailerDashboard from "./RetailerDashboard";
import ConsumerDashboard from "./ConsumerDashboard";

// URL slug (matches ROLES in AppContext) -> role dashboard page.
export const ROLE_DASHBOARDS = {
  farmer: FarmerDashboard,
  aggregator: AggregatorDashboard,
  "pack-house": PackHouseDashboard,
  mandi: MandiDashboard,
  "cold-chain": ColdChainDashboard,
  retailer: RetailerDashboard,
  consumer: ConsumerDashboard,
};

export default function RoleDashboard() {
  const { role } = useParams();
  const Page = ROLE_DASHBOARDS[role];
  // Roles without a dedicated page (e.g. warehouse) use the live dashboard.
  if (!Page) return <Navigate to="/dashboard" replace />;
  return <Page />;
}
