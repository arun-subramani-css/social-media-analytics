// Example backend API for Social Media Analytics Dashboard
// This is a simple Express.js server that provides mock data
// Replace this with your actual backend implementation

const express = require('express');
const cors = require('cors');
const app = express();
const PORT = process.env.PORT || 5002;

// Middleware
app.use(cors());
app.use(express.json());

// Mock data
const mockAnalyticsData = {
  instagram: {
    followers: 15420,
    likes: 89250,
    views: 125000,
    engagement: 4.2,
    growth: 12.5,
    chartData: {
      labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
      data: [12000, 13200, 14100, 13800, 14900, 15420]
    }
  },
  youtube: {
    followers: 8750,
    likes: 45600,
    views: 234000,
    engagement: 3.8,
    growth: 8.3,
    chartData: {
      labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
      data: [8000, 8200, 8500, 8300, 8600, 8750]
    }
  },
  linkedin: {
    followers: 3200,
    likes: 12800,
    views: 45000,
    engagement: 2.9,
    growth: 15.7,
    chartData: {
      labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
      data: [2800, 2900, 3000, 2950, 3100, 3200]
    }
  }
};

// Routes
app.get('/api/analytics', (req, res) => {
  const { startDate, endDate } = req.query;
  console.log(`Fetching analytics from ${startDate} to ${endDate}`);
  
  // Simulate API delay
  setTimeout(() => {
    res.json(mockAnalyticsData);
  }, 500);
});

app.get('/api/analytics/:platform', (req, res) => {
  const { platform } = req.params;
  const { startDate, endDate } = req.query;
  
  console.log(`Fetching ${platform} analytics from ${startDate} to ${endDate}`);
  
  if (!mockAnalyticsData[platform]) {
    return res.status(404).json({ error: 'Platform not found' });
  }
  
  // Simulate API delay
  setTimeout(() => {
    res.json(mockAnalyticsData[platform]);
  }, 300);
});

app.post('/api/users', (req, res) => {
  const userData = req.body;
  console.log('Creating user:', userData.email);
  
  // Simulate user creation
  setTimeout(() => {
    res.json({
      success: true,
      user: {
        ...userData,
        id: Date.now().toString(),
        createdAt: new Date().toISOString()
      }
    });
  }, 200);
});

app.get('/api/users/:uid', (req, res) => {
  const { uid } = req.params;
  console.log(`Fetching user data for ${uid}`);
  
  // Simulate user data fetch
  setTimeout(() => {
    res.json({
      uid,
      email: 'user@example.com',
      displayName: 'John Doe',
      platforms: ['instagram', 'youtube'],
      createdAt: new Date().toISOString()
    });
  }, 200);
});

app.put('/api/users/:uid', (req, res) => {
  const { uid } = req.params;
  const userData = req.body;
  console.log(`Updating user data for ${uid}`);
  
  // Simulate user update
  setTimeout(() => {
    res.json({
      success: true,
      user: {
        ...userData,
        uid,
        updatedAt: new Date().toISOString()
      }
    });
  }, 200);
});

app.post('/api/platforms/:platform/connect', (req, res) => {
  const { platform } = req.params;
  const credentials = req.body;
  console.log(`Connecting ${platform} with credentials:`, credentials);
  
  // Simulate platform connection
  setTimeout(() => {
    res.json({
      success: true,
      platform,
      connectedAt: new Date().toISOString()
    });
  }, 1000);
});

app.delete('/api/platforms/:platform/disconnect', (req, res) => {
  const { platform } = req.params;
  console.log(`Disconnecting ${platform}`);
  
  // Simulate platform disconnection
  setTimeout(() => {
    res.json({
      success: true,
      platform,
      disconnectedAt: new Date().toISOString()
    });
  }, 500);
});

// Settings routes
app.get('/api/settings/api-keys', (req, res) => {
  console.log('Fetching API keys');
  
  // Simulate API keys fetch
  setTimeout(() => {
    res.json({
      apiKeys: {
        instagram: '',
        youtube: '',
        linkedin: ''
      }
    });
  }, 200);
});

app.put('/api/settings/api-keys', (req, res) => {
  const { apiKeys } = req.body;
  console.log('Updating API keys:', Object.keys(apiKeys));
  
  // Simulate API keys update
  setTimeout(() => {
    res.json({
      success: true,
      message: 'API keys updated successfully'
    });
  }, 300);
});

app.post('/api/settings/api-keys/test', (req, res) => {
  const { platform, apiKey } = req.body;
  console.log(`Testing ${platform} API key`);
  
  // Lightweight live validation per platform
  const test = async () => {
    try {
      if (platform === 'youtube') {
        const resp = await fetch(`https://www.googleapis.com/youtube/v3/search?part=snippet&maxResults=1&q=GoogleDevelopers&type=channel&key=${apiKey}`);
        return res.json({ success: resp.ok, message: resp.ok ? 'API key is valid' : 'YouTube API key is invalid' });
      }
      // Fallback simple length check for other platforms in mock server
      const isValid = apiKey && apiKey.length > 10;
      return res.json({ success: isValid, message: isValid ? 'API key is valid' : 'Invalid API key format' });
    } catch (e) {
      return res.json({ success: false, message: 'Failed to test API key' });
    }
  };
  test();
});

app.delete('/api/settings/api-keys', (req, res) => {
  console.log('Resetting all API keys');
  
  // Simulate API keys reset
  setTimeout(() => {
    res.json({
      success: true,
      message: 'All API keys cleared'
    });
  }, 200);
});

app.get('/api/settings/platforms', (req, res) => {
  console.log('Fetching platform statuses');
  
  // Simulate platform statuses fetch
  setTimeout(() => {
    res.json({
      platformStatuses: {
        instagram: false,
        youtube: false,
        linkedin: false
      },
      lastSynced: {
        instagram: null,
        youtube: null,
        linkedin: null
      }
    });
  }, 200);
});

app.put('/api/settings/platforms', (req, res) => {
  const { platformStatuses } = req.body;
  console.log('Updating platform statuses:', platformStatuses);
  
  // Simulate platform statuses update
  setTimeout(() => {
    res.json({
      success: true,
      message: 'Platform statuses updated successfully',
      platformStatuses: platformStatuses
    });
  }, 300);
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Backend API server running on port ${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/api/health`);
  console.log(`📈 Analytics endpoint: http://localhost:${PORT}/api/analytics`);
  console.log('\nTo use this backend:');
  console.log('1. Install dependencies: npm install express cors');
  console.log('2. Run: node backend-example.js');
  console.log('3. Update REACT_APP_API_URL in your .env file');
});

module.exports = app;
