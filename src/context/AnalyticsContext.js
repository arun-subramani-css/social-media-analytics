import React, { createContext, useContext, useState, useEffect } from 'react';
import { getAnalyticsData, getPlatformData, getMockAnalyticsData, fetchYoutubeChannelStats, fetchYoutubeRecentVideoStats } from '../services/api';
import firestoreService from '../services/firestoreService';
import toast from 'react-hot-toast';

const AnalyticsContext = createContext();

export const useAnalytics = () => {
  const context = useContext(AnalyticsContext);
  if (!context) {
    throw new Error('useAnalytics must be used within an AnalyticsProvider');
  }
  return context;
};

export const AnalyticsProvider = ({ children }) => {
  const [analyticsData, setAnalyticsData] = useState({
    instagram: null,
    youtube: null,
    linkedin: null
  });
  const [youtubeInsights, setYoutubeInsights] = useState(null);
  const [loading, setLoading] = useState(false);
  const [dateRange, setDateRange] = useState({
    start: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // 30 days ago
    end: new Date()
  });

  const fetchAnalyticsData = async (platform = null) => {
    setLoading(true);
    try {
      if (platform) {
        if (platform === 'youtube') {
          // Try real YouTube stats if API key is saved
          try {
            const apiKeys = firestoreService.isAuthenticated() ? await firestoreService.getApiKeys() : {};
            const ytKey = apiKeys?.youtube;
            console.log('YouTube API key from Firestore:', ytKey ? 'Found' : 'Not found');
            if (ytKey) {
              console.log('Fetching real YouTube data...');
              const yt = await fetchYoutubeChannelStats(ytKey, 'UCsudmEHUmtLkIcQRB-qL1dg');
              const recent = await fetchYoutubeRecentVideoStats(ytKey, 'UCsudmEHUmtLkIcQRB-qL1dg', dateRange.start, dateRange.end);
              console.log('YouTube channel stats:', yt);
              console.log('YouTube recent video stats:', recent);
              // Build chart series from dailyViews map (fill missing dates with 0)
              const days = 30;
              const labels = [];
              const dataPoints = [];
              for (let i = days - 1; i >= 0; i--) {
                const d = new Date();
                d.setDate(d.getDate() - i);
                const label = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
                labels.push(label);
                dataPoints.push(recent.dailyViews[label] || 0);
              }
              const top = [...(recent.items || [])].sort((a,b) => b.views - a.views)[0];
              const data = {
                followers: yt.subscriberCount,
                likes: recent.totalLikes,
                views: yt.viewCount,
                engagement: 0,
                growth: 0,
                chartData: { labels, data: dataPoints },
                topTitle: top ? top.title : null,
                topViews: top ? top.views : 0
              };
              console.log('Setting real YouTube data:', data);
              setAnalyticsData(prev => ({ ...prev, youtube: data }));
              setLoading(false);
              return;
            } else {
              console.log('No YouTube API key found, falling back to mock data');
            }
          } catch (e) {
            console.error('Error fetching real YouTube data:', e);
            // fall through to backend fetch/mocks
          }
        }
        const data = await getPlatformData(platform, dateRange);
        setAnalyticsData(prev => ({ ...prev, [platform]: data }));
      } else {
        // Check if we have YouTube API key first - if so, prioritize real data
        let data;
        try {
          const apiKeys = firestoreService.isAuthenticated() ? await firestoreService.getApiKeys() : {};
          const ytKey = apiKeys?.youtube;
          console.log('All platforms - YouTube API key from Firestore:', ytKey ? 'Found' : 'Not found');
          
          if (ytKey) {
            console.log('All platforms - YouTube API key found, fetching real data first...');
            // Fetch real YouTube data first
            const yt = await fetchYoutubeChannelStats(ytKey, 'UCsudmEHUmtLkIcQRB-qL1dg');
            const recent = await fetchYoutubeRecentVideoStats(ytKey, 'UCsudmEHUmtLkIcQRB-qL1dg', dateRange.start, dateRange.end);
            console.log('All platforms - YouTube channel stats:', yt);
            console.log('All platforms - YouTube recent video stats:', recent);
            
            // Build chart data
            const days = 30;
            const labels = [];
            const dataPoints = [];
            for (let i = days - 1; i >= 0; i--) {
              const d = new Date();
              d.setDate(d.getDate() - i);
              const label = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
              labels.push(label);
              dataPoints.push(recent.dailyViews[label] || 0);
            }
            const topAll = [...(recent.items || [])].sort((a,b) => b.views - a.views)[0];
            
            // Get mock data for other platforms, but replace YouTube with real data
            const mockData = getMockAnalyticsData();
            data = {
              ...mockData,
              youtube: {
                followers: yt.subscriberCount,
                likes: recent.totalLikes,
                views: yt.viewCount,
                engagement: 0,
                growth: 0,
                chartData: { labels, data: dataPoints },
                topTitle: topAll ? topAll.title : null,
                topViews: topAll ? topAll.views : 0
              }
            };
            console.log('All platforms - Setting real YouTube data:', data.youtube);
          } else {
            console.log('All platforms - No YouTube API key found, YouTube will show as not connected');
            data = await getAnalyticsData(dateRange);
            // Ensure YouTube is null if no API key
            data.youtube = null;
          }
        } catch (e) {
          console.error('All platforms - Error fetching real YouTube data:', e);
          // Fallback to mock data for other platforms, but keep YouTube as null
          data = await getAnalyticsData(dateRange);
          data.youtube = null; // Ensure YouTube is null on error
        }
        setAnalyticsData(data);
      }
    } catch (error) {
      console.error('Error fetching analytics data:', error);
      // Use mock data as baseline, but still try to overlay real YouTube stats if possible
      let mockData = getMockAnalyticsData();
      try {
        const apiKeys = firestoreService.isAuthenticated() ? await firestoreService.getApiKeys() : {};
        const ytKey = apiKeys?.youtube;
        console.log('Error fallback - YouTube API key from Firestore:', ytKey ? 'Found' : 'Not found');
        if (ytKey) {
          console.log('Error fallback - Fetching real YouTube data...');
          const yt = await fetchYoutubeChannelStats(ytKey, 'UCsudmEHUmtLkIcQRB-qL1dg');
          const recent = await fetchYoutubeRecentVideoStats(ytKey, 'UCsudmEHUmtLkIcQRB-qL1dg', dateRange.start, dateRange.end);
          console.log('Error fallback - YouTube channel stats:', yt);
          console.log('Error fallback - YouTube recent video stats:', recent);
          const days = 30;
          const labels = [];
          const dataPoints = [];
          for (let i = days - 1; i >= 0; i--) {
            const d = new Date();
            d.setDate(d.getDate() - i);
            const label = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
            labels.push(label);
            dataPoints.push(recent.dailyViews[label] || 0);
          }
          const topErr = [...(recent.items || [])].sort((a,b) => b.views - a.views)[0];
          mockData = {
            ...mockData,
            youtube: {
              followers: yt.subscriberCount,
              likes: recent.totalLikes,
              views: yt.viewCount,
              engagement: 0,
              growth: 0,
              chartData: { labels, data: dataPoints },
              topTitle: topErr ? topErr.title : null,
              topViews: topErr ? topErr.views : 0
            }
          };
          console.log('Error fallback - Setting real YouTube data:', mockData.youtube);
        } else {
          console.log('Error fallback - No YouTube API key found, YouTube will show as not connected');
          mockData.youtube = null; // Ensure YouTube is null if no API key
        }
      } catch (overlayErr) {
        console.error('Error fallback - Error fetching real YouTube data:', overlayErr);
        // Ignore overlay errors; keep mock for other platforms, but set YouTube to null
        mockData.youtube = null;
      }
      setAnalyticsData(mockData);
      toast.error('Using mock data - API backend unavailable');
    } finally {
      setLoading(false);
    }
  };

  const updateDateRange = (newDateRange) => {
    setDateRange(newDateRange);
  };

  const refreshData = () => {
    fetchAnalyticsData();
  };

  useEffect(() => {
    // Check if user is authenticated and has YouTube API key before initializing
    const user = firestoreService.getCurrentUser?.();
    if (user) {
      console.log('App initialization - User authenticated, checking for API keys...');
      // Set loading state to prevent showing mock data
      setLoading(true);
      // Don't set mock data immediately - let fetchAnalyticsData handle it
      fetchAnalyticsData();
    } else {
      console.log('App initialization - User not authenticated, using mock data for Instagram/LinkedIn only');
      const mockData = getMockAnalyticsData();
      setAnalyticsData(mockData);
      fetchAnalyticsData();
    }
  }, [dateRange]);

  // After auth (firestoreService keeps current user), attempt a silent refresh so persisted keys are used
  useEffect(() => {
    const user = firestoreService.getCurrentUser?.();
    console.log('AnalyticsContext useEffect - Current user:', user ? 'Found' : 'Not found');
    if (user) {
      console.log('AnalyticsContext useEffect - User authenticated, fetching YouTube data with persisted keys');
      // fetch with persisted keys without popping toasts
      fetchAnalyticsData('youtube');
    } else {
      console.log('AnalyticsContext useEffect - User not authenticated');
    }
  }, []);

  const value = {
    analyticsData,
    loading,
    dateRange,
    fetchAnalyticsData,
    updateDateRange,
    refreshData
  };

  return (
    <AnalyticsContext.Provider value={value}>
      {children}
    </AnalyticsContext.Provider>
  );
};
