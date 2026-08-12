import React, { useEffect, useState } from 'react';
import { LineChart } from '@mui/x-charts';
import { Box } from '@mui/material';
import { format } from 'date-fns';

interface enquireData {
  date: string;
  count: number;
}

interface EnquireChartProps {
  enquireData: enquireData[];
}

const MyAreaChart = ({ enquireData }: EnquireChartProps) => {
  const [chartData, setChartData] = useState<{ dates: string[]; counts: number[] }>({
    dates: [],
    counts: [],
  });

  useEffect(() => {
    const dates: string[] = enquireData.map((item: enquireData) =>
      format(new Date(item.date), 'MMM dd, yyyy')
    );
    const counts: number[] = enquireData.map((item: enquireData) => item.count);
    setChartData({ dates, counts });
  }, [enquireData]);

  return (
    <Box sx={{ width: '100%' }}>
      {chartData.dates.length === 0 ? (
        <Box sx={{ textAlign: 'center', py: 10, color: 'text.secondary' }}>
          No data available
        </Box>
      ) : (
        <LineChart
          xAxis={[
            {
              scaleType: 'point',
              data: chartData.dates,
            },
          ]}
          series={[
            {
              data: chartData.counts,
              area: false,
              baseline: 'min',
              curve: 'linear',
              color: '#FF9F43',
            },
          ]}
          height={499}
        />
      )}
    </Box>
  );
};

export default MyAreaChart;
