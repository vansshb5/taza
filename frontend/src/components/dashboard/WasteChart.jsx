import { useTranslation } from "react-i18next";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from "recharts";
import Card, { CardHeader } from "../ui/Card";

export default function WasteChart({ data }) {
  const { t } = useTranslation();
  return (
    <Card>
      <CardHeader title={t("dashboard.wasteChartTitle")} subtitle={t("dashboard.wasteChartSubtitle")} />
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={data} margin={{ left: -20, right: 10 }}>
          <CartesianGrid stroke="#e7e8e2" vertical={false} />
          <XAxis dataKey="week" tick={{ fontSize: 12, fill: "#6b6f66" }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fontSize: 12, fill: "#6b6f66" }} axisLine={false} tickLine={false} />
          <Tooltip contentStyle={{ borderRadius: 10, border: "1px solid #e7e8e2", fontSize: 13 }} />
          <Legend wrapperStyle={{ fontSize: 12 }} />
          <Bar dataKey="withoutAI" name="Without AI" fill="#e7e8e2" radius={[4, 4, 0, 0]} />
          <Bar dataKey="withAI" name="With Taza" fill="#5e7a1a" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </Card>
  );
}
