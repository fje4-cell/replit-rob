import { MetricCard } from "../MetricCard";
import { FileText } from "lucide-react";

export default function MetricCardExample() {
  return (
    <MetricCard
      title="Active Requests"
      value={24}
      trend={{ value: 12, label: "vs last month" }}
      icon={FileText}
      testId="metric-active-requests"
    />
  );
}
