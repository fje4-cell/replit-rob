import { TrainingRequestCard } from "../TrainingRequestCard";

export default function TrainingRequestCardExample() {
  // todo: remove mock functionality
  const mockRequest = {
    id: "TR-2024-042",
    title: "AI Fundamentals for Product Teams",
    client: "Acme Corporation",
    status: "confirmed" as const,
    deliveryMode: "Virtual" as const,
    startDate: "Dec 15, 2024",
    manager: {
      name: "Sarah Chen",
      initials: "SC",
    },
    stage: "Curriculum Dev",
  };

  return (
    <TrainingRequestCard
      request={mockRequest}
      onView={(id) => console.log("View", id)}
      onEdit={(id) => console.log("Edit", id)}
    />
  );
}
