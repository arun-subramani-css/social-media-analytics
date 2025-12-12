import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

export const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      position: 'top',
      labels: {
        usePointStyle: true,
        padding: 20,
        font: {
          size: 12
        }
      }
    },
    tooltip: {
      mode: 'index',
      intersect: false,
      backgroundColor: 'rgba(0, 0, 0, 0.8)',
      titleColor: '#fff',
      bodyColor: '#fff',
      borderColor: '#06B6D4',
      borderWidth: 1
    }
  },
  scales: {
    x: {
      grid: {
        display: false
      },
      ticks: {
        maxTicksLimit: 7
      }
    },
    y: {
      grid: {
        color: 'rgba(0, 0, 0, 0.1)'
      },
      beginAtZero: true
    }
  },
  interaction: {
    mode: 'nearest',
    axis: 'x',
    intersect: false
  }
};

export const lineChartOptions = {
  ...chartOptions,
  elements: {
    line: {
      tension: 0.4
    },
    point: {
      radius: 4,
      hoverRadius: 6
    }
  },
  plugins: {
    ...chartOptions.plugins,
    filler: {
      propagate: false
    }
  }
};

export const barChartOptions = {
  ...chartOptions,
  plugins: {
    ...chartOptions.plugins,
    legend: {
      ...chartOptions.plugins.legend,
      display: false
    }
  }
};

export const createLineChartData = (labels, datasets) => {
  return {
    labels,
    datasets: datasets.map((dataset, index) => ({
      ...dataset,
      borderColor: getColorByIndex(index),
      backgroundColor: getColorByIndex(index, 0.1),
      fill: true,
      tension: 0.4
    }))
  };
};

export const createBarChartData = (labels, data, label) => {
  return {
    labels,
    datasets: [{
      label,
      data,
      backgroundColor: '#06B6D4',
      borderColor: '#06B6D4',
      borderWidth: 1,
      borderRadius: 4,
      borderSkipped: false
    }]
  };
};

export const getColorByIndex = (index, alpha = 1) => {
  const colors = [
    '#06B6D4',
    '#10B981',
    '#F59E0B',
    '#EF4444',
    '#8B5CF6',
    '#EC4899'
  ];
  
  const color = colors[index % colors.length];
  if (alpha < 1) {
    return color + Math.floor(alpha * 255).toString(16).padStart(2, '0');
  }
  return color;
};

export const formatNumber = (num) => {
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1) + 'M';
  } else if (num >= 1000) {
    return (num / 1000).toFixed(1) + 'K';
  }
  return num.toString();
};

export const formatPercentage = (num) => {
  return (num * 100).toFixed(1) + '%';
};
