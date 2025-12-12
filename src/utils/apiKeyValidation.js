// API Key validation utilities for different platforms
export const API_KEY_PATTERNS = {
  instagram: {
    pattern: /^[A-Za-z0-9_-]{160}$/,
    description: 'Instagram API key must be 160 characters long and contain only letters, numbers, underscores, and hyphens',
    minLength: 160,
    maxLength: 160
  },
  youtube: {
    pattern: /^[A-Za-z0-9_-]{39}$/,
    description: 'YouTube API key must be 39 characters long and contain only letters, numbers, underscores, and hyphens',
    minLength: 39,
    maxLength: 39
  },
  linkedin: {
    pattern: /^[A-Za-z0-9]{12}$/,
    description: 'LinkedIn API key must be 12 characters long and contain only letters and numbers',
    minLength: 12,
    maxLength: 12
  }
};

export const validateApiKey = (platform, key) => {
  if (!key || typeof key !== 'string') {
    return { isValid: false, error: 'API key is required' };
  }

  const trimmedKey = key.trim();
  const platformConfig = API_KEY_PATTERNS[platform];

  if (!platformConfig) {
    return { isValid: false, error: 'Invalid platform' };
  }

  if (trimmedKey.length < platformConfig.minLength) {
    return { 
      isValid: false, 
      error: `${platformConfig.description}. Current length: ${trimmedKey.length}` 
    };
  }

  if (trimmedKey.length > platformConfig.maxLength) {
    return { 
      isValid: false, 
      error: `${platformConfig.description}. Current length: ${trimmedKey.length}` 
    };
  }

  if (!platformConfig.pattern.test(trimmedKey)) {
    return { 
      isValid: false, 
      error: platformConfig.description 
    };
  }

  return { isValid: true, error: null };
};

export const validateAllApiKeys = (apiKeys) => {
  const errors = {};
  const isValid = {};

  Object.keys(API_KEY_PATTERNS).forEach(platform => {
    const key = apiKeys[platform];
    const validation = validateApiKey(platform, key);
    
    isValid[platform] = validation.isValid;
    if (!validation.isValid) {
      errors[platform] = validation.error;
    }
  });

  return {
    isValid: Object.values(isValid).every(Boolean),
    errors,
    isValidKeys: isValid
  };
};

export const maskApiKey = (key) => {
  if (!key || key.length < 8) {
    return '••••••••';
  }
  
  const start = key.substring(0, 4);
  const end = key.substring(key.length - 4);
  const middle = '•'.repeat(Math.max(0, key.length - 8));
  
  return `${start}${middle}${end}`;
};

export const getApiKeyInstructions = (platform) => {
  const instructions = {
    instagram: {
      title: 'Instagram API Key',
      steps: [
        'Go to Facebook Developers (developers.facebook.com)',
        'Create a new app or select an existing one',
        'Navigate to Products > Instagram Basic Display',
        'Add Instagram Basic Display product',
        'Go to Instagram Basic Display > Basic Display',
        'Copy the App ID and App Secret',
        'Use the App ID as your API key'
      ],
      helpUrl: 'https://developers.facebook.com/docs/instagram-basic-display-api/getting-started'
    },
    youtube: {
      title: 'YouTube API Key',
      steps: [
        'Go to Google Cloud Console (console.cloud.google.com)',
        'Create a new project or select an existing one',
        'Enable the YouTube Data API v3',
        'Go to Credentials > Create Credentials > API Key',
        'Copy the generated API key',
        'Restrict the key to YouTube Data API v3 for security'
      ],
      helpUrl: 'https://developers.google.com/youtube/v3/getting-started'
    },
    linkedin: {
      title: 'LinkedIn API Key',
      steps: [
        'Go to LinkedIn Developers (developer.linkedin.com)',
        'Create a new app or select an existing one',
        'Go to Auth tab in your app settings',
        'Copy the Client ID',
        'Use the Client ID as your API key',
        'Note: You may also need Client Secret for OAuth flows'
      ],
      helpUrl: 'https://docs.microsoft.com/en-us/linkedin/shared/authentication/'
    }
  };

  return instructions[platform] || null;
};

export const testApiKeyConnection = async (platform, apiKey) => {
  // Mock API key testing - in production, this would make actual API calls
  return new Promise((resolve) => {
    setTimeout(() => {
      // Simulate different test results
      const testResults = {
        instagram: Math.random() > 0.2, // 80% success rate
        youtube: Math.random() > 0.15, // 85% success rate
        linkedin: Math.random() > 0.25 // 75% success rate
      };

      const isValid = testResults[platform] || false;
      
      resolve({
        success: isValid,
        message: isValid 
          ? `${platform.charAt(0).toUpperCase() + platform.slice(1)} API key is valid and working`
          : `${platform.charAt(0).toUpperCase() + platform.slice(1)} API key is invalid or expired`
      });
    }, 1500); // Simulate network delay
  });
};
