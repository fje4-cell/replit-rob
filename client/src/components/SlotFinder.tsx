import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Search, Copy, Check, Calendar, Clock, AlertCircle, User } from "lucide-react";
import type { User as UserType, TrainerAvailability, ScheduledEvent } from "@shared/schema";

interface TimeSlot {
  date: string;
  startTime: string;
  endTime: string;
  trainer: string;
}

interface SlotCriteria {
  startDate: string;
  endDate: string;
  duration: string;
  trainerId: string;
  daysOfWeek: string[];
  timePreference: string;
}

const DAYS_OF_WEEK = [
  { id: "mon", label: "Mon", dayNum: 1 },
  { id: "tue", label: "Tue", dayNum: 2 },
  { id: "wed", label: "Wed", dayNum: 3 },
  { id: "thu", label: "Thu", dayNum: 4 },
  { id: "fri", label: "Fri", dayNum: 5 },
];

export function SlotFinder() {
  const { toast } = useToast();
  const [criteria, setCriteria] = useState<SlotCriteria>({
    startDate: "",
    endDate: "",
    duration: "half-day",
    trainerId: "",
    daysOfWeek: ["mon", "tue", "wed", "thu", "fri"],
    timePreference: "any",
  });
  const [slots, setSlots] = useState<TimeSlot[]>([]);
  const [copied, setCopied] = useState(false);
  const [isSearching, setIsSearching] = useState(false);

  const { data: trainers = [], isLoading: trainersLoading } = useQuery<UserType[]>({
    queryKey: ['/api/trainers'],
  });

  const { data: trainerEvents = [] } = useQuery<ScheduledEvent[]>({
    queryKey: ['/api/trainers', criteria.trainerId, 'events'],
    enabled: !!criteria.trainerId,
  });

  const { data: trainerAvailability = [] } = useQuery<TrainerAvailability[]>({
    queryKey: ['/api/trainers', criteria.trainerId, 'availability'],
    enabled: !!criteria.trainerId,
  });

  const selectedTrainer = trainers.find(t => t.id === criteria.trainerId);

  const handleFindSlots = () => {
    if (!criteria.trainerId) {
      toast({
        title: "Trainer Required",
        description: "Please select a specific trainer to find available slots.",
        variant: "destructive",
      });
      return;
    }

    if (!criteria.startDate || !criteria.endDate) {
      toast({
        title: "Date Range Required",
        description: "Please select a start and end date.",
        variant: "destructive",
      });
      return;
    }

    setIsSearching(true);

    const startDate = new Date(criteria.startDate);
    const endDate = new Date(criteria.endDate);
    const selectedDays = DAYS_OF_WEEK.filter(d => criteria.daysOfWeek.includes(d.id)).map(d => d.dayNum);
    
    const blockedDates = new Set<string>();
    
    trainerEvents.forEach(event => {
      if (event.date) {
        const eventDate = new Date(event.date);
        if (!isNaN(eventDate.getTime())) {
          blockedDates.add(eventDate.toISOString().split('T')[0]);
        }
      }
    });
    
    trainerAvailability.forEach(block => {
      const blockStart = new Date(block.startDate);
      const blockEnd = new Date(block.endDate);
      let current = new Date(blockStart);
      while (current <= blockEnd) {
        blockedDates.add(current.toISOString().split('T')[0]);
        current.setDate(current.getDate() + 1);
      }
    });

    const availableSlots: TimeSlot[] = [];
    let current = new Date(startDate);
    
    while (current <= endDate && availableSlots.length < 20) {
      const dayOfWeek = current.getDay();
      const dateStr = current.toISOString().split('T')[0];
      
      if (selectedDays.includes(dayOfWeek === 0 ? 7 : dayOfWeek) && !blockedDates.has(dateStr)) {
        const formattedDate = current.toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        });

        let startTime = "9:00 AM";
        let endTime = "1:00 PM";
        
        if (criteria.duration === "full-day") {
          endTime = "5:00 PM";
        } else if (criteria.duration === "2-hours") {
          endTime = "11:00 AM";
        }
        
        if (criteria.timePreference === "afternoon") {
          startTime = "1:00 PM";
          endTime = criteria.duration === "full-day" ? "9:00 PM" : "5:00 PM";
          if (criteria.duration === "2-hours") {
            endTime = "3:00 PM";
          }
        }
        
        availableSlots.push({
          date: formattedDate,
          startTime,
          endTime,
          trainer: selectedTrainer?.name || 'Unknown',
        });
      }
      
      current.setDate(current.getDate() + 1);
    }

    setSlots(availableSlots);
    setIsSearching(false);

    if (availableSlots.length === 0) {
      toast({
        title: "No Slots Available",
        description: "No available slots found for the selected criteria.",
      });
    }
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
        <Alert>
          <User className="h-4 w-4" />
          <AlertDescription>
            Select a specific trainer to find their available time slots. The search will exclude
            their booked sessions and blocked time (vacation, holidays).
          </AlertDescription>
        </Alert>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="space-y-2 lg:col-span-2">
            <Label htmlFor="trainer">
              Trainer <span className="text-destructive">*</span>
            </Label>
            {trainersLoading ? (
              <Skeleton className="h-10 w-full" />
            ) : (
              <Select
                value={criteria.trainerId}
                onValueChange={(value) => {
                  setCriteria({ ...criteria, trainerId: value });
                  setSlots([]);
                }}
              >
                <SelectTrigger data-testid="select-slot-trainer">
                  <SelectValue placeholder="Select a trainer" />
                </SelectTrigger>
                <SelectContent>
                  {trainers.length === 0 ? (
                    <div className="py-2 px-3 text-sm text-muted-foreground">No trainers available</div>
                  ) : (
                    trainers.map((trainer) => (
                      <SelectItem key={trainer.id} value={trainer.id}>
                        {trainer.name}
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            )}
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

        <Button 
          onClick={handleFindSlots} 
          disabled={isSearching || !criteria.trainerId}
          data-testid="button-find-slots"
        >
          <Search className="h-4 w-4 mr-2" />
          {isSearching ? "Searching..." : "Find Available Slots"}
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
