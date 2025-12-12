// Backend API endpoints for API Key Management
// This is an example implementation for Express.js with MongoDB

const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const crypto = require('crypto');

// Middleware for authentication
const authenticateUser = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.replace('Bearer ', '');
    if (!token) {
      return res.status(401).json({ error: 'Authentication required' });
    }
    
    // Verify Firebase token (implement your Firebase admin verification)
    const decodedToken = await admin.auth().verifyIdToken(token);
    req.user = decodedToken;
    next();
  } catch (error) {
    res.status(401).json({ error: 'Invalid authentication token' });
  }
};

// Rate limiting middleware
const rateLimit = require('express-rate-limit');
const apiKeyRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // limit each IP to 10 requests per windowMs
  message: 'Too many API key requests, please try again later'
});

// Encryption utilities
const encryptApiKey = (apiKey) => {
  const algorithm = 'aes-256-gcm';
  const key = crypto.scryptSync(process.env.ENCRYPTION_KEY, 'salt', 32);
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipher(algorithm, key);
  cipher.setAAD(Buffer.from('api-key', 'utf8'));
  
  let encrypted = cipher.update(apiKey, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  
  const authTag = cipher.getAuthTag();
  
  return {
    encrypted,
    iv: iv.toString('hex'),
    authTag: authTag.toString('hex')
  };
};

const decryptApiKey = (encryptedData) => {
  const algorithm = 'aes-256-gcm';
  const key = crypto.scryptSync(process.env.ENCRYPTION_KEY, 'salt', 32);
  const iv = Buffer.from(encryptedData.iv, 'hex');
  const authTag = Buffer.from(encryptedData.authTag, 'hex');
  
  const decipher = crypto.createDecipher(algorithm, key);
  decipher.setAAD(Buffer.from('api-key', 'utf8'));
  decipher.setAuthTag(authTag);
  
  let decrypted = decipher.update(encryptedData.encrypted, 'hex', 'utf8');
  decrypted += decipher.final('utf8');
  
  return decrypted;
};

// API Key validation patterns
const API_KEY_PATTERNS = {
  instagram: /^[A-Za-z0-9_-]{160}$/,
  youtube: /^[A-Za-z0-9_-]{39}$/,
  linkedin: /^[A-Za-z0-9]{12}$/
};

const validateApiKey = (platform, apiKey) => {
  const pattern = API_KEY_PATTERNS[platform];
  if (!pattern) {
    return { isValid: false, error: 'Invalid platform' };
  }
  
  if (!pattern.test(apiKey)) {
    return { isValid: false, error: `Invalid ${platform} API key format` };
  }
  
  return { isValid: true };
};

// GET /api/settings/api-keys - Fetch user's API keys
router.get('/api/settings/api-keys', authenticateUser, async (req, res) => {
  try {
    const userId = req.user.uid;
    
    // Find user in database
    const user = await User.findOne({ uid: userId });
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    // Decrypt API keys for response
    const decryptedKeys = {};
    if (user.apiKeys) {
      Object.keys(user.apiKeys).forEach(platform => {
        if (user.apiKeys[platform]) {
          try {
            decryptedKeys[platform] = decryptApiKey(user.apiKeys[platform]);
          } catch (error) {
            console.error(`Error decrypting ${platform} key:`, error);
            decryptedKeys[platform] = '';
          }
        } else {
          decryptedKeys[platform] = '';
        }
      });
    }
    
    res.json({
      success: true,
      apiKeys: decryptedKeys
    });
  } catch (error) {
    console.error('Error fetching API keys:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// PUT /api/settings/api-keys - Update user's API keys
router.put('/api/settings/api-keys', authenticateUser, apiKeyRateLimit, async (req, res) => {
  try {
    const userId = req.user.uid;
    const { apiKeys } = req.body;
    
    if (!apiKeys || typeof apiKeys !== 'object') {
      return res.status(400).json({ error: 'Invalid API keys data' });
    }
    
    // Validate all API keys
    const validationErrors = {};
    const encryptedKeys = {};
    
    Object.keys(apiKeys).forEach(platform => {
      const apiKey = apiKeys[platform];
      
      if (apiKey && apiKey.trim()) {
        const validation = validateApiKey(platform, apiKey.trim());
        if (!validation.isValid) {
          validationErrors[platform] = validation.error;
        } else {
          // Encrypt the API key
          encryptedKeys[platform] = encryptApiKey(apiKey.trim());
        }
      } else {
        encryptedKeys[platform] = null;
      }
    });
    
    if (Object.keys(validationErrors).length > 0) {
      return res.status(400).json({
        error: 'Validation failed',
        details: validationErrors
      });
    }
    
    // Update user in database
    const user = await User.findOneAndUpdate(
      { uid: userId },
      { 
        apiKeys: encryptedKeys,
        updatedAt: new Date()
      },
      { new: true, upsert: true }
    );
    
    res.json({
      success: true,
      message: 'API keys updated successfully'
    });
  } catch (error) {
    console.error('Error updating API keys:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /api/settings/api-keys/test - Test API key validity
router.post('/api/settings/api-keys/test', authenticateUser, async (req, res) => {
  try {
    const { platform, apiKey } = req.body;
    
    if (!platform || !apiKey) {
      return res.status(400).json({ error: 'Platform and API key are required' });
    }
    
    // Validate API key format
    const validation = validateApiKey(platform, apiKey);
    if (!validation.isValid) {
      return res.status(400).json({
        success: false,
        message: validation.error
      });
    }
    
    // Test API key with actual platform APIs
    const testResult = await testPlatformApiKey(platform, apiKey);
    
    res.json({
      success: testResult.success,
      message: testResult.message
    });
  } catch (error) {
    console.error('Error testing API key:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /api/settings/api-keys/:platform/regenerate - Regenerate API key
router.post('/api/settings/api-keys/:platform/regenerate', authenticateUser, async (req, res) => {
  try {
    const userId = req.user.uid;
    const { platform } = req.params;
    
    if (!API_KEY_PATTERNS[platform]) {
      return res.status(400).json({ error: 'Invalid platform' });
    }
    
    // Generate new API key (this would typically call the platform's API)
    const newApiKey = await generateNewApiKey(platform, userId);
    
    if (!newApiKey) {
      return res.status(500).json({ error: 'Failed to generate new API key' });
    }
    
    // Encrypt and save the new key
    const encryptedKey = encryptApiKey(newApiKey);
    
    await User.findOneAndUpdate(
      { uid: userId },
      { 
        [`apiKeys.${platform}`]: encryptedKey,
        updatedAt: new Date()
      }
    );
    
    res.json({
      success: true,
      newApiKey,
      message: `${platform} API key regenerated successfully`
    });
  } catch (error) {
    console.error('Error regenerating API key:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// DELETE /api/settings/api-keys - Reset all API keys
router.delete('/api/settings/api-keys', authenticateUser, async (req, res) => {
  try {
    const userId = req.user.uid;
    
    await User.findOneAndUpdate(
      { uid: userId },
      { 
        apiKeys: {},
        updatedAt: new Date()
      }
    );
    
    res.json({
      success: true,
      message: 'All API keys have been reset'
    });
  } catch (error) {
    console.error('Error resetting API keys:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Helper function to test platform API keys
const testPlatformApiKey = async (platform, apiKey) => {
  try {
    switch (platform) {
      case 'instagram':
        // Test Instagram API
        const instagramResponse = await fetch(`https://graph.instagram.com/me?access_token=${apiKey}`);
        if (instagramResponse.ok) {
          return { success: true, message: 'Instagram API key is valid' };
        } else {
          return { success: false, message: 'Instagram API key is invalid or expired' };
        }
        
      case 'youtube':
        // Test YouTube API using a public endpoint that accepts API keys (no OAuth)
        // We query for a known channel by name; any 200 response indicates the key is valid
        const youtubeResponse = await fetch(`https://www.googleapis.com/youtube/v3/search?part=snippet&maxResults=1&q=GoogleDevelopers&type=channel&key=${apiKey}`);
        if (youtubeResponse.ok) {
          return { success: true, message: 'YouTube API key is valid' };
        } else {
          return { success: false, message: 'YouTube API key is invalid or expired' };
        }
        
      case 'linkedin':
        // Test LinkedIn API
        const linkedinResponse = await fetch(`https://api.linkedin.com/v2/people/~?oauth2_access_token=${apiKey}`);
        if (linkedinResponse.ok) {
          return { success: true, message: 'LinkedIn API key is valid' };
        } else {
          return { success: false, message: 'LinkedIn API key is invalid or expired' };
        }
        
      default:
        return { success: false, message: 'Unknown platform' };
    }
  } catch (error) {
    console.error(`Error testing ${platform} API key:`, error);
    return { success: false, message: 'Failed to test API key' };
  }
};

// Helper function to generate new API keys
const generateNewApiKey = async (platform, userId) => {
  try {
    switch (platform) {
      case 'instagram':
        // Call Instagram API to regenerate access token
        // This would require implementing OAuth flow
        return generateRandomKey(160);
        
      case 'youtube':
        // Call YouTube API to regenerate API key
        return generateRandomKey(39);
        
      case 'linkedin':
        // Call LinkedIn API to regenerate access token
        return generateRandomKey(12);
        
      default:
        return null;
    }
  } catch (error) {
    console.error(`Error generating ${platform} API key:`, error);
    return null;
  }
};

const generateRandomKey = (length) => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
};

module.exports = router;
