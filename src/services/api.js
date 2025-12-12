import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5002/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('authToken');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// User management
export const createUser = async (userData) => {
  try {
    const response = await api.post('/users', userData);
    return response.data;
  } catch (error) {
    console.error('Error creating user:', error);
    throw error;
  }
};

export const getUserData = async (uid) => {
  try {
    const response = await api.get(`/users/${uid}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching user data:', error);
    throw error;
  }
};

export const updateUserData = async (uid, userData) => {
  try {
    const response = await api.put(`/users/${uid}`, userData);
    return response.data;
  } catch (error) {
    console.error('Error updating user data:', error);
    throw error;
  }
};

// Analytics data
export const getAnalyticsData = async (dateRange) => {
  try {
    const response = await api.get('/analytics', {
      params: {
        startDate: dateRange.start.toISOString(),
        endDate: dateRange.end.toISOString()
      }
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching analytics data:', error);
    throw error;
  }
};

export const getPlatformData = async (platform, dateRange) => {
  try {
    const response = await api.get(`/analytics/${platform}`, {
      params: {
        startDate: dateRange.start.toISOString(),
        endDate: dateRange.end.toISOString()
      }
    });
    return response.data;
  } catch (error) {
    console.error(`Error fetching ${platform} data:`, error);
    throw error;
  }
};

// Platform connections
export const connectPlatform = async (platform, credentials) => {
  try {
    const response = await api.post(`/platforms/${platform}/connect`, credentials);
    return response.data;
  } catch (error) {
    console.error(`Error connecting ${platform}:`, error);
    throw error;
  }
};

export const disconnectPlatform = async (platform) => {
  try {
    const response = await api.delete(`/platforms/${platform}/disconnect`);
    return response.data;
  } catch (error) {
    console.error(`Error disconnecting ${platform}:`, error);
    throw error;
  }
};

// API Key management
export const getApiKeys = async () => {
  try {
    const response = await api.get('/settings/api-keys');
    return response.data;
  } catch (error) {
    console.error('Error fetching API keys:', error);
    throw error;
  }
};

export const updateApiKeys = async (apiKeys) => {
  try {
    const response = await api.put('/settings/api-keys', { apiKeys });
    return response.data;
  } catch (error) {
    console.error('Error updating API keys:', error);
    throw error;
  }
};

export const testApiKey = async (platform, apiKey) => {
  try {
    // For YouTube, test in-browser so HTTP referrer key restrictions work
    if (platform === 'youtube') {
      const url = `https://www.googleapis.com/youtube/v3/search?part=snippet&maxResults=1&q=GoogleDevelopers&type=channel&key=${apiKey}`;
      const resp = await fetch(url);
      if (resp.ok) {
        return { success: true, message: 'YouTube API key is valid' };
      }
      const body = await resp.json().catch(() => ({}));
      const msg = body?.error?.message || 'YouTube API key is invalid';
      return { success: false, message: msg };
    }

    // Other platforms use backend
    const response = await api.post('/settings/api-keys/test', { platform, apiKey });
    return response.data;
  } catch (error) {
    console.error(`Error testing ${platform} API key:`, error);
    return { success: false, message: 'Failed to test API key' };
  }
};

export const resetAllApiKeys = async () => {
  try {
    const response = await api.delete('/settings/api-keys');
    return response.data;
  } catch (error) {
    console.error('Error resetting API keys:', error);
    throw error;
  }
};

// Platform status management
export const getPlatformStatuses = async () => {
  try {
    const response = await api.get('/settings/platforms');
    return response.data;
  } catch (error) {
    console.error('Error fetching platform statuses:', error);
    throw error;
  }
};

export const updatePlatformStatuses = async (statuses) => {
  try {
    const response = await api.put('/settings/platforms', { platformStatuses: statuses });
    return response.data;
  } catch (error) {
    console.error('Error updating platform statuses:', error);
    throw error;
  }
};

// YouTube API cache to reduce quota usage
const youtubeCache = {
  channelStats: null,
  videoStats: null,
  lastFetch: null,
  cacheDuration: 30 * 60 * 1000, // 30 minutes
};

