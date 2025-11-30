import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { TrendingUp, TrendingDown, Users, Star, MessageSquare } from "lucide-react";

interface FeedbackData {
  nps: number;
  participantSatisfaction: number;
  sponsorSatisfaction?: number;
  respondents: number;
  totalParticipants: number;
  comments: { text: string; sentiment: "positive" | "neutral" | "negative" }[];
  improvements: {
    id: string;
    description: string;
    category: string;
    status: "open" | "in_progress" | "closed";
    owner: string;
  }[];
}

interface FeedbackSummaryProps {
  feedback: FeedbackData;
  eventTitle?: string;
}

export function FeedbackSummary({ feedback, eventTitle }: FeedbackSummaryProps) {
  const getNpsColor = (nps: number) => {
    if (nps >= 50) return "text-green-600 dark:text-green-400";
    if (nps >= 0) return "text-yellow-600 dark:text-yellow-400";
    return "text-red-600 dark:text-red-400";
  };

  const getNpsBg = (nps: number) => {
    if (nps >= 50) return "bg-green-100 dark:bg-green-900/30";
    if (nps >= 0) return "bg-yellow-100 dark:bg-yellow-900/30";
    return "bg-red-100 dark:bg-red-900/30";
  };

  const openImprovements = feedback.improvements.filter(
    (i) => i.status !== "closed"
  ).length;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">NPS Score</p>
                <p className={`text-3xl font-bold ${getNpsColor(feedback.nps)}`}>
                  {feedback.nps}
                </p>
              </div>
              <div
                className={`p-3 rounded-full ${getNpsBg(feedback.nps)}`}
              >
                {feedback.nps >= 0 ? (
                  <TrendingUp className={`h-6 w-6 ${getNpsColor(feedback.nps)}`} />
                ) : (
                  <TrendingDown className={`h-6 w-6 ${getNpsColor(feedback.nps)}`} />
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">
                  Participant Satisfaction
                </p>
                <p className="text-3xl font-bold">
                  {feedback.participantSatisfaction}%
                </p>
              </div>
              <div className="p-3 rounded-full bg-primary/10">
                <Star className="h-6 w-6 text-primary" />
              </div>
            </div>
            <Progress
              value={feedback.participantSatisfaction}
              className="mt-3 h-2"
            />
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Response Rate</p>
                <p className="text-3xl font-bold">
                  {Math.round(
                    (feedback.respondents / feedback.totalParticipants) * 100
                  )}
                  %
                </p>
              </div>
              <div className="p-3 rounded-full bg-muted">
                <Users className="h-6 w-6 text-muted-foreground" />
              </div>
            </div>
            <p className="text-sm text-muted-foreground mt-2">
              {feedback.respondents} of {feedback.totalParticipants} responded
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Open Items</p>
                <p className="text-3xl font-bold">{openImprovements}</p>
              </div>
              <div className="p-3 rounded-full bg-muted">
                <MessageSquare className="h-6 w-6 text-muted-foreground" />
              </div>
            </div>
            <p className="text-sm text-muted-foreground mt-2">
              {feedback.improvements.length} total improvement items
            </p>
          </CardContent>
        </Card>
      </div>

      {feedback.comments.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg font-semibold">Key Comments</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {feedback.comments.map((comment, idx) => (
              <div
                key={idx}
                className="p-3 rounded-md border bg-muted/30"
                data-testid={`feedback-comment-${idx}`}
              >
                <div className="flex items-start gap-3">
                  <Badge
                    variant={
                      comment.sentiment === "positive"
                        ? "default"
                        : comment.sentiment === "negative"
                        ? "destructive"
                        : "secondary"
                    }
                  >
                    {comment.sentiment}
                  </Badge>
                  <p className="text-sm flex-1">{comment.text}</p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {feedback.improvements.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg font-semibold">
              Improvement Items
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Description</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Owner</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {feedback.improvements.map((item) => (
                  <TableRow key={item.id} data-testid={`improvement-${item.id}`}>
                    <TableCell className="font-medium">
                      {item.description}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {item.category}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {item.owner}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={
                          item.status === "closed"
                            ? "outline"
                            : item.status === "in_progress"
                            ? "default"
                            : "secondary"
                        }
                      >
                        {item.status.replace("_", " ")}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
