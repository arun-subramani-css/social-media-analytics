import React, { useMemo } from 'react';
import { useAnalytics } from '../context/AnalyticsContext';
import { useTheme } from '../context/ThemeContext';
import Chart from '../components/Chart';
import Calendar from '../components/Calendar';
import { formatNumber, formatPercentage } from '../utils/chartUtils';
import { 
  FiUsers, 
  FiHeart, 
  FiEye, 
  FiMessageCircle,
  FiTrendingUp,
  FiTrendingDown,
  FiRefreshCw,
  FiInstagram
} from 'react-icons/fi';
import './PlatformPage.css';

const Instagram = () => {
  const { analyticsData, loading, dateRange, updateDateRange, refreshData } = useAnalytics();
  const { isDarkMode } = useTheme();

  const instagramData = analyticsData?.instagram;

  const chartData = useMemo(() => {
    if (!instagramData?.chartData) return null;
    
    return {
      labels: instagramData.chartData.labels,
      datasets: [
        {
          label: 'Followers',
          data: instagramData.chartData.data
        }
      ]
    };
  }, [instagramData]);

  const engagementData = useMemo(() => {
    if (!instagramData?.chartData) return null;
    
    // Mock engagement data for demonstration
    const engagementData = instagramData.chartData.data.map(value => 
      Math.floor(value * (0.1 + Math.random() * 0.2))
    );
    
    return {
      labels: instagramData.chartData.labels,
      datasets: [
        {
          label: 'Likes',
          data: engagementData
        },
        {
          label: 'Comments',
          data: engagementData.map(value => Math.floor(value * 0.1))
        }
      ]
    };
  }, [instagramData]);

  const MetricCard = ({ title, value, change, icon: Icon, color, isPercentage = false }) => (
    <div className={`metric-card ${isDarkMode ? 'dark' : ''}`}>
      <div className="metric-header">
        <div className="metric-icon" style={{ backgroundColor: color + '20', color }}>
          <Icon />
        </div>
        <div className="metric-change">
          {change >= 0 ? (
            <FiTrendingUp className="trend-up" />
          ) : (
            <FiTrendingDown className="trend-down" />
          )}
          <span className={`change-value ${change >= 0 ? 'positive' : 'negative'}`}>
            {Math.abs(change).toFixed(1)}%
          </span>
        </div>
      </div>
      <div className="metric-content">
        <h3 className="metric-title">{title}</h3>
        <p className="metric-value">
          {isPercentage ? formatPercentage(value / 100) : formatNumber(value)}
        </p>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="platform-loading">
        <div className="loading-spinner"></div>
        <p>Loading Instagram analytics...</p>
      </div>
    );
  }

  if (!instagramData) {
    return (
      <div className="platform-empty">
        <FiInstagram className="platform-icon" />
        <h2>Instagram Not Connected</h2>
        <p>Connect your Instagram account to view analytics</p>
        <button className="connect-btn">Connect Instagram</button>
      </div>
    );
  }

  return (
    <div className={`platform-page ${isDarkMode ? 'dark' : ''}`}>
      <div className="platform-header">
        <div className="platform-title">
          <FiInstagram className="platform-icon" />
          <div>
            <h1>Instagram Analytics</h1>
            <p>Track your Instagram performance and engagement</p>
          </div>
        </div>
        <div className="platform-controls">
          <Calendar 
            dateRange={dateRange}
            onDateRangeChange={updateDateRange}
            className="platform-calendar"
          />
          <button 
            className="refresh-btn"
            onClick={refreshData}
            disabled={loading}
          >
            <FiRefreshCw className={loading ? 'spinning' : ''} />
            Refresh
          </button>
        </div>
      </div>

      <div className="metrics-grid">
        <MetricCard
          title="Followers"
          value={instagramData.followers}
          change={instagramData.growth}
          icon={FiUsers}
          color="#E4405F"
        />
        <MetricCard
          title="Likes"
          value={instagramData.likes}
          change={8.5}
          icon={FiHeart}
          color="#E4405F"
        />
        <MetricCard
          title="Views"
          value={instagramData.views}
          change={15.2}
          icon={FiEye}
          color="#E4405F"
        />
        <MetricCard
          title="Comments"
          value={Math.floor(instagramData.likes * 0.1)}
          change={-3.1}
          icon={FiMessageCircle}
          color="#E4405F"
        />
      </div>

      <div className="charts-section">
        <div className="chart-card">
          <Chart
            type="line"
            data={chartData}
            title="Follower Growth"
            height={400}
          />
        </div>
        
        <div className="chart-card">
          <Chart
            type="line"
            data={engagementData}
            title="Engagement Trends"
            height={400}
          />
        </div>
      </div>

      <div className="insights-section">
        <h2>Key Insights</h2>
        <div className="insights-grid">
          <div className={`insight-card ${isDarkMode ? 'dark' : ''}`}>
            <h3>Best Performing Content</h3>
            <p>Posts with carousel images generate 23% more engagement</p>
          </div>
          <div className={`insight-card ${isDarkMode ? 'dark' : ''}`}>
            <h3>Optimal Posting Time</h3>
            <p>6-9 PM on weekdays shows highest engagement rates</p>
          </div>
          <div className={`insight-card ${isDarkMode ? 'dark' : ''}`}>
            <h3>Hashtag Performance</h3>
            <p>#socialmedia and #marketing drive most reach</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Instagram;
