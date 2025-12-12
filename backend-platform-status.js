const express = require('express');
const cors = require('cors');
const app = express();
const PORT = 5001; // Different port from API keys backend

app.use(cors());
app.use(express.json());

// Mock user data store (replace with MongoDB in production)
const users = {};

// Mock auth middleware (replace with actual Firebase auth in production)
const authMiddleware = (req, res, next) => {
  // For this mock, we'll assume a user ID is passed in headers or body
  req.user = { uid: 'mockUserId123' }; // Mock authenticated user
  next();
};

// Rate limiting middleware (simple implementation)
const rateLimitMap = new Map();
const rateLimitMiddleware = (req, res, next) => {
  const userId = req.user?.uid || req.ip;
  const now = Date.now();
  const windowMs = 15 * 60 * 1000; // 15 minutes
  const maxRequests = 10; // Max 10 requests per window

  if (!rateLimitMap.has(userId)) {
    rateLimitMap.set(userId, { count: 1, resetTime: now + windowMs });
    return next();
  }

  const userLimit = rateLimitMap.get(userId);
  
  if (now > userLimit.resetTime) {
    // Reset window
    rateLimitMap.set(userId, { count: 1, resetTime: now + windowMs });
    return next();
  }

  if (userLimit.count >= maxRequests) {
    return res.status(429).json({ 
      message: 'Too many requests. Please try again later.',
      retryAfter: Math.ceil((userLimit.resetTime - now) / 1000)
    });
  }

  userLimit.count++;
  next();
};

// Platform status validation
const validatePlatformStatuses = (platformStatuses) => {
  const validPlatforms = ['instagram', 'youtube', 'linkedin'];
  const errors = {};
  
  for (const platform in platformStatuses) {
    if (!validPlatforms.includes(platform)) {
      errors[platform] = `Invalid platform: ${platform}`;
    } else if (typeof platformStatuses[platform] !== 'boolean') {
      errors[platform] = `Platform status must be a boolean value`;
    }
  }
  
  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
};

// GET /api/settings/platforms - Get platform statuses
app.get('/api/settings/platforms', authMiddleware, (req, res) => {
  const userId = req.user.uid;
  const userData = users[userId] || {};
  
  const platformStatuses = userData.platformStatuses || {
    instagram: false,
    youtube: false,
    linkedin: false
  };
  
  const lastSynced = userData.lastSynced || {
    instagram: null,
    youtube: null,
    linkedin: null
  };
  
  res.json({
    platformStatuses,
    lastSynced,
    message: 'Platform statuses retrieved successfully'
  });
});

// PUT /api/settings/platforms - Update platform statuses
app.put('/api/settings/platforms', authMiddleware, rateLimitMiddleware, (req, res) => {
  const userId = req.user.uid;
  const { platformStatuses } = req.body;
  
  // Validate input
  if (!platformStatuses || typeof platformStatuses !== 'object') {
    return res.status(400).json({ 
      message: 'Platform statuses object is required' 
    });
  }
  
  // Validate platform statuses
  const validation = validatePlatformStatuses(platformStatuses);
  if (!validation.isValid) {
    return res.status(400).json({ 
      message: 'Validation failed', 
      errors: validation.errors 
    });
  }
  
  // Check if user has API keys for platforms they're trying to enable
  const userApiKeys = users[userId]?.apiKeys || {};
  const errors = {};
  
  for (const platform in platformStatuses) {
    if (platformStatuses[platform] === true && !userApiKeys[platform]) {
      errors[platform] = `Cannot enable ${platform} without a valid API key`;
    }
  }
  
  if (Object.keys(errors).length > 0) {
    return res.status(400).json({ 
      message: 'Cannot enable platforms without API keys', 
      errors 
    });
  }
  
  // Initialize user data if not exists
  if (!users[userId]) {
    users[userId] = {};
  }
  
  // Update platform statuses
  users[userId].platformStatuses = {
    ...users[userId].platformStatuses,
    ...platformStatuses
  };
  
  // Update last synced timestamps for enabled platforms
  const now = new Date().toISOString();
  if (!users[userId].lastSynced) {
    users[userId].lastSynced = {};
  }
  
  for (const platform in platformStatuses) {
    if (platformStatuses[platform] === true) {
      users[userId].lastSynced[platform] = now;
    }
  }
  
  // Log the change (in production, use proper logging)
  console.log(`User ${userId} updated platform statuses:`, platformStatuses);
  
  res.json({
    message: 'Platform statuses updated successfully',
    platformStatuses: users[userId].platformStatuses,
    lastSynced: users[userId].lastSynced
  });
});

// POST /api/settings/platforms/sync - Force sync for a platform
app.post('/api/settings/platforms/sync', authMiddleware, rateLimitMiddleware, (req, res) => {
  const userId = req.user.uid;
  const { platform } = req.body;
  
  if (!platform || !['instagram', 'youtube', 'linkedin'].includes(platform)) {
    return res.status(400).json({ 
      message: 'Valid platform is required' 
    });
  }
  
  const userData = users[userId];
  if (!userData || !userData.platformStatuses?.[platform]) {
    return res.status(400).json({ 
      message: `Platform ${platform} is not enabled` 
    });
  }
  
  if (!userData.apiKeys?.[platform]) {
    return res.status(400).json({ 
      message: `No API key found for ${platform}` 
    });
  }
  
  // Simulate sync process
  const now = new Date().toISOString();
  if (!users[userId].lastSynced) {
    users[userId].lastSynced = {};
  }
  users[userId].lastSynced[platform] = now;
  
  console.log(`User ${userId} synced ${platform} data at ${now}`);
  
  res.json({
    message: `${platform} data synced successfully`,
    lastSynced: now
  });
});

// GET /api/settings/platforms/status - Get detailed platform status
app.get('/api/settings/platforms/status', authMiddleware, (req, res) => {
  const userId = req.user.uid;
  const userData = users[userId] || {};
  
  const platformStatuses = userData.platformStatuses || {
    instagram: false,
    youtube: false,
    linkedin: false
  };
  
  const apiKeys = userData.apiKeys || {};
  const lastSynced = userData.lastSynced || {};
  
  const detailedStatus = {};
  ['instagram', 'youtube', 'linkedin'].forEach(platform => {
    detailedStatus[platform] = {
      enabled: platformStatuses[platform] || false,
      hasApiKey: !!apiKeys[platform],
      lastSynced: lastSynced[platform] || null,
      canEnable: !!apiKeys[platform]
    };
  });
  
  res.json({
    platforms: detailedStatus,
    message: 'Platform status retrieved successfully'
  });
});

// Error handling middleware
app.use((error, req, res, next) => {
  console.error('Platform status API error:', error);
  res.status(500).json({ 
    message: 'Internal server error',
    error: process.env.NODE_ENV === 'development' ? error.message : 'Something went wrong'
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ 
    message: 'Endpoint not found' 
  });
});

app.listen(PORT, () => {
  console.log(`Platform Status Backend running on http://localhost:${PORT}`);
  console.log('Available endpoints:');
  console.log('  GET  /api/settings/platforms - Get platform statuses');
  console.log('  PUT  /api/settings/platforms - Update platform statuses');
  console.log('  POST /api/settings/platforms/sync - Force sync platform');
  console.log('  GET  /api/settings/platforms/status - Get detailed status');
});

module.exports = app;
