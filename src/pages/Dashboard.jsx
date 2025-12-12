import React, { useMemo, useState, useEffect } from 'react';
import { useAnalytics } from '../context/AnalyticsContext';
import { useTheme } from '../context/ThemeContext';
import Chart from '../components/Chart';
import Calendar from '../components/Calendar';
import PostsCalendar from '../components/PostsCalendar';
import { formatNumber, formatPercentage } from '../utils/chartUtils';
import { getPlatformStatuses } from '../services/api';
import firebaseService from '../services/firebaseService';
import { 
  FiUsers, 
  FiHeart, 
  FiEye, 
  FiTrendingUp, 
  FiTrendingDown,
  FiRefreshCw,
  FiAlertTriangle
} from 'react-icons/fi';
import './Dashboard.css';

const Dashboard = () => {
  const { analyticsData, loading, dateRange, updateDateRange, refreshData } = useAnalytics();
  const { isDarkMode } = useTheme();
  const [platformStatuses, setPlatformStatuses] = useState({
    instagram: false,
    youtube: false,
    linkedin: false
  });
  const [isLoadingPlatformStatus, setIsLoadingPlatformStatus] = useState(false);

  // Fetch platform statuses
  useEffect(() => {
    const fetchPlatformStatuses = async () => {
      setIsLoadingPlatformStatus(true);
      try {
        // Try Firebase first, fallback to API
        try {
          const data = await firebaseService.getPlatformStatuses();
          setPlatformStatuses(data);
        } catch (firebaseError) {
          console.log('Firebase not available, using API fallback');
          const response = await getPlatformStatuses();
          setPlatformStatuses(response.platformStatuses || { instagram: false, youtube: false, linkedin: false });
        }
      } catch (error) {
        console.error('Error fetching platform statuses:', error);
        // Use default values on error
        setPlatformStatuses({ instagram: false, youtube: false, linkedin: false });
      } finally {
        setIsLoadingPlatformStatus(false);
      }
    };

    fetchPlatformStatuses();
    
    // Set up Firebase real-time listener
    const unsubscribePlatformStatuses = firebaseService.subscribeToPlatformStatuses((data) => {
      setPlatformStatuses(data);
    });

    // Cleanup listener on unmount
    return () => {
      unsubscribePlatformStatuses();
    };
  }, []);

  const aggregatedMetrics = useMemo(() => {
    if (!analyticsData) return null;

    // Filter platforms based on their enabled status
    const enabledPlatforms = Object.entries(analyticsData)
      .filter(([platform, data]) => data && platformStatuses[platform])
      .map(([, data]) => data);

    if (enabledPlatforms.length === 0) return null;

    const totalFollowers = enabledPlatforms.reduce((sum, platform) => sum + (platform.followers || 0), 0);
    const totalLikes = enabledPlatforms.reduce((sum, platform) => sum + (platform.likes || 0), 0);
    const totalViews = enabledPlatforms.reduce((sum, platform) => sum + (platform.views || 0), 0);
    const avgEngagement = enabledPlatforms.reduce((sum, platform) => sum + (platform.engagement || 0), 0) / enabledPlatforms.length;
    const avgGrowth = enabledPlatforms.reduce((sum, platform) => sum + (platform.growth || 0), 0) / enabledPlatforms.length;

    return {
      followers: totalFollowers,
      likes: totalLikes,
      views: totalViews,
      engagement: avgEngagement,
      growth: avgGrowth
    };
  }, [analyticsData]);

  const chartData = useMemo(() => {
    if (!analyticsData) return null;

    const platforms = Object.values(analyticsData).filter(Boolean);
    if (platforms.length === 0) return null;

    // Combine all platform data for overview chart
    const labels = platforms[0]?.chartData?.labels || [];
    const datasets = platforms.map((platform, index) => ({
      label: platform.name || `Platform ${index + 1}`,
      data: platform.chartData?.data || []
    }));

    return { labels, datasets };
  }, [analyticsData]);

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
      <div className="dashboard-loading">
        <div className="loading-spinner"></div>
        <p>Loading analytics data...</p>
      </div>
    );
  }

  return (
    <div className={`dashboard ${isDarkMode ? 'dark' : ''}`}>
      <div className="dashboard-header">
        <div className="dashboard-title">
          <h1>Analytics Overview</h1>
          <p>Track your social media performance across all platforms</p>
        </div>
        <div className="dashboard-controls">
          <Calendar 
            dateRange={dateRange}
            onDateRangeChange={updateDateRange}
            className="dashboard-calendar"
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

      {aggregatedMetrics && (
        <div className="metrics-grid">
          <MetricCard
            title="Total Followers"
            value={aggregatedMetrics.followers}
            change={aggregatedMetrics.growth}
            icon={FiUsers}
            color="#06B6D4"
          />
          <MetricCard
            title="Total Likes"
            value={aggregatedMetrics.likes}
            change={5.2}
            icon={FiHeart}
            color="#10B981"
          />
          <MetricCard
            title="Total Views"
            value={aggregatedMetrics.views}
            change={12.8}
            icon={FiEye}
            color="#F59E0B"
          />
          <MetricCard
            title="Avg Engagement"
            value={aggregatedMetrics.engagement}
            change={-2.1}
            icon={FiTrendingUp}
            color="#8B5CF6"
            isPercentage
          />
        </div>
      )}

      <div className="charts-section">
        <div className="chart-card">
          {chartData ? (
            <Chart
              type="line"
              data={chartData}
              title="Engagement Trends"
              height={400}
            />
          ) : (
            <div className="chart-loading">
              <div className="loading-spinner"></div>
              <p>Loading chart data...</p>
            </div>
          )}
        </div>
        
        <div className="chart-card">
          <Chart
            type="bar"
            data={{
              labels: ['Instagram', 'YouTube', 'LinkedIn'],
              data: [
                analyticsData?.instagram?.followers || 0,
                analyticsData?.youtube?.followers || 0,
                analyticsData?.linkedin?.followers || 0
              ],
              label: 'Followers by Platform'
            }}
            title="Followers by Platform"
            height={400}
          />
        </div>
      </div>

      {/* Posts Calendar */}
      <div className="posts-calendar-section">
        <PostsCalendar 
          analyticsData={analyticsData} 
          dateRange={dateRange} 
        />
      </div>

      {/* Platform Status Warning */}
      {!isLoadingPlatformStatus && Object.values(platformStatuses).every(status => !status) && (
        <div className="platform-status-warning">
          <FiAlertTriangle className="warning-icon" />
          <div className="warning-content">
            <h3>No Platforms Enabled</h3>
            <p>Enable platform integrations in Settings to view analytics data and cross-platform comparisons.</p>
          </div>
        </div>
      )}

      <div className="platform-summary">
        <h2>Platform Performance</h2>
        <div className="platform-cards">
          {Object.entries(analyticsData || {}).map(([platform, data]) => {
            if (!data) return null;
            
            return (
              <div key={platform} className={`platform-card ${isDarkMode ? 'dark' : ''}`}>
                <div className="platform-header">
                  <h3 className="platform-name">{platform.charAt(0).toUpperCase() + platform.slice(1)}</h3>
                  <span className="platform-status connected">Connected</span>
                </div>
                <div className="platform-metrics">
                  <div className="platform-metric">
                    <span className="metric-label">Followers</span>
                    <span className="metric-value">{formatNumber(data.followers)}</span>
                  </div>
                  <div className="platform-metric">
                    <span className="metric-label">Engagement</span>
                    <span className="metric-value">{formatPercentage(data.engagement / 100)}</span>
                  </div>
                  <div className="platform-metric">
                    <span className="metric-label">Growth</span>
                    <span className={`metric-value ${data.growth >= 0 ? 'positive' : 'negative'}`}>
                      {data.growth >= 0 ? '+' : ''}{data.growth}%
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
