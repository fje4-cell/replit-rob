import { TrainingRequestForm } from "../TrainingRequestForm";

export default function TrainingRequestFormExample() {
  return (
    <TrainingRequestForm
      onSubmit={(data) => console.log("Submit:", data)}
      onCancel={() => console.log("Cancel")}
    />
  );
}
