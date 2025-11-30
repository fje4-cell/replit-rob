import { DocumentList } from "@/components/DocumentList";
import { useToast } from "@/hooks/use-toast";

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
  {
    id: "DOC-004",
    type: "courseware" as const,
    title: "AI Fundamentals Slides.pptx",
    lastUpdated: "Nov 29, 2024",
    status: "final" as const,
    version: "Current",
  },
  {
    id: "DOC-005",
    type: "sow" as const,
    title: "Product Strategy SOW.pdf",
    lastUpdated: "Nov 20, 2024",
    status: "pending" as const,
    version: "v1.0",
  },
  {
    id: "DOC-006",
    type: "proposal" as const,
    title: "Leadership Training Proposal.pdf",
    lastUpdated: "Nov 18, 2024",
    status: "draft" as const,
    version: "v1.0",
  },
];

export default function Documents() {
  const { toast } = useToast();

  const handleUpload = (doc: any) => {
    console.log("Upload document:", doc);
    toast({
      title: "Document Added",
      description: "Document has been uploaded successfully.",
    });
  };

  const handleView = (id: string) => {
    console.log("View document:", id);
  };

  const handleDownload = (id: string) => {
    console.log("Download document:", id);
    toast({
      title: "Download Started",
      description: "Your document download will begin shortly.",
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Documents</h1>
        <p className="text-sm text-muted-foreground">
          Manage proposals, contracts, and training materials
        </p>
      </div>

      <DocumentList
        documents={mockDocuments}
        onUpload={handleUpload}
        onView={handleView}
        onDownload={handleDownload}
      />
    </div>
  );
}
