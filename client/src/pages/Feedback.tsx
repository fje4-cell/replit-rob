import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Search,
  Plus,
  Star,
  ExternalLink,
  Users,
  ThumbsUp,
  TrendingUp,
  Download,
  BarChart3,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

// todo: remove mock functionality
const mockFeedbackByClass = [
  {
    eventId: "EVT-001",
    eventTitle: "AI Fundamentals Workshop - Day 1",
    engagementTitle: "AI Fundamentals for Product Teams",
    client: "Acme Corporation",
    eventDate: "Dec 15, 2024",
    instructor: "John Smith",
    surveyLink: "https://forms.google.com/abc123",
    surveyProvider: "Google Forms",
    stats: {
      npsScore: 72,
      participantSatisfaction: 4.5,
      sponsorSatisfaction: 4.8,
      respondents: 18,
      totalParticipants: 24,
    },
    responses: [
      {
        id: "RESP-001",
        respondentName: "Anonymous",
        overallRating: 5,
        contentRating: 5,
        instructorRating: 5,
        wouldRecommend: true,
        comments: "Excellent workshop! Very practical and applicable to our work.",
        improvements: "More hands-on exercises would be great.",
        submittedAt: "Dec 15, 2024, 1:30 PM",
      },
      {
        id: "RESP-002",
        respondentName: "Anonymous",
        overallRating: 4,
        contentRating: 4,
        instructorRating: 5,
        wouldRecommend: true,
        comments: "Good content, well-delivered.",
        improvements: "Could use more real-world case studies.",
        submittedAt: "Dec 15, 2024, 1:45 PM",
      },
    ],
    improvementItems: [
      {
        id: "IMP-001",
        description: "Add more hands-on exercises",
        category: "Content",
        status: "open",
      },
      {
        id: "IMP-002",
        description: "Include more real-world case studies",
        category: "Content",
        status: "in_progress",
      },
    ],
  },
  {
    eventId: "EVT-002",
    eventTitle: "Product Strategy Workshop",
    engagementTitle: "Product Strategy Masterclass",
    client: "TechStart Inc",
    eventDate: "Nov 18, 2024",
    instructor: "Maria Garcia",
    surveyLink: "https://typeform.com/def456",
    surveyProvider: "Typeform",
    stats: {
      npsScore: 85,
      participantSatisfaction: 4.8,
      sponsorSatisfaction: 4.9,
      respondents: 12,
      totalParticipants: 15,
    },
    responses: [],
    improvementItems: [],
  },
];

const aggregateStats = {
  averageNps: 78,
  averageSatisfaction: 4.6,
  totalResponses: 30,
  totalParticipants: 39,
  responseRate: 77,
  recommendationRate: 92,
};

