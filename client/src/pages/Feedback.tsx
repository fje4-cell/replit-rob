import { FeedbackSummary } from "@/components/FeedbackSummary";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useState } from "react";

// todo: remove mock functionality
const mockFeedbackData = {
  nps: 72,
  participantSatisfaction: 94,
  sponsorSatisfaction: 88,
  respondents: 18,
  totalParticipants: 24,
  comments: [
    {
      text: "Excellent workshop! The hands-on exercises were incredibly helpful for understanding AI concepts.",
      sentiment: "positive" as const,
    },
    {
      text: "Would have liked more time for Q&A at the end of each section.",
      sentiment: "neutral" as const,
    },
    {
      text: "The instructor was very knowledgeable and engaging. Highly recommend!",
      sentiment: "positive" as const,
    },
  ],
  improvements: [
    {
      id: "IMP-001",
      description: "Add more hands-on AI tool demonstrations",
      category: "Content",
      status: "in_progress" as const,
      owner: "John Smith",
    },
    {
      id: "IMP-002",
      description: "Extend Q&A sessions by 10 minutes",
      category: "Delivery",
      status: "open" as const,
      owner: "Maria Garcia",
    },
    {
      id: "IMP-003",
      description: "Update slide deck with new case studies",
      category: "Content",
      status: "closed" as const,
      owner: "Sarah Chen",
    },
  ],
};

const mockEvents = [
  { id: "EVT-001", title: "AI Fundamentals Workshop - Acme Corp", date: "Dec 15, 2024" },
  { id: "EVT-002", title: "Product Strategy - TechStart", date: "Nov 28, 2024" },
  { id: "EVT-003", title: "Leadership Skills - Global Inc", date: "Nov 20, 2024" },
];

export default function Feedback() {
  const [selectedEvent, setSelectedEvent] = useState(mockEvents[0].id);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Feedback & Evaluations</h1>
        <p className="text-sm text-muted-foreground">
          Review session feedback and track improvement items
        </p>
      </div>

      <Tabs value={selectedEvent} onValueChange={setSelectedEvent}>
        <TabsList className="flex-wrap h-auto gap-1">
          {mockEvents.map((event) => (
            <TabsTrigger
              key={event.id}
              value={event.id}
              className="text-sm"
              data-testid={`tab-event-${event.id}`}
            >
              {event.title}
            </TabsTrigger>
          ))}
        </TabsList>

        {mockEvents.map((event) => (
          <TabsContent key={event.id} value={event.id} className="mt-6">
            <FeedbackSummary
              feedback={mockFeedbackData}
              eventTitle={event.title}
            />
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
