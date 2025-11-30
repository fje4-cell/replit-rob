import { CommunicationTimeline } from "../CommunicationTimeline";

export default function CommunicationTimelineExample() {
  // todo: remove mock functionality
  const mockCommunications = [
    {
      id: "COMM-001",
      type: "email" as const,
      sender: { name: "John Smith", email: "john@acme.com", initials: "JS" },
      recipients: ["sarah@traininghub.com"],
      subject: "Re: AI Workshop Scheduling",
      body: "Hi Sarah, I wanted to follow up on our earlier discussion about the AI Workshop. We've finalized the participant list and would like to confirm December 15th as the delivery date. Please let me know if there are any materials we should prepare in advance.",
      timestamp: "Today, 10:30 AM",
      attachments: [{ name: "participants.xlsx", size: "24 KB" }],
      tags: ["Client Decision"],
    },
    {
      id: "COMM-002",
      type: "call" as const,
      sender: { name: "Sarah Chen", initials: "SC" },
      subject: "Scoping Call Notes",
      body: "Discussed training objectives with client. Key requirements: focus on practical AI applications, include hands-on exercises, 4-hour duration. Client prefers morning sessions.",
      timestamp: "Yesterday, 2:15 PM",
      tags: ["Scoping Call"],
    },
    {
      id: "COMM-003",
      type: "note" as const,
      sender: { name: "Maria Garcia", initials: "MG" },
      body: "Updated curriculum outline based on client feedback. Added section on generative AI tools per their request.",
      timestamp: "Nov 28, 2024",
    },
  ];

  return (
    <CommunicationTimeline
      communications={mockCommunications}
      onAddCommunication={() => console.log("Add communication")}
    />
  );
}
