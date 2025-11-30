import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Search, Copy, Check, Calendar, Clock } from "lucide-react";

interface TimeSlot {
  date: string;
  startTime: string;
  endTime: string;
  trainer: string;
}

interface SlotFinderProps {
  trainers?: { id: string; name: string }[];
  onFindSlots?: (criteria: SlotCriteria) => TimeSlot[];
}

interface SlotCriteria {
  startDate: string;
  endDate: string;
  duration: string;
  trainers: string[];
  daysOfWeek: string[];
  timePreference: string;
}

const DAYS_OF_WEEK = [
  { id: "mon", label: "Mon" },
  { id: "tue", label: "Tue" },
  { id: "wed", label: "Wed" },
  { id: "thu", label: "Thu" },
  { id: "fri", label: "Fri" },
];

export function SlotFinder({ trainers = [], onFindSlots }: SlotFinderProps) {
  const { toast } = useToast();
  const [criteria, setCriteria] = useState<SlotCriteria>({
    startDate: "",
    endDate: "",
    duration: "half-day",
    trainers: [],
    daysOfWeek: ["mon", "tue", "wed", "thu", "fri"],
    timePreference: "any",
  });
  const [slots, setSlots] = useState<TimeSlot[]>([]);
  const [copied, setCopied] = useState(false);

  // todo: remove mock functionality
  const mockTrainers = trainers.length > 0 ? trainers : [
    { id: "1", name: "John Smith" },
    { id: "2", name: "Maria Garcia" },
    { id: "3", name: "Sarah Chen" },
  ];

  const handleFindSlots = () => {
    // todo: remove mock functionality
    const mockSlots: TimeSlot[] = [
      { date: "Dec 16, 2024", startTime: "9:00 AM", endTime: "1:00 PM", trainer: "John Smith" },
      { date: "Dec 17, 2024", startTime: "9:00 AM", endTime: "1:00 PM", trainer: "John Smith" },
      { date: "Dec 18, 2024", startTime: "2:00 PM", endTime: "6:00 PM", trainer: "Maria Garcia" },
      { date: "Dec 19, 2024", startTime: "9:00 AM", endTime: "1:00 PM", trainer: "Sarah Chen" },
      { date: "Dec 20, 2024", startTime: "9:00 AM", endTime: "1:00 PM", trainer: "John Smith" },
    ];
    
    const result = onFindSlots?.(criteria) ?? mockSlots;
    setSlots(result);
  };

  const formatSlotsForEmail = () => {
    return slots
      .map(
        (slot) =>
          `- ${slot.date}, ${slot.startTime} - ${slot.endTime} (${slot.trainer})`
      )
      .join("\n");
  };

  const handleCopy = async () => {
    const text = formatSlotsForEmail();
    await navigator.clipboard.writeText(text);
    setCopied(true);
    toast({
      title: "Copied to clipboard",
      description: "Available slots have been copied to your clipboard.",
    });
    setTimeout(() => setCopied(false), 2000);
  };

  const toggleDay = (dayId: string) => {
    setCriteria((prev) => ({
      ...prev,
      daysOfWeek: prev.daysOfWeek.includes(dayId)
        ? prev.daysOfWeek.filter((d) => d !== dayId)
        : [...prev.daysOfWeek, dayId],
    }));
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg font-semibold flex items-center gap-2">
          <Calendar className="h-5 w-5" />
          Find Available Slots
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="space-y-2">
            <Label htmlFor="start-date">Start Date</Label>
            <Input
              id="start-date"
              type="date"
              value={criteria.startDate}
              onChange={(e) =>
                setCriteria({ ...criteria, startDate: e.target.value })
              }
              data-testid="input-slot-start"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="end-date">End Date</Label>
            <Input
              id="end-date"
              type="date"
              value={criteria.endDate}
              onChange={(e) =>
                setCriteria({ ...criteria, endDate: e.target.value })
              }
              data-testid="input-slot-end"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="duration">Duration</Label>
            <Select
              value={criteria.duration}
              onValueChange={(value) =>
                setCriteria({ ...criteria, duration: value })
              }
            >
              <SelectTrigger data-testid="select-slot-duration">
                <SelectValue placeholder="Select duration" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="2-hours">2 Hours</SelectItem>
                <SelectItem value="half-day">Half Day (4 hours)</SelectItem>
                <SelectItem value="full-day">Full Day (8 hours)</SelectItem>
                <SelectItem value="two-days">2 Days</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="trainer">Trainer (Optional)</Label>
            <Select
              value={criteria.trainers[0] || "any"}
              onValueChange={(value) =>
                setCriteria({
                  ...criteria,
                  trainers: value === "any" ? [] : [value],
                })
              }
            >
              <SelectTrigger data-testid="select-slot-trainer">
                <SelectValue placeholder="Any trainer" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="any">Any Trainer</SelectItem>
                {mockTrainers.map((trainer) => (
                  <SelectItem key={trainer.id} value={trainer.id}>
                    {trainer.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="time-preference">Time Preference</Label>
            <Select
              value={criteria.timePreference}
              onValueChange={(value) =>
                setCriteria({ ...criteria, timePreference: value })
              }
            >
              <SelectTrigger data-testid="select-time-preference">
                <SelectValue placeholder="Any time" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="any">Any Time</SelectItem>
                <SelectItem value="morning">Morning (Before 12 PM)</SelectItem>
                <SelectItem value="afternoon">Afternoon (After 12 PM)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="space-y-2">
          <Label>Days of Week</Label>
          <div className="flex items-center gap-4 flex-wrap">
            {DAYS_OF_WEEK.map((day) => (
              <div key={day.id} className="flex items-center gap-2">
                <Checkbox
                  id={day.id}
                  checked={criteria.daysOfWeek.includes(day.id)}
                  onCheckedChange={() => toggleDay(day.id)}
                />
                <Label htmlFor={day.id} className="text-sm font-normal">
                  {day.label}
                </Label>
              </div>
            ))}
          </div>
        </div>

        <Button onClick={handleFindSlots} data-testid="button-find-slots">
          <Search className="h-4 w-4 mr-2" />
          Find Available Slots
        </Button>

        {slots.length > 0 && (
          <div className="space-y-4 border-t pt-4">
            <div className="flex items-center justify-between">
              <h4 className="font-medium">Available Slots ({slots.length})</h4>
              <Button
                variant="outline"
                size="sm"
                onClick={handleCopy}
                data-testid="button-copy-slots"
              >
                {copied ? (
                  <>
                    <Check className="h-4 w-4 mr-1" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4 mr-1" />
                    Copy for Email
                  </>
                )}
              </Button>
            </div>

            <div className="space-y-2 max-h-[300px] overflow-y-auto">
              {slots.map((slot, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between p-3 border rounded-md bg-muted/30"
                  data-testid={`slot-${idx}`}
                >
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-muted-foreground" />
                      <span className="font-medium">{slot.date}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm text-muted-foreground">
                        {slot.startTime} - {slot.endTime}
                      </span>
                    </div>
                  </div>
                  <span className="text-sm text-muted-foreground">
                    {slot.trainer}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
