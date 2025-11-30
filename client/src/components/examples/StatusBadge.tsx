import { StatusBadge } from "../StatusBadge";

export default function StatusBadgeExample() {
  return (
    <div className="flex flex-wrap gap-2">
      <StatusBadge status="confirmed" />
      <StatusBadge status="tentative" />
      <StatusBadge status="completed" />
      <StatusBadge status="pending" />
      <StatusBadge status="signed" />
    </div>
  );
}
