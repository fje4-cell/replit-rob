import { TrainingRequestForm } from "@/components/TrainingRequestForm";
import { useLocation } from "wouter";

export default function NewRequest() {
  const [, setLocation] = useLocation();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">New Training Request</h1>
        <p className="text-sm text-muted-foreground">
          Create a new training engagement request
        </p>
      </div>

      <TrainingRequestForm
        onSubmit={(data) => {
          console.log("Submit request:", data);
          setLocation("/requests");
        }}
        onCancel={() => setLocation("/requests")}
      />
    </div>
  );
}
