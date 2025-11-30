import { useState } from "react";
import { useRoute, Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  ArrowLeft,
  Building2,
  Mail,
  Phone,
  FileText,
  MessageSquare,
  Plus,
  Calendar,
  DollarSign,
} from "lucide-react";
import { StatusBadge } from "@/components/StatusBadge";

// todo: remove mock functionality
const mockClient = {
  id: "client-001",
  name: "Acme Corporation",
  contactName: "John Smith",
  contactEmail: "john.smith@acme.com",
  contactPhone: "(555) 123-4567",
  address: "123 Business Ave, New York, NY 10001",
  status: "active",
  notes: "Key enterprise client. Interested in AI and product management training.",
};

const mockEngagements = [
  {
    id: "TR-2024-042",
    title: "AI Fundamentals for Product Teams",
    status: "confirmed" as const,
    deliveryMode: "Virtual",
    startDate: "Dec 15, 2024",
    stage: "Curriculum Dev",
    revenue: 12500,
  },
  {
    id: "TR-2024-035",
    title: "Product Strategy Workshop",
    status: "completed" as const,
    deliveryMode: "On-site",
    startDate: "Nov 10, 2024",
    stage: "Completed",
    revenue: 18000,
  },
  {
    id: "TR-2024-028",
    title: "Agile Leadership Training",
    status: "completed" as const,
    deliveryMode: "Hybrid",
    startDate: "Oct 5, 2024",
    stage: "Completed",
    revenue: 14500,
  },
];

const mockCommunications = [
  {
    id: "COMM-001",
    type: "email",
    subject: "Re: AI Workshop Scheduling",
    sender: "John Smith",
    timestamp: "Today, 10:30 AM",
    engagement: "AI Fundamentals",
  },
  {
    id: "COMM-002",
    type: "call",
    subject: "Scoping Call Notes",
    sender: "Sarah Chen",
    timestamp: "Yesterday, 2:15 PM",
    engagement: "AI Fundamentals",
  },
  {
    id: "COMM-003",
    type: "email",
    subject: "Follow-up: Product Strategy",
    sender: "John Smith",
    timestamp: "Nov 8, 2024",
    engagement: "Product Strategy",
  },
];

export default function ClientDetail() {
  const [, params] = useRoute("/clients/:id");
  const clientId = params?.id;

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const totalRevenue = mockEngagements.reduce((sum, e) => sum + e.revenue, 0);
  const activeEngagements = mockEngagements.filter(
    (e) => e.status !== "completed"
  ).length;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/clients">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-semibold">{mockClient.name}</h1>
            <Badge variant={mockClient.status === "active" ? "default" : "secondary"}>
              {mockClient.status}
            </Badge>
          </div>
          <p className="text-sm text-muted-foreground">Client ID: {clientId}</p>
        </div>
        <Button data-testid="button-add-engagement">
          <Plus className="h-4 w-4 mr-2" />
          New Engagement
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Building2 className="h-5 w-5" />
              Client Details
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-3">
              <Avatar className="h-12 w-12">
                <AvatarFallback>
                  {mockClient.name.split(" ").map((n) => n[0]).join("").substring(0, 2)}
                </AvatarFallback>
              </Avatar>
              <div>
                <p className="font-medium">{mockClient.contactName}</p>
                <p className="text-sm text-muted-foreground">Primary Contact</p>
              </div>
            </div>

            <div className="space-y-3 pt-2">
              <div className="flex items-center gap-2 text-sm">
                <Mail className="h-4 w-4 text-muted-foreground" />
                <a href={`mailto:${mockClient.contactEmail}`} className="hover:underline">
                  {mockClient.contactEmail}
                </a>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Phone className="h-4 w-4 text-muted-foreground" />
                <span>{mockClient.contactPhone}</span>
              </div>
            </div>

            {mockClient.notes && (
              <div className="pt-2">
                <p className="text-sm text-muted-foreground">Notes</p>
                <p className="text-sm mt-1">{mockClient.notes}</p>
              </div>
            )}
          </CardContent>
        </Card>

        <div className="lg:col-span-2 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Total Revenue</p>
                    <p className="text-2xl font-bold text-green-600 dark:text-green-400">
                      {formatCurrency(totalRevenue)}
                    </p>
                  </div>
                  <DollarSign className="h-5 w-5 text-muted-foreground" />
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Total Engagements</p>
                    <p className="text-2xl font-bold">{mockEngagements.length}</p>
                  </div>
                  <FileText className="h-5 w-5 text-muted-foreground" />
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Active</p>
                    <p className="text-2xl font-bold">{activeEngagements}</p>
                  </div>
                  <Calendar className="h-5 w-5 text-muted-foreground" />
                </div>
              </CardContent>
            </Card>
          </div>

          <Tabs defaultValue="engagements">
            <TabsList>
              <TabsTrigger value="engagements" data-testid="tab-engagements">
                <FileText className="h-4 w-4 mr-2" />
                Engagements
              </TabsTrigger>
              <TabsTrigger value="communications" data-testid="tab-communications">
                <MessageSquare className="h-4 w-4 mr-2" />
                Communications
              </TabsTrigger>
            </TabsList>

            <TabsContent value="engagements" className="mt-4">
              <Card>
                <CardContent className="pt-6">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Request #</TableHead>
                        <TableHead>Title</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Mode</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead>Revenue</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {mockEngagements.map((engagement) => (
                        <TableRow key={engagement.id}>
                          <TableCell>
                            <Link href={`/requests/${engagement.id}`}>
                              <span className="font-mono text-sm hover:underline cursor-pointer">
                                {engagement.id}
                              </span>
                            </Link>
                          </TableCell>
                          <TableCell className="font-medium">
                            {engagement.title}
                          </TableCell>
                          <TableCell>
                            <StatusBadge status={engagement.status} />
                          </TableCell>
                          <TableCell className="text-muted-foreground">
                            {engagement.deliveryMode}
                          </TableCell>
                          <TableCell className="text-muted-foreground">
                            {engagement.startDate}
                          </TableCell>
                          <TableCell className="font-medium">
                            {formatCurrency(engagement.revenue)}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="communications" className="mt-4">
              <Card>
                <CardContent className="pt-6">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Type</TableHead>
                        <TableHead>Subject</TableHead>
                        <TableHead>Engagement</TableHead>
                        <TableHead>From</TableHead>
                        <TableHead>Date</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {mockCommunications.map((comm) => (
                        <TableRow key={comm.id}>
                          <TableCell>
                            <Badge variant="secondary">{comm.type}</Badge>
                          </TableCell>
                          <TableCell className="font-medium">{comm.subject}</TableCell>
                          <TableCell className="text-muted-foreground">
                            {comm.engagement}
                          </TableCell>
                          <TableCell className="text-muted-foreground">
                            {comm.sender}
                          </TableCell>
                          <TableCell className="text-muted-foreground">
                            {comm.timestamp}
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
