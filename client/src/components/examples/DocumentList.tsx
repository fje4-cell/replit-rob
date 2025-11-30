import { DocumentList } from "../DocumentList";

export default function DocumentListExample() {
  // todo: remove mock functionality
  const mockDocuments = [
    {
      id: "DOC-001",
      type: "proposal" as const,
      title: "AI Workshop Proposal.pdf",
      lastUpdated: "Nov 28, 2024",
      status: "final" as const,
      version: "Current",
    },
    {
      id: "DOC-002",
      type: "sow" as const,
      title: "Statement of Work.docx",
      lastUpdated: "Nov 25, 2024",
      status: "signed" as const,
      version: "v2.0",
    },
    {
      id: "DOC-003",
      type: "run_of_show" as const,
      title: "Workshop Agenda.pdf",
      lastUpdated: "Nov 30, 2024",
      status: "draft" as const,
      version: "v1.1",
    },
  ];

  return (
    <DocumentList
      documents={mockDocuments}
      onUpload={(doc) => console.log("Upload", doc)}
      onView={(id) => console.log("View", id)}
      onDownload={(id) => console.log("Download", id)}
    />
  );
}
