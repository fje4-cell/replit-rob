import { ScheduleCalendar } from "../ScheduleCalendar";

export default function ScheduleCalendarExample() {
  // todo: remove mock functionality
  const mockEvents = [
    {
      id: "EVT-001",
      title: "AI Workshop",
      client: "Acme Corp",
      date: new Date(2024, 11, 15),
      startTime: "9:00 AM",
      endTime: "12:00 PM",
      mode: "Virtual" as const,
      instructor: "John Smith",
      status: "confirmed" as const,
    },
    {
      id: "EVT-002",
      title: "Product Strategy",
      client: "TechStart",
      date: new Date(2024, 11, 18),
      startTime: "1:00 PM",
      endTime: "5:00 PM",
      mode: "On-site" as const,
      instructor: "Maria Garcia",
      status: "tentative" as const,
    },
    {
      id: "EVT-003",
      title: "Leadership Skills",
      client: "Global Inc",
      date: new Date(2024, 11, 20),
      startTime: "10:00 AM",
      endTime: "4:00 PM",
      mode: "Hybrid" as const,
      instructor: "Sarah Chen",
      status: "confirmed" as const,
    },
  ];

  return (
    <ScheduleCalendar
      events={mockEvents}
      onEventClick={(id) => console.log("Event clicked:", id)}
      onAddEvent={() => console.log("Add event")}
    />
  );
}
