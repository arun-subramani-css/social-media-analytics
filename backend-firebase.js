// Firebase-based backend API for Social Media Analytics Dashboard
// Uses Firebase Admin SDK for server-side operations

const express = require('express');
const cors = require('cors');
const admin = require('firebase-admin');

const app = express();
const PORT = process.env.PORT || 5001;

// Initialize Firebase Admin SDK
// In production, use a service account key file
// For development, we'll use the default credentials
try {
  admin.initializeApp({
    credential: admin.credential.applicationDefault(),
    databaseURL: "https://social-media-analytics-737fd-default-rtdb.firebaseio.com/"
  });
} catch (error) {
  console.log('Firebase Admin already initialized or using default credentials');
}

const db = admin.database();

// Middleware
app.use(cors());
app.use(express.json());

// Authentication middleware
const authenticateToken = async (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  try {
    const decodedToken = await admin.auth().verifyIdToken(token);
    req.user = decodedToken;
    next();
  } catch (error) {
    console.error('Token verification failed:', error);
    return res.status(403).json({ error: 'Invalid token' });
  }
};

// Mock analytics data (same as before)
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

// User management routes
app.post('/api/users', authenticateToken, async (req, res) => {
  try {
    const { uid } = req.user;
    const userData = req.body;
    
    const userRef = db.ref(`users/${uid}`);
    await userRef.set({
      ...userData,
      uid,
      createdAt: admin.database.ServerValue.TIMESTAMP,
      updatedAt: admin.database.ServerValue.TIMESTAMP
    });

    res.json({
      success: true,
      user: {
        ...userData,
        uid,
        createdAt: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('Error creating user:', error);
    res.status(500).json({ error: 'Failed to create user' });
  }
});

app.get('/api/users/:uid', authenticateToken, async (req, res) => {
  try {
    const { uid } = req.params;
    
    // Verify user can only access their own data
    if (req.user.uid !== uid) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const userRef = db.ref(`users/${uid}`);
    const snapshot = await userRef.once('value');
    const userData = snapshot.val();

    if (!userData) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json(userData);
  } catch (error) {
    console.error('Error fetching user data:', error);
    res.status(500).json({ error: 'Failed to fetch user data' });
  }
});

app.put('/api/users/:uid', authenticateToken, async (req, res) => {
  try {
    const { uid } = req.params;
    const userData = req.body;
    
    // Verify user can only update their own data
    if (req.user.uid !== uid) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const userRef = db.ref(`users/${uid}`);
    await userRef.update({
      ...userData,
      updatedAt: admin.database.ServerValue.TIMESTAMP
    });

    res.json({
      success: true,
      user: {
        ...userData,
        uid,
        updatedAt: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error('Error updating user data:', error);
    res.status(500).json({ error: 'Failed to update user data' });
  }
});

// Settings routes
app.get('/api/settings/api-keys', authenticateToken, async (req, res) => {
  try {
    const { uid } = req.user;
    const settingsRef = db.ref(`users/${uid}/settings/apiKeys`);
    const snapshot = await settingsRef.once('value');
    const apiKeys = snapshot.val() || {};

    res.json({ apiKeys });
  } catch (error) {
    console.error('Error fetching API keys:', error);
    res.status(500).json({ error: 'Failed to fetch API keys' });
  }
});

app.put('/api/settings/api-keys', authenticateToken, async (req, res) => {
  try {
    const { uid } = req.user;
    const { apiKeys } = req.body;

    const settingsRef = db.ref(`users/${uid}/settings/apiKeys`);
    await settingsRef.set(apiKeys);

    res.json({ success: true, message: 'API keys updated successfully' });
  } catch (error) {
    console.error('Error updating API keys:', error);
    res.status(500).json({ error: 'Failed to update API keys' });
  }
});

app.post('/api/settings/api-keys/test', authenticateToken, async (req, res) => {
  try {
    const { platform, apiKey } = req.body;

    // Mock API key validation
    const isValid = apiKey && apiKey.length > 10;
    
    setTimeout(() => {
      res.json({
        success: isValid,
        message: isValid ? 'API key is valid' : 'Invalid API key format'
      });
    }, 1000);
  } catch (error) {
    console.error('Error testing API key:', error);
    res.status(500).json({ error: 'Failed to test API key' });
  }
});

app.delete('/api/settings/api-keys', authenticateToken, async (req, res) => {
  try {
    const { uid } = req.user;
    const settingsRef = db.ref(`users/${uid}/settings/apiKeys`);
    await settingsRef.remove();

    res.json({ success: true, message: 'All API keys cleared' });
  } catch (error) {
    console.error('Error clearing API keys:', error);
    res.status(500).json({ error: 'Failed to clear API keys' });
  }
});

// Platform status routes
app.get('/api/settings/platforms', authenticateToken, async (req, res) => {
  try {
    const { uid } = req.user;
    const platformsRef = db.ref(`users/${uid}/settings/platformStatus`);
    const snapshot = await platformsRef.once('value');
    const platformStatus = snapshot.val() || {
      instagram: false,
      youtube: false,
      linkedin: false
    };

    res.json({ platformStatuses: platformStatus });
  } catch (error) {
    console.error('Error fetching platform statuses:', error);
    res.status(500).json({ error: 'Failed to fetch platform statuses' });
  }
});

app.put('/api/settings/platforms', authenticateToken, async (req, res) => {
  try {
    const { uid } = req.user;
    const { platformStatuses } = req.body;

    // Validate platform statuses
    const validPlatforms = ['instagram', 'youtube', 'linkedin'];
    const validatedStatuses = {};
    
    for (const platform of validPlatforms) {
      validatedStatuses[platform] = Boolean(platformStatuses[platform]);
    }

    const platformsRef = db.ref(`users/${uid}/settings/platformStatus`);
    await platformsRef.set(validatedStatuses);

    // Update last synced timestamp
    const lastSyncedRef = db.ref(`users/${uid}/settings/lastSynced`);
    await lastSyncedRef.update({
      [new Date().toISOString()]: admin.database.ServerValue.TIMESTAMP
    });

    res.json({ 
      success: true, 
      message: 'Platform statuses updated successfully',
      platformStatuses: validatedStatuses
    });
  } catch (error) {
    console.error('Error updating platform statuses:', error);
    res.status(500).json({ error: 'Failed to update platform statuses' });
  }
});

// Analytics routes (filtered by platform status)
app.get('/api/analytics', authenticateToken, async (req, res) => {
  try {
    const { uid } = req.user;
    const { startDate, endDate } = req.query;
    
    // Get user's platform statuses
    const platformsRef = db.ref(`users/${uid}/settings/platformStatus`);
    const snapshot = await platformsRef.once('value');
    const platformStatuses = snapshot.val() || {
      instagram: false,
      youtube: false,
      linkedin: false
    };

    // Filter analytics data based on enabled platforms
    const filteredData = {};
    Object.keys(mockAnalyticsData).forEach(platform => {
      if (platformStatuses[platform]) {
        filteredData[platform] = mockAnalyticsData[platform];
      }
    });

    console.log(`Fetching analytics for enabled platforms: ${Object.keys(filteredData).join(', ')}`);
    
    setTimeout(() => {
      res.json(filteredData);
    }, 500);
  } catch (error) {
    console.error('Error fetching analytics:', error);
    res.status(500).json({ error: 'Failed to fetch analytics data' });
  }
});

app.get('/api/analytics/:platform', authenticateToken, async (req, res) => {
  try {
    const { uid } = req.user;
    const { platform } = req.params;
    const { startDate, endDate } = req.query;
    
    // Check if platform is enabled for this user
    const platformsRef = db.ref(`users/${uid}/settings/platformStatus/${platform}`);
    const snapshot = await platformsRef.once('value');
    const isEnabled = snapshot.val();

    if (!isEnabled) {
      return res.status(403).json({ 
        error: 'Platform is disabled', 
        message: `Enable ${platform} in settings to view analytics` 
      });
    }

    if (!mockAnalyticsData[platform]) {
      return res.status(404).json({ error: 'Platform not found' });
    }

    console.log(`Fetching ${platform} analytics from ${startDate} to ${endDate}`);
    
    setTimeout(() => {
      res.json(mockAnalyticsData[platform]);
    }, 300);
  } catch (error) {
    console.error(`Error fetching ${platform} analytics:`, error);
    res.status(500).json({ error: 'Failed to fetch platform analytics' });
  }
});

// Platform connection routes
app.post('/api/platforms/:platform/connect', authenticateToken, async (req, res) => {
  try {
    const { uid } = req.user;
    const { platform } = req.params;
    const credentials = req.body;
    
    console.log(`Connecting ${platform} for user ${uid}`);

    // Store connection info (without sensitive data)
    const connectionRef = db.ref(`users/${uid}/connections/${platform}`);
    await connectionRef.set({
      connectedAt: admin.database.ServerValue.TIMESTAMP,
      status: 'connected'
    });

    setTimeout(() => {
      res.json({
        success: true,
        platform,
        connectedAt: new Date().toISOString()
      });
    }, 1000);
  } catch (error) {
    console.error(`Error connecting ${platform}:`, error);
    res.status(500).json({ error: 'Failed to connect platform' });
  }
});

app.delete('/api/platforms/:platform/disconnect', authenticateToken, async (req, res) => {
  try {
    const { uid } = req.user;
    const { platform } = req.params;
    
    // Remove connection and disable platform
    const connectionRef = db.ref(`users/${uid}/connections/${platform}`);
    await connectionRef.remove();
    
    const platformStatusRef = db.ref(`users/${uid}/settings/platformStatus/${platform}`);
    await platformStatusRef.set(false);

    console.log(`Disconnected ${platform} for user ${uid}`);
    
    setTimeout(() => {
      res.json({
        success: true,
        platform,
        disconnectedAt: new Date().toISOString()
      });
    }, 500);
  } catch (error) {
    console.error(`Error disconnecting ${platform}:`, error);
    res.status(500).json({ error: 'Failed to disconnect platform' });
  }
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    firebase: 'connected'
  });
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
  console.log(`🚀 Firebase Backend API server running on port ${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/api/health`);
  console.log(`📈 Analytics endpoint: http://localhost:${PORT}/api/analytics`);
  console.log(`🔐 Authentication: Firebase Admin SDK`);
  console.log(`💾 Database: Firebase Realtime Database`);
  console.log('\nTo use this backend:');
  console.log('1. Install dependencies: npm install express cors firebase-admin');
  console.log('2. Run: node backend-firebase.js');
  console.log('3. Update REACT_APP_API_URL in your .env file');
});

module.exports = app;
