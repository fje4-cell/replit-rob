import { ConversionMetrics } from "../ConversionMetrics";

export default function ConversionMetricsExample() {
  // todo: remove mock functionality
  const mockData = {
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

  return <ConversionMetrics data={mockData} />;
}
