import { useTranslation } from "react-i18next";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import Card, { CardHeader } from "../ui/Card";

export default function FreshnessChart({ data }) {
  const { t } = useTranslation();
  return (
    <Card>
      <CardHeader title={t("dashboard.freshnessChartTitle")} subtitle={t("dashboard.freshnessChartSubtitle")} />
      <ResponsiveContainer width="100%" height={220}>
        <LineChart data={data} margin={{ left: -20, right: 10 }}>
          <CartesianGrid stroke="#e7e8e2" vertical={false} />
          <XAxis dataKey="day" tick={{ fontSize: 12, fill: "#6b6f66" }} axisLine={false} tickLine={false} />
          <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: "#6b6f66" }} axisLine={false} tickLine={false} />
          <Tooltip
            contentStyle={{ borderRadius: 10, border: "1px solid #e7e8e2", fontSize: 13 }}
            labelStyle={{ fontWeight: 600 }}
          />
          <Line
            type="monotone"
            dataKey="avgFreshness"
            stroke="#5e7a1a"
            strokeWidth={2.5}
            dot={{ r: 3, fill: "#5e7a1a" }}
            activeDot={{ r: 5 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </Card>
  );
}
