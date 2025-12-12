import React, { memo } from 'react';
import { Line, Bar } from 'react-chartjs-2';
import { 
  lineChartOptions, 
  barChartOptions, 
  createLineChartData, 
  createBarChartData 
} from '../utils/chartUtils';
import './Chart.css';

const Chart = memo(({ 
  type = 'line', 
  data, 
  title, 
  height = 300,
  className = '',
  ...props 
}) => {
  // Handle null or undefined data
  if (!data || !data.labels) {
    return (
      <div className={`chart-container ${className}`}>
        {title && <h3 className="chart-title">{title}</h3>}
        <div className="chart-wrapper" style={{ height: `${height}px` }}>
          <div className="chart-loading">
            <div className="loading-spinner"></div>
            <p>Loading chart data...</p>
          </div>
        </div>
      </div>
    );
  }

  const chartOptions = type === 'line' ? lineChartOptions : barChartOptions;
  
  const chartData = type === 'line' 
    ? createLineChartData(data.labels, data.datasets)
    : createBarChartData(data.labels, data.data, data.label);

  const ChartComponent = type === 'line' ? Line : Bar;

  return (
    <div className={`chart-container ${className}`}>
      {title && <h3 className="chart-title">{title}</h3>}
      <div className="chart-wrapper" style={{ height: `${height}px` }}>
        <ChartComponent 
          data={chartData} 
          options={chartOptions}
          {...props}
        />
      </div>
    </div>
  );
});

Chart.displayName = 'Chart';

export default Chart;
