import { MaterialsChecklist } from "../MaterialsChecklist";

export default function MaterialsChecklistExample() {
  // todo: remove mock functionality
  const mockItems = [
    {
      id: "ITEM-001",
      name: "Participant Guides",
      category: "materials" as const,
      status: "shipped" as const,
      comments: "FedEx tracking #1234567890 - Expected Dec 14",
      lastUpdated: "Nov 30",
      updatedBy: "Sarah",
    },
    {
      id: "ITEM-002",
      name: "Trainer Kit",
      category: "materials" as const,
      status: "ordered" as const,
      comments: "Ordered from Office Depot",
      lastUpdated: "Nov 29",
      updatedBy: "Maria",
    },
    {
      id: "ITEM-003",
      name: "Room Setup Confirmed",
      category: "logistics" as const,
      status: "completed" as const,
      lastUpdated: "Nov 28",
      updatedBy: "John",
    },
    {
      id: "ITEM-004",
      name: "Zoom Link Test",
      category: "logistics" as const,
      status: "not_started" as const,
      lastUpdated: "Nov 25",
      updatedBy: "Sarah",
    },
  ];

  return (
    <MaterialsChecklist
      items={mockItems}
      onAddItem={(item) => console.log("Add item:", item)}
      onUpdateStatus={(id, status) => console.log("Update:", id, status)}
      onDeleteItem={(id) => console.log("Delete:", id)}
    />
  );
}
