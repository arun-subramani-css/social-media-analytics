import React, { useMemo, useState, useEffect } from 'react';
import { useAnalytics } from '../context/AnalyticsContext';
import { useTheme } from '../context/ThemeContext';
import Chart from '../components/Chart';
import Calendar from '../components/Calendar';
import { formatNumber, formatPercentage } from '../utils/chartUtils';
import firestoreService from '../services/firestoreService';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { 
  FiUsers, 
  FiEye, 
  FiThumbsUp,
  FiMessageCircle,
  FiTrendingUp,
  FiTrendingDown,
  FiRefreshCw,
  FiYoutube,
  FiSettings
} from 'react-icons/fi';
import './PlatformPage.css';

const YouTube = () => {
  const { analyticsData, loading, dateRange, updateDateRange, refreshData } = useAnalytics();
  const { isDarkMode } = useTheme();
  const navigate = useNavigate();
  const [isConnecting, setIsConnecting] = useState(false);
  const [hasApiKey, setHasApiKey] = useState(false);

  const youtubeData = analyticsData?.youtube;

  // Check if user has YouTube API key
  useEffect(() => {
    const checkApiKey = async () => {
      try {
        if (firestoreService.isAuthenticated()) {
          const apiKeys = await firestoreService.getApiKeys();
          setHasApiKey(!!apiKeys.youtube);
        }
      } catch (error) {
        console.error('Error checking API key:', error);
      }
    };
    checkApiKey();
  }, []);

  const handleConnectYouTube = async () => {
    if (hasApiKey) {
      // User has API key, try to fetch data
      setIsConnecting(true);
      try {
        await refreshData();
        toast.success('YouTube data loaded successfully!');
      } catch (error) {
        console.error('Error fetching YouTube data:', error);
        toast.error('Failed to load YouTube data. Please check your API key in Settings.');
      } finally {
        setIsConnecting(false);
      }
    } else {
      // User doesn't have API key, redirect to Settings
      navigate('/settings');
      toast('Please add your YouTube API key in Settings to connect your channel');
    }
  };

  const chartData = useMemo(() => {
    if (!youtubeData?.chartData) return null;
    
    return {
      labels: youtubeData.chartData.labels,
      datasets: [
        {
          label: 'Subscribers',
          data: youtubeData.chartData.data
        }
      ]
    };
  }, [youtubeData]);

  const viewsData = useMemo(() => {
    if (!youtubeData?.chartData) return null;
    
    // Mock views data for demonstration
    const viewsData = youtubeData.chartData.data.map(value => 
      Math.floor(value * (5 + Math.random() * 10))
    );
    
    return {
      labels: youtubeData.chartData.labels,
      datasets: [
        {
          label: 'Views',
          data: viewsData
        }
      ]
    };
  }, [youtubeData]);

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
        <p>Loading YouTube analytics...</p>
      </div>
    );
  }

  if (!youtubeData) {
    return (
      <div className="platform-empty">
        <FiYoutube className="platform-icon" />
        <h2>YouTube Not Connected</h2>
        <p>
          {hasApiKey 
            ? 'Click below to load your YouTube analytics data'
            : 'Add your YouTube API key in Settings to connect your channel'
          }
        </p>
        <div className="connect-actions">
          <button 
            className="connect-btn"
            onClick={handleConnectYouTube}
            disabled={isConnecting}
          >
            {isConnecting ? (
              <>
                <FiRefreshCw className="spinning" />
                Loading Data...
              </>
            ) : hasApiKey ? (
              'Load YouTube Data'
            ) : (
              <>
                <FiSettings />
                Go to Settings
              </>
            )}
          </button>
          {hasApiKey && (
            <p className="connect-hint">
              Your API key is configured. Click above to fetch your channel data.
            </p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className={`platform-page ${isDarkMode ? 'dark' : ''}`}>
      <div className="platform-header">
        <div className="platform-title">
          <FiYoutube className="platform-icon" />
          <div>
            <h1>YouTube Analytics</h1>
            <p>Track your YouTube channel performance and video metrics</p>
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
          title="Subscribers"
          value={youtubeData.followers}
          change={youtubeData.growth}
          icon={FiUsers}
          color="#FF0000"
        />
        <MetricCard
          title="Total Views"
          value={youtubeData.views}
          change={22.5}
          icon={FiEye}
          color="#FF0000"
        />
        <MetricCard
          title="Likes"
          value={youtubeData.likes}
          change={18.3}
          icon={FiThumbsUp}
          color="#FF0000"
        />
        <MetricCard
          title="Comments"
          value={Math.floor(youtubeData.likes * 0.05)}
          change={12.7}
          icon={FiMessageCircle}
          color="#FF0000"
        />
      </div>

      <div className="charts-section">
        <div className="chart-card">
          <Chart
            type="line"
            data={chartData}
            title="Subscriber Growth"
            height={400}
          />
        </div>
        
        <div className="chart-card">
          <Chart
            type="line"
            data={viewsData}
            title="Views Over Time"
            height={400}
          />
        </div>
      </div>

      <div className="insights-section">
        <h2>Key Insights</h2>
        <div className="insights-grid">
          <div className={`insight-card ${isDarkMode ? 'dark' : ''}`}>
            <h3>Top Performing Video</h3>
            <p>{youtubeData?.topTitle ? `"${youtubeData.topTitle}" - ${formatNumber(youtubeData.topViews)} views in selected range` : 'No videos found in selected date range'}</p>
          </div>
          <div className={`insight-card ${isDarkMode ? 'dark' : ''}`}>
            <h3>Average Watch Time</h3>
            <p>Not available via API key-only access</p>
          </div>
          <div className={`insight-card ${isDarkMode ? 'dark' : ''}`}>
            <h3>Audience Retention</h3>
            <p>Not available via API key-only access</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default YouTube;