export default function Feedback() {
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [addSurveyDialogOpen, setAddSurveyDialogOpen] = useState(false);
  const [newSurvey, setNewSurvey] = useState({
    eventId: "",
    surveyLink: "",
    surveyProvider: "google_forms",
  });

  const filteredClasses = mockFeedbackByClass.filter((cls) => {
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      return (
        cls.eventTitle.toLowerCase().includes(query) ||
        cls.engagementTitle.toLowerCase().includes(query) ||
        cls.client.toLowerCase().includes(query)
      );
    }
    return true;
  });

  const handleAddSurvey = () => {
    console.log("Add survey:", newSurvey);
    toast({
      title: "Survey Linked",
      description: "Survey has been linked to the class successfully.",
    });
    setAddSurveyDialogOpen(false);
    setNewSurvey({ eventId: "", surveyLink: "", surveyProvider: "google_forms" });
  };

  const getNpsColor = (score: number) => {
    if (score >= 70) return "text-green-600 dark:text-green-400";
    if (score >= 50) return "text-yellow-600 dark:text-yellow-400";
    return "text-red-600 dark:text-red-400";
  };

  const renderStars = (rating: number) => {
    return (
      <div className="flex items-center gap-0.5">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`h-4 w-4 ${
              star <= rating
                ? "fill-yellow-400 text-yellow-400"
                : "text-muted-foreground/30"
            }`}
          />
        ))}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Feedback & Surveys</h1>
          <p className="text-sm text-muted-foreground">
            Track training feedback and survey responses by class
          </p>
        </div>
        <Dialog open={addSurveyDialogOpen} onOpenChange={setAddSurveyDialogOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-add-survey">
              <Plus className="h-4 w-4 mr-2" />
              Link Survey
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Link Survey to Class</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="survey-event">Class / Event</Label>
                <Select
                  value={newSurvey.eventId}
                  onValueChange={(value) =>
                    setNewSurvey({ ...newSurvey, eventId: value })
                  }
                >
                  <SelectTrigger data-testid="select-survey-event">
                    <SelectValue placeholder="Select class" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="EVT-003">
                      Leadership Workshop - Global Solutions (Dec 20)
                    </SelectItem>
                    <SelectItem value="EVT-004">
                      Agile Training - Finance Corp (Dec 22)
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="survey-provider">Survey Provider</Label>
                <Select
                  value={newSurvey.surveyProvider}
                  onValueChange={(value) =>
                    setNewSurvey({ ...newSurvey, surveyProvider: value })
                  }
                >
                  <SelectTrigger data-testid="select-survey-provider">
                    <SelectValue placeholder="Select provider" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="google_forms">Google Forms</SelectItem>
                    <SelectItem value="typeform">Typeform</SelectItem>
                    <SelectItem value="surveymonkey">SurveyMonkey</SelectItem>
                    <SelectItem value="microsoft_forms">Microsoft Forms</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="survey-link">Survey Link</Label>
                <Input
                  id="survey-link"
                  placeholder="https://forms.google.com/..."
                  value={newSurvey.surveyLink}
                  onChange={(e) =>
                    setNewSurvey({ ...newSurvey, surveyLink: e.target.value })
                  }
                  data-testid="input-survey-link"
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setAddSurveyDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleAddSurvey} data-testid="button-save-survey">
                Link Survey
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Average NPS</p>
                <p className={`text-2xl font-bold ${getNpsColor(aggregateStats.averageNps)}`}>
                  {aggregateStats.averageNps}
                </p>
              </div>
              <div className="p-3 rounded-full bg-green-100 dark:bg-green-900/30">
                <TrendingUp className="h-5 w-5 text-green-600 dark:text-green-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Avg Satisfaction</p>
                <div className="flex items-center gap-2">
                  <p className="text-2xl font-bold">{aggregateStats.averageSatisfaction}</p>
                  <Star className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                </div>
              </div>
              <div className="p-3 rounded-full bg-yellow-100 dark:bg-yellow-900/30">
                <Star className="h-5 w-5 text-yellow-600 dark:text-yellow-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Response Rate</p>
                <p className="text-2xl font-bold">{aggregateStats.responseRate}%</p>
              </div>
              <div className="p-3 rounded-full bg-muted">
                <Users className="h-5 w-5 text-muted-foreground" />
              </div>
            </div>
            <Progress value={aggregateStats.responseRate} className="mt-3 h-1.5" />
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Would Recommend</p>
                <p className="text-2xl font-bold text-green-600 dark:text-green-400">
                  {aggregateStats.recommendationRate}%
                </p>
              </div>
              <div className="p-3 rounded-full bg-green-100 dark:bg-green-900/30">
                <ThumbsUp className="h-5 w-5 text-green-600 dark:text-green-400" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-4">
            <CardTitle className="text-lg font-semibold">Feedback by Class</CardTitle>
            <div className="relative w-[300px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search classes..."
                className="pl-9"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                data-testid="input-search-feedback"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Accordion type="single" collapsible className="space-y-2">
            {filteredClasses.map((cls) => (
              <AccordionItem
                key={cls.eventId}
                value={cls.eventId}
                className="border rounded-lg px-4"
              >
                <AccordionTrigger className="hover:no-underline">
                  <div className="flex items-center justify-between w-full mr-4">
                    <div className="text-left">
                      <p className="font-medium">{cls.eventTitle}</p>
                      <p className="text-sm text-muted-foreground">
                        {cls.client} - {cls.eventDate}
                      </p>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className={`font-bold ${getNpsColor(cls.stats.npsScore)}`}>
                          NPS: {cls.stats.npsScore}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {cls.stats.respondents}/{cls.stats.totalParticipants} responses
                        </p>
                      </div>
                      <Badge variant="outline">{cls.surveyProvider}</Badge>
                    </div>
                  </div>
                </AccordionTrigger>
                <AccordionContent className="pt-4">
                  <div className="space-y-4">
                    <div className="grid grid-cols-4 gap-4">
                      <div className="p-3 border rounded-md">
                        <p className="text-xs text-muted-foreground">Participant Rating</p>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="font-bold">{cls.stats.participantSatisfaction}</span>
                          {renderStars(Math.round(cls.stats.participantSatisfaction))}
                        </div>
                      </div>
                      <div className="p-3 border rounded-md">
                        <p className="text-xs text-muted-foreground">Sponsor Rating</p>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="font-bold">{cls.stats.sponsorSatisfaction}</span>
                          {renderStars(Math.round(cls.stats.sponsorSatisfaction))}
                        </div>
                      </div>
                      <div className="p-3 border rounded-md">
                        <p className="text-xs text-muted-foreground">Response Rate</p>
                        <p className="font-bold mt-1">
                          {Math.round((cls.stats.respondents / cls.stats.totalParticipants) * 100)}%
                        </p>
                      </div>
                      <div className="p-3 border rounded-md">
                        <p className="text-xs text-muted-foreground">Instructor</p>
                        <p className="font-medium mt-1">{cls.instructor}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => window.open(cls.surveyLink, "_blank")}
                      >
                        <ExternalLink className="h-4 w-4 mr-2" />
                        Open Survey
                      </Button>
                      <Button variant="outline" size="sm">
                        <Download className="h-4 w-4 mr-2" />
                        Export Responses
                      </Button>
                      <Button variant="outline" size="sm">
                        <BarChart3 className="h-4 w-4 mr-2" />
                        View Analytics
                      </Button>
                    </div>

                    {cls.responses.length > 0 && (
                      <div>
                        <h4 className="font-medium mb-2">Recent Responses</h4>
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead>Respondent</TableHead>
                              <TableHead>Overall</TableHead>
                              <TableHead>Content</TableHead>
                              <TableHead>Instructor</TableHead>
                              <TableHead>Would Recommend</TableHead>
                              <TableHead>Submitted</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {cls.responses.map((resp) => (
                              <TableRow key={resp.id}>
                                <TableCell>{resp.respondentName}</TableCell>
                                <TableCell>{renderStars(resp.overallRating)}</TableCell>
                                <TableCell>{renderStars(resp.contentRating)}</TableCell>
                                <TableCell>{renderStars(resp.instructorRating)}</TableCell>
                                <TableCell>
                                  <Badge
                                    variant={resp.wouldRecommend ? "default" : "secondary"}
                                  >
                                    {resp.wouldRecommend ? "Yes" : "No"}
                                  </Badge>
                                </TableCell>
                                <TableCell className="text-muted-foreground">
                                  {resp.submittedAt}
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </div>
                    )}

                    {cls.improvementItems.length > 0 && (
                      <div>
                        <h4 className="font-medium mb-2">Improvement Items</h4>
                        <div className="space-y-2">
                          {cls.improvementItems.map((item) => (
                            <div
                              key={item.id}
                              className="flex items-center justify-between p-3 border rounded-md"
                            >
                              <div>
                                <p className="text-sm">{item.description}</p>
                                <Badge variant="outline" className="mt-1 text-xs">
                                  {item.category}
                                </Badge>
                              </div>
                              <Badge
                                variant={
                                  item.status === "open"
                                    ? "secondary"
                                    : item.status === "in_progress"
                                    ? "outline"
                                    : "default"
                                }
                              >
                                {item.status.replace("_", " ")}
                              </Badge>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </CardContent>
      </Card>
    </div>
  );
}
