import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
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
  MessageSquare,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { FeedbackSurvey, ScheduledEvent, Engagement, Client, User, SurveyResponse, ImprovementItem } from "@shared/schema";
import { format } from "date-fns";

type SurveyWithRelations = FeedbackSurvey & {
  event?: ScheduledEvent & {
    engagement?: Engagement & { client?: Client }
  };
  trainer?: User;
};

type EventWithEngagement = ScheduledEvent & {
  engagement?: Engagement & { client?: Client }
};

type FeedbackStats = {
  averageNps: number;
  averageSatisfaction: number;
  totalResponses: number;
  totalParticipants: number;
  responseRate: number;
  recommendationRate: number;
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

  const { data: surveys = [], isLoading: surveysLoading } = useQuery<SurveyWithRelations[]>({
    queryKey: ["/api/feedback/surveys"],
  });

  const { data: stats, isLoading: statsLoading } = useQuery<FeedbackStats>({
    queryKey: ["/api/feedback/stats"],
  });

  const { data: eventsWithoutSurveys = [] } = useQuery<EventWithEngagement[]>({
    queryKey: ["/api/scheduled-events/without-surveys"],
  });

  const createSurveyMutation = useMutation({
    mutationFn: async (data: { eventId: string; surveyLink: string; surveyProvider: string }) => {
      return apiRequest("POST", "/api/feedback/surveys", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/feedback/surveys"] });
      queryClient.invalidateQueries({ queryKey: ["/api/feedback/stats"] });
      queryClient.invalidateQueries({ queryKey: ["/api/scheduled-events/without-surveys"] });
      toast({
        title: "Survey Linked",
        description: "Survey has been linked to the class successfully.",
      });
      setAddSurveyDialogOpen(false);
      setNewSurvey({ eventId: "", surveyLink: "", surveyProvider: "google_forms" });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to link survey",
        variant: "destructive",
      });
    },
  });

  const filteredSurveys = surveys.filter((survey) => {
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      const eventTitle = survey.event?.title?.toLowerCase() || "";
      const engagementTitle = survey.event?.engagement?.title?.toLowerCase() || "";
      const clientName = survey.event?.engagement?.client?.name?.toLowerCase() || "";
      return (
        eventTitle.includes(query) ||
        engagementTitle.includes(query) ||
        clientName.includes(query)
      );
    }
    return true;
  });

  const handleAddSurvey = () => {
    if (!newSurvey.eventId) {
      toast({
        title: "Missing Information",
        description: "Please select a class/event",
        variant: "destructive",
      });
      return;
    }
    createSurveyMutation.mutate(newSurvey);
  };

  const getNpsColor = (score: number | null) => {
    if (score === null) return "text-muted-foreground";
    if (score >= 70) return "text-green-600 dark:text-green-400";
    if (score >= 50) return "text-yellow-600 dark:text-yellow-400";
    return "text-red-600 dark:text-red-400";
  };

  const getProviderLabel = (provider: string | null) => {
    const labels: Record<string, string> = {
      google_forms: "Google Forms",
      typeform: "Typeform",
      surveymonkey: "SurveyMonkey",
      microsoft_forms: "Microsoft Forms",
      other: "Other",
    };
    return labels[provider || ""] || provider || "Unknown";
  };

  const renderStars = (rating: number | null) => {
    const safeRating = rating || 0;
    return (
      <div className="flex items-center gap-0.5">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`h-4 w-4 ${
              star <= safeRating
                ? "fill-yellow-400 text-yellow-400"
                : "text-muted-foreground/30"
            }`}
          />
        ))}
      </div>
    );
  };

  const formatEventDate = (date: Date | string | null) => {
    if (!date) return "No date";
    try {
      return format(new Date(date), "MMM d, yyyy");
    } catch {
      return "Invalid date";
    }
  };

  const aggregateStats = stats || {
    averageNps: 0,
    averageSatisfaction: 0,
    totalResponses: 0,
    totalParticipants: 0,
    responseRate: 0,
    recommendationRate: 0,
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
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
                    {eventsWithoutSurveys.length === 0 ? (
                      <div className="p-2 text-sm text-muted-foreground text-center">
                        No classes available without surveys
                      </div>
                    ) : (
                      eventsWithoutSurveys.map((event) => (
                        <SelectItem key={event.id} value={event.id}>
                          {event.title} - {event.engagement?.client?.name || "Unknown Client"} ({formatEventDate(event.date)})
                        </SelectItem>
                      ))
                    )}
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
              <Button 
                onClick={handleAddSurvey} 
                data-testid="button-save-survey"
                disabled={createSurveyMutation.isPending}
              >
                {createSurveyMutation.isPending ? "Linking..." : "Link Survey"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-sm text-muted-foreground">Average NPS</p>
                {statsLoading ? (
                  <Skeleton className="h-8 w-16" />
                ) : (
                  <p className={`text-2xl font-bold ${getNpsColor(aggregateStats.averageNps)}`}>
                    {aggregateStats.averageNps}
                  </p>
                )}
              </div>
              <div className="p-3 rounded-full bg-green-100 dark:bg-green-900/30">
                <TrendingUp className="h-5 w-5 text-green-600 dark:text-green-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-sm text-muted-foreground">Avg Satisfaction</p>
                {statsLoading ? (
                  <Skeleton className="h-8 w-16" />
                ) : (
                  <div className="flex items-center gap-2">
                    <p className="text-2xl font-bold">{aggregateStats.averageSatisfaction}</p>
                    <Star className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                  </div>
                )}
              </div>
              <div className="p-3 rounded-full bg-yellow-100 dark:bg-yellow-900/30">
                <Star className="h-5 w-5 text-yellow-600 dark:text-yellow-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-sm text-muted-foreground">Response Rate</p>
                {statsLoading ? (
                  <Skeleton className="h-8 w-16" />
                ) : (
                  <p className="text-2xl font-bold">{aggregateStats.responseRate}%</p>
                )}
              </div>
              <div className="p-3 rounded-full bg-muted">
                <Users className="h-5 w-5 text-muted-foreground" />
              </div>
            </div>
            {!statsLoading && (
              <Progress value={aggregateStats.responseRate} className="mt-3 h-1.5" />
            )}
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-sm text-muted-foreground">Would Recommend</p>
                {statsLoading ? (
                  <Skeleton className="h-8 w-16" />
                ) : (
                  <p className="text-2xl font-bold text-green-600 dark:text-green-400">
                    {aggregateStats.recommendationRate}%
                  </p>
                )}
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
          <div className="flex items-center justify-between gap-4 flex-wrap">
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
          {surveysLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-24 w-full" />
              ))}
            </div>
          ) : filteredSurveys.length === 0 ? (
            <div className="text-center py-12">
              <MessageSquare className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
              <h3 className="text-lg font-medium mb-2">No Surveys Found</h3>
              <p className="text-sm text-muted-foreground mb-4">
                {searchQuery 
                  ? "No surveys match your search criteria" 
                  : "Link your first survey to a training class to start collecting feedback"}
              </p>
              {!searchQuery && (
                <Button onClick={() => setAddSurveyDialogOpen(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Link Survey
                </Button>
              )}
            </div>
          ) : (
            <Accordion type="single" collapsible className="space-y-2">
              {filteredSurveys.map((survey) => (
                <SurveyAccordionItem 
                  key={survey.id} 
                  survey={survey}
                  getNpsColor={getNpsColor}
                  getProviderLabel={getProviderLabel}
                  formatEventDate={formatEventDate}
                  renderStars={renderStars}
                />
              ))}
            </Accordion>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function SurveyAccordionItem({
  survey,
  getNpsColor,
  getProviderLabel,
  formatEventDate,
  renderStars,
}: {
  survey: SurveyWithRelations;
  getNpsColor: (score: number | null) => string;
  getProviderLabel: (provider: string | null) => string;
  formatEventDate: (date: Date | string | null) => string;
  renderStars: (rating: number | null) => JSX.Element;
}) {
  const { data: responses = [] } = useQuery<SurveyResponse[]>({
    queryKey: ["/api/feedback/surveys", survey.id, "responses"],
  });

  const { data: improvementItems = [] } = useQuery<ImprovementItem[]>({
    queryKey: ["/api/feedback/improvement-items"],
    select: (data) => data.filter((item) => item.surveyId === survey.id),
  });

  const eventTitle = survey.event?.title || "Unknown Event";
  const clientName = survey.event?.engagement?.client?.name || "Unknown Client";
  const eventDate = formatEventDate(survey.event?.date || null);
  const trainerName = survey.trainer?.name || "Unassigned";
  const responseRate = survey.totalParticipants && survey.totalParticipants > 0
    ? Math.round(((survey.respondents || 0) / survey.totalParticipants) * 100)
    : 0;

  return (
    <AccordionItem
      value={survey.id}
      className="border rounded-lg px-4"
    >
      <AccordionTrigger className="hover:no-underline">
        <div className="flex items-center justify-between w-full mr-4 flex-wrap gap-2">
          <div className="text-left">
            <p className="font-medium">{eventTitle}</p>
            <p className="text-sm text-muted-foreground">
              {clientName} - {eventDate}
            </p>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className={`font-bold ${getNpsColor(survey.npsScore)}`}>
                NPS: {survey.npsScore ?? "N/A"}
              </p>
              <p className="text-xs text-muted-foreground">
                {survey.respondents || 0}/{survey.totalParticipants || 0} responses
              </p>
            </div>
            <Badge variant="outline">{getProviderLabel(survey.surveyProvider)}</Badge>
          </div>
        </div>
      </AccordionTrigger>
      <AccordionContent className="pt-4">
        <div className="space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="p-3 border rounded-md">
              <p className="text-xs text-muted-foreground">Participant Rating</p>
              <div className="flex items-center gap-2 mt-1">
                <span className="font-bold">{survey.participantSatisfaction ?? "N/A"}</span>
                {survey.participantSatisfaction && renderStars(Math.round(survey.participantSatisfaction / 20))}
              </div>
            </div>
            <div className="p-3 border rounded-md">
              <p className="text-xs text-muted-foreground">Sponsor Rating</p>
              <div className="flex items-center gap-2 mt-1">
                <span className="font-bold">{survey.sponsorSatisfaction ?? "N/A"}</span>
                {survey.sponsorSatisfaction && renderStars(Math.round(survey.sponsorSatisfaction / 20))}
              </div>
            </div>
            <div className="p-3 border rounded-md">
              <p className="text-xs text-muted-foreground">Response Rate</p>
              <p className="font-bold mt-1">{responseRate}%</p>
            </div>
            <div className="p-3 border rounded-md">
              <p className="text-xs text-muted-foreground">Instructor</p>
              <p className="font-medium mt-1">{trainerName}</p>
            </div>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            {survey.surveyLink && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => window.open(survey.surveyLink || "", "_blank")}
              >
                <ExternalLink className="h-4 w-4 mr-2" />
                Open Survey
              </Button>
            )}
            <Button variant="outline" size="sm">
              <Download className="h-4 w-4 mr-2" />
              Export Responses
            </Button>
            <Button variant="outline" size="sm">
              <BarChart3 className="h-4 w-4 mr-2" />
              View Analytics
            </Button>
          </div>

          {responses.length > 0 && (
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
                  {responses.map((resp) => (
                    <TableRow key={resp.id}>
                      <TableCell>{resp.respondentName || "Anonymous"}</TableCell>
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
                        {resp.submittedAt ? formatEventDate(resp.submittedAt) : "N/A"}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}

          {improvementItems.length > 0 && (
            <div>
              <h4 className="font-medium mb-2">Improvement Items</h4>
              <div className="space-y-2">
                {improvementItems.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between p-3 border rounded-md flex-wrap gap-2"
                  >
                    <div>
                      <p className="text-sm">{item.description}</p>
                      {item.category && (
                        <Badge variant="outline" className="mt-1 text-xs">
                          {item.category}
                        </Badge>
                      )}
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

          {responses.length === 0 && improvementItems.length === 0 && (
            <div className="text-center py-6 text-muted-foreground">
              <p className="text-sm">No responses or improvement items recorded yet.</p>
            </div>
          )}
        </div>
      </AccordionContent>
    </AccordionItem>
  );
}
