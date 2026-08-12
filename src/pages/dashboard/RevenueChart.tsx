import { useEffect, useState } from "react";
import { LineChart } from "@mui/x-charts/LineChart";
import { Box } from "@mui/material";

interface RevenueData {
  month: string;
  year: string;
  avg_revenue: number | null;
}

interface RevenueChartProps {
  revenueData: RevenueData[];
}

function RevenueChart({ revenueData }: RevenueChartProps) {
  const [chartData, setChartData] = useState<{ labels: string[]; revenues: number[] }>({
    labels: [],
    revenues: [],
  });

  useEffect(() => {
    if (!revenueData || revenueData.length === 0) {
      setChartData({ labels: [], revenues: [] });

      return;
    }

    const validData = revenueData.filter(item => item.avg_revenue !== null);

    const labels = validData.map(item => `${item.month} ${item.year}`);
    const revenues = validData.map(item => item.avg_revenue as number);

    setChartData({ labels, revenues });
  }, [revenueData]);

  return (
    <Box sx={{ width: "100%", height: 500 }}>
      <LineChart
        xAxis={[
          {
            scaleType: "point",
            data: chartData.labels,
          },
        ]}
        yAxis={[
          {
            valueFormatter: (value: number) => {
              if (value >= 1_000_000) return `$${(value / 1_000_000).toFixed(1)}M`;
              if (value >= 1_000) return `$${(value / 1_000).toFixed(1)}K`;

              return value ? `$${value}` : "No Data";
            },
          },
        ]}
        series={[
          {
            data: chartData.revenues,
            area: true,
            baseline: "min",
            color: "#5288FD",
          },
        ]}
        grid={{ vertical: true, horizontal: true }}
        height={500}
      />
    </Box>
  );
}

export default RevenueChart;
