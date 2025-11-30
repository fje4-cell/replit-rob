import { useState } from "react";
import { ScheduleCalendar } from "@/components/ScheduleCalendar";
import { SlotFinder } from "@/components/SlotFinder";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Calendar, Search } from "lucide-react";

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
  {
    id: "EVT-004",
    title: "Data Analytics",
    client: "Finance Corp",
    date: new Date(2024, 11, 22),
    startTime: "9:00 AM",
    endTime: "5:00 PM",
    mode: "Virtual" as const,
    instructor: "John Smith",
    status: "confirmed" as const,
  },
];

export default function Schedule() {
  const [activeTab, setActiveTab] = useState("calendar");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Schedule</h1>
        <p className="text-sm text-muted-foreground">
          View and manage training delivery sessions
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="calendar" data-testid="tab-calendar">
            <Calendar className="h-4 w-4 mr-2" />
            Calendar
          </TabsTrigger>
          <TabsTrigger value="find-slots" data-testid="tab-find-slots">
            <Search className="h-4 w-4 mr-2" />
            Find Slots
          </TabsTrigger>
        </TabsList>

        <TabsContent value="calendar" className="mt-6">
          <ScheduleCalendar
            events={mockEvents}
            onEventClick={(id) => console.log("Event clicked:", id)}
            onAddEvent={() => console.log("Add event")}
          />
        </TabsContent>

        <TabsContent value="find-slots" className="mt-6">
          <SlotFinder />
        </TabsContent>
      </Tabs>
    </div>
  );
}
