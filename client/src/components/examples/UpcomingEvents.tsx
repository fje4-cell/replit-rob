import { UpcomingEvents } from "../UpcomingEvents";

export default function UpcomingEventsExample() {
  // todo: remove mock functionality
  const mockEvents = [
    {
      id: "EVT-001",
      title: "AI Fundamentals Workshop",
      client: "Acme Corporation",
      date: "Dec 15",
      time: "9:00 AM - 12:00 PM",
      mode: "Virtual" as const,
      instructor: "John Smith",
      status: "confirmed" as const,
    },
    {
      id: "EVT-002",
      title: "Product Strategy Masterclass",
      client: "TechStart Inc",
      date: "Dec 18",
      time: "1:00 PM - 5:00 PM",
      mode: "On-site" as const,
      location: "NYC Office",
      instructor: "Maria Garcia",
      status: "tentative" as const,
    },
  ];

  return <UpcomingEvents events={mockEvents} />;
}