// YouTube helpers (client-side)
export const fetchYoutubeChannelStats = async (apiKey, channelId) => {
  // Check cache first
  const now = Date.now();
  if (youtubeCache.channelStats && youtubeCache.lastFetch && 
      (now - youtubeCache.lastFetch) < youtubeCache.cacheDuration) {
    console.log('Using cached YouTube channel stats');
    return youtubeCache.channelStats;
  }

  const url = `https://www.googleapis.com/youtube/v3/channels?part=snippet,statistics&id=${channelId}&key=${apiKey}`;
  const resp = await fetch(url);
  if (!resp.ok) {
    const body = await resp.json().catch(() => ({}));
    const msg = body?.error?.message || 'Failed to fetch YouTube data';
    
    // Handle quota exceeded error
    if (body?.error?.code === 403 && body?.error?.message?.includes('quota')) {
      console.warn('YouTube API quota exceeded, using cached data if available');
      if (youtubeCache.channelStats) {
        return youtubeCache.channelStats;
      }
      throw new Error('YouTube API quota exceeded. Please try again later.');
    }
    
    throw new Error(msg);
  }
  
  const data = await resp.json();
  const item = data.items?.[0];
  if (!item) throw new Error('Channel not found');
  
  const stats = item.statistics || {};
  const snippet = item.snippet || {};
  
  const result = {
    channelTitle: snippet.title,
    subscriberCount: Number(stats.subscriberCount || 0),
    viewCount: Number(stats.viewCount || 0),
    videoCount: Number(stats.videoCount || 0)
  };

  // Cache the result
  youtubeCache.channelStats = result;
  youtubeCache.lastFetch = now;
  
  return result;
};

// Fetch recent videos for a channel and aggregate real stats
export const fetchYoutubeRecentVideoStats = async (apiKey, channelId, startDate, endDate, maxVideos = 50) => {
  const publishedAfter = new Date(startDate).toISOString();
  const searchUrl = `https://www.googleapis.com/youtube/v3/search?key=${apiKey}&channelId=${channelId}&part=snippet&order=date&type=video&maxResults=${Math.min(50, maxVideos)}&publishedAfter=${publishedAfter}`;
  const searchResp = await fetch(searchUrl);
  if (!searchResp.ok) {
    const body = await searchResp.json().catch(() => ({}));
    const msg = body?.error?.message || 'Failed to fetch recent videos';
    throw new Error(msg);
  }
  const searchData = await searchResp.json();
  const videoIds = (searchData.items || []).map(i => i.id?.videoId).filter(Boolean);
  if (videoIds.length === 0) {
    return { totalLikes: 0, totalComments: 0, dailyViews: {} };
  }
  // Fetch stats for these videos in batches of 50
  const chunk = (arr, size) => arr.reduce((a,_,i) => (i%size?a[a.length-1].push(arr[i]):a.push([arr[i]]), a), []);
  const batches = chunk(videoIds, 50);
  let totalLikes = 0;
  let totalComments = 0;
  const dailyViews = {};
  const items = [];

  for (const ids of batches) {
    const videosUrl = `https://www.googleapis.com/youtube/v3/videos?part=statistics,snippet&id=${ids.join(',')}&key=${apiKey}`;
    const videosResp = await fetch(videosUrl);
    if (!videosResp.ok) continue;
    const videosData = await videosResp.json();
    (videosData.items || []).forEach(v => {
      const stats = v.statistics || {};
      const snippet = v.snippet || {};
      const publishedDate = snippet.publishedAt ? new Date(snippet.publishedAt) : null;
      // Filter within [startDate, endDate]
      if (publishedDate && publishedDate >= new Date(startDate) && publishedDate <= new Date(endDate)) {
        totalLikes += Number(stats.likeCount || 0);
        totalComments += Number(stats.commentCount || 0);
        const key = publishedDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        dailyViews[key] = (dailyViews[key] || 0) + Number(stats.viewCount || 0);
        items.push({
          id: v.id,
          title: snippet.title,
          views: Number(stats.viewCount || 0),
          likes: Number(stats.likeCount || 0),
          comments: Number(stats.commentCount || 0),
          publishedAt: snippet.publishedAt
        });
      }
    });
  }
  return { totalLikes, totalComments, dailyViews, items };
};

// Mock data for development (excluding YouTube - uses real API data)
export const getMockAnalyticsData = () => {
  const platforms = ['instagram', 'linkedin']; // Removed 'youtube' - uses real API data
  const data = {};
  
  platforms.forEach(platform => {
    data[platform] = {
      followers: Math.floor(Math.random() * 10000) + 1000,
      likes: Math.floor(Math.random() * 50000) + 5000,
      views: Math.floor(Math.random() * 100000) + 10000,
      engagement: (Math.random() * 5 + 1).toFixed(2),
      growth: (Math.random() * 20 - 10).toFixed(1),
      chartData: generateMockChartData()
    };
  });
  
  // YouTube will be handled separately with real API data
  data.youtube = null;
  
  return data;
};

const generateMockChartData = () => {
  const days = 30;
  const data = [];
  const labels = [];
  
  for (let i = days - 1; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    labels.push(date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }));
    data.push(Math.floor(Math.random() * 1000) + 100);
  }
  
  return { labels, data };
};
