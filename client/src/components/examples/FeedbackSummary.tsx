import { FeedbackSummary } from "../FeedbackSummary";

export default function FeedbackSummaryExample() {
  // todo: remove mock functionality
  const mockFeedback = {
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
    ],
  };

  return <FeedbackSummary feedback={mockFeedback} eventTitle="AI Workshop" />;
}
