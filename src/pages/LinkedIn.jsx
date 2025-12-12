import React, { useMemo } from 'react';
import { useAnalytics } from '../context/AnalyticsContext';
import { useTheme } from '../context/ThemeContext';
import Chart from '../components/Chart';
import Calendar from '../components/Calendar';
import { formatNumber, formatPercentage } from '../utils/chartUtils';
import { 
  FiUsers, 
  FiEye, 
  FiThumbsUp,
  FiMessageCircle,
  FiTrendingUp,
  FiTrendingDown,
  FiRefreshCw,
  FiLinkedin
} from 'react-icons/fi';
import './PlatformPage.css';

const LinkedIn = () => {
  const { analyticsData, loading, dateRange, updateDateRange, refreshData } = useAnalytics();
  const { isDarkMode } = useTheme();

  const linkedinData = analyticsData?.linkedin;

  const chartData = useMemo(() => {
    if (!linkedinData?.chartData) return null;
    
    return {
      labels: linkedinData.chartData.labels,
      datasets: [
        {
          label: 'Connections',
          data: linkedinData.chartData.data
        }
      ]
    };
  }, [linkedinData]);

  const engagementData = useMemo(() => {
    if (!linkedinData?.chartData) return null;
    
    // Mock engagement data for demonstration
    const likesData = linkedinData.chartData.data.map(value => 
      Math.floor(value * (0.2 + Math.random() * 0.3))
    );
    const commentsData = linkedinData.chartData.data.map(value => 
      Math.floor(value * (0.05 + Math.random() * 0.1))
    );
    
    return {
      labels: linkedinData.chartData.labels,
      datasets: [
        {
          label: 'Likes',
          data: likesData
        },
        {
          label: 'Comments',
          data: commentsData
        }
      ]
    };
  }, [linkedinData]);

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
        <p>Loading LinkedIn analytics...</p>
      </div>
    );
  }

  if (!linkedinData) {
    return (
      <div className="platform-empty">
        <FiLinkedin className="platform-icon" />
        <h2>LinkedIn Not Connected</h2>
        <p>Connect your LinkedIn profile to view analytics</p>
        <button className="connect-btn">Connect LinkedIn</button>
      </div>
    );
  }

  return (
    <div className={`platform-page ${isDarkMode ? 'dark' : ''}`}>
      <div className="platform-header">
        <div className="platform-title">
          <FiLinkedin className="platform-icon" />
          <div>
            <h1>LinkedIn Analytics</h1>
            <p>Track your LinkedIn profile and content performance</p>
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
          title="Connections"
          value={linkedinData.followers}
          change={linkedinData.growth}
          icon={FiUsers}
          color="#0077B5"
        />
        <MetricCard
          title="Profile Views"
          value={linkedinData.views}
          change={9.2}
          icon={FiEye}
          color="#0077B5"
        />
        <MetricCard
          title="Post Likes"
          value={linkedinData.likes}
          change={14.6}
          icon={FiThumbsUp}
          color="#0077B5"
        />
        <MetricCard
          title="Comments"
          value={Math.floor(linkedinData.likes * 0.15)}
          change={7.3}
          icon={FiMessageCircle}
          color="#0077B5"
        />
      </div>

      <div className="charts-section">
        <div className="chart-card">
          <Chart
            type="line"
            data={chartData}
            title="Connection Growth"
            height={400}
          />
        </div>
        
        <div className="chart-card">
          <Chart
            type="line"
            data={engagementData}
            title="Post Engagement"
            height={400}
          />
        </div>
      </div>

      <div className="insights-section">
        <h2>Key Insights</h2>
        <div className="insights-grid">
          <div className={`insight-card ${isDarkMode ? 'dark' : ''}`}>
            <h3>Top Performing Post</h3>
            <p>Industry insights post generated 2.3K engagements</p>
          </div>
          <div className={`insight-card ${isDarkMode ? 'dark' : ''}`}>
            <h3>Best Posting Time</h3>
            <p>Tuesday-Thursday 8-10 AM shows highest engagement</p>
          </div>
          <div className={`insight-card ${isDarkMode ? 'dark' : ''}`}>
            <h3>Content Type Performance</h3>
            <p>Video posts get 3x more engagement than text posts</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LinkedIn;
