import { ConversionMetrics } from "@/components/ConversionMetrics";

// todo: remove mock functionality
const mockConversionData = {
  proposalsSent: 45,
  contractsSigned: 32,
  monthlyData: [
    { month: "Jul", proposals: 6, contracts: 4 },
    { month: "Aug", proposals: 8, contracts: 6 },
    { month: "Sep", proposals: 7, contracts: 5 },
    { month: "Oct", proposals: 10, contracts: 7 },
    { month: "Nov", proposals: 9, contracts: 7 },
    { month: "Dec", proposals: 5, contracts: 3 },
  ],
};

export default function Reports() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Reports</h1>
        <p className="text-sm text-muted-foreground">
          Business intelligence and performance metrics
        </p>
      </div>

      <ConversionMetrics data={mockConversionData} />
    </div>
  );
}
