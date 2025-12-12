// Firebase service for user settings and platform management
import { 
  ref, 
  set, 
  get, 
  update, 
  remove, 
  onValue, 
  off,
  database
} from './firebase';
import { auth } from './firebase';

class FirebaseService {
  constructor() {
    this.currentUser = null;
    this.listeners = new Map();
  }

  // Get current user
  getCurrentUser() {
    return auth.currentUser;
  }

  // Get user data reference
  getUserRef(path = '') {
    const user = this.getCurrentUser();
    if (!user) {
      throw new Error('User not authenticated');
    }
    return ref(database, `users/${user.uid}${path ? `/${path}` : ''}`);
  }

  // Check if user is authenticated
  isAuthenticated() {
    return !!this.getCurrentUser();
  }

  // User settings management
  async getUserSettings() {
    try {
      const userRef = this.getUserRef('settings');
      const snapshot = await get(userRef);
      return snapshot.val() || {};
    } catch (error) {
      console.error('Error fetching user settings:', error);
      throw error;
    }
  }

  async updateUserSettings(settings) {
    try {
      const userRef = this.getUserRef('settings');
      await update(userRef, {
        ...settings,
        updatedAt: Date.now()
      });
      return true;
    } catch (error) {
      console.error('Error updating user settings:', error);
      throw error;
    }
  }

  // API Keys management
  async getApiKeys() {
    try {
      const apiKeysRef = this.getUserRef('settings/apiKeys');
      const snapshot = await get(apiKeysRef);
      return snapshot.val() || {};
    } catch (error) {
      console.error('Error fetching API keys:', error);
      throw error;
    }
  }

  async updateApiKeys(apiKeys) {
    try {
      const apiKeysRef = this.getUserRef('settings/apiKeys');
      await set(apiKeysRef, apiKeys);
      return true;
    } catch (error) {
      console.error('Error updating API keys:', error);
      throw error;
    }
  }

  async clearApiKeys() {
    try {
      const apiKeysRef = this.getUserRef('settings/apiKeys');
      await remove(apiKeysRef);
      return true;
    } catch (error) {
      console.error('Error clearing API keys:', error);
      throw error;
    }
  }

  // Platform status management
  async getPlatformStatuses() {
    try {
      const platformStatusRef = this.getUserRef('settings/platformStatus');
      const snapshot = await get(platformStatusRef);
      return snapshot.val() || {
        instagram: false,
        youtube: false,
        linkedin: false
      };
    } catch (error) {
      console.error('Error fetching platform statuses:', error);
      throw error;
    }
  }

  async updatePlatformStatuses(platformStatuses) {
    try {
      const platformStatusRef = this.getUserRef('settings/platformStatus');
      await set(platformStatusRef, platformStatuses);
      
      // Update last synced timestamp
      const lastSyncedRef = this.getUserRef('settings/lastSynced');
      await update(lastSyncedRef, {
        [new Date().toISOString()]: Date.now()
      });
      
      return true;
    } catch (error) {
      console.error('Error updating platform statuses:', error);
      throw error;
    }
  }

  async updatePlatformStatus(platform, isEnabled) {
    try {
      const platformStatusRef = this.getUserRef(`settings/platformStatus/${platform}`);
      await set(platformStatusRef, isEnabled);
      
      // Update last synced timestamp
      const lastSyncedRef = this.getUserRef('settings/lastSynced');
      await update(lastSyncedRef, {
        [new Date().toISOString()]: Date.now()
      });
      
      return true;
    } catch (error) {
      console.error(`Error updating ${platform} status:`, error);
      throw error;
    }
  }

  // Real-time listeners
  subscribeToPlatformStatuses(callback) {
    const user = this.getCurrentUser();
    if (!user) {
      throw new Error('User not authenticated');
    }

    const platformStatusRef = ref(database, `users/${user.uid}/settings/platformStatus`);
    const listenerKey = `platformStatuses_${user.uid}`;
    
    // Remove existing listener if any
    if (this.listeners.has(listenerKey)) {
      off(platformStatusRef, 'value', this.listeners.get(listenerKey));
    }

    const listener = onValue(platformStatusRef, (snapshot) => {
      const data = snapshot.val() || {
        instagram: false,
        youtube: false,
        linkedin: false
      };
      callback(data);
    });

    this.listeners.set(listenerKey, listener);
    return () => {
      off(platformStatusRef, 'value', listener);
      this.listeners.delete(listenerKey);
    };
  }

  subscribeToApiKeys(callback) {
    const user = this.getCurrentUser();
    if (!user) {
      throw new Error('User not authenticated');
    }

    const apiKeysRef = ref(database, `users/${user.uid}/settings/apiKeys`);
    const listenerKey = `apiKeys_${user.uid}`;
    
    // Remove existing listener if any
    if (this.listeners.has(listenerKey)) {
      off(apiKeysRef, 'value', this.listeners.get(listenerKey));
    }

    const listener = onValue(apiKeysRef, (snapshot) => {
      const data = snapshot.val() || {};
      callback(data);
    });

    this.listeners.set(listenerKey, listener);
    return () => {
      off(apiKeysRef, 'value', listener);
      this.listeners.delete(listenerKey);
    };
  }

  // Cleanup all listeners
  cleanup() {
    this.listeners.forEach((listener, key) => {
      // Note: In a real implementation, you'd need to store the refs to properly cleanup
      // For now, we'll just clear the map
    });
    this.listeners.clear();
  }

  // Platform connection management
  async getPlatformConnections() {
    try {
      const connectionsRef = this.getUserRef('connections');
      const snapshot = await get(connectionsRef);
      return snapshot.val() || {};
    } catch (error) {
      console.error('Error fetching platform connections:', error);
      throw error;
    }
  }

  async updatePlatformConnection(platform, connectionData) {
    try {
      const connectionRef = this.getUserRef(`connections/${platform}`);
      await set(connectionRef, {
        ...connectionData,
        connectedAt: Date.now()
      });
      return true;
    } catch (error) {
      console.error(`Error updating ${platform} connection:`, error);
      throw error;
    }
  }

  async removePlatformConnection(platform) {
    try {
      const connectionRef = this.getUserRef(`connections/${platform}`);
      await remove(connectionRef);
      return true;
    } catch (error) {
      console.error(`Error removing ${platform} connection:`, error);
      throw error;
    }
  }

  // User profile management
  async getUserProfile() {
    try {
      const profileRef = this.getUserRef('profile');
      const snapshot = await get(profileRef);
      return snapshot.val() || {};
    } catch (error) {
      console.error('Error fetching user profile:', error);
      throw error;
    }
  }

  async updateUserProfile(profileData) {
    try {
      const profileRef = this.getUserRef('profile');
      await update(profileRef, {
        ...profileData,
        updatedAt: Date.now()
      });
      return true;
    } catch (error) {
      console.error('Error updating user profile:', error);
      throw error;
    }
  }
}

// Create and export a singleton instance
const firebaseService = new FirebaseService();
export default firebaseService;
