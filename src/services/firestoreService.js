// Firestore service for user API keys and settings management
import { 
  firestore,
  doc, 
  setDoc, 
  getDoc, 
  updateDoc, 
  deleteDoc, 
  collection,
  onSnapshot 
} from './firebase';
import { auth } from './firebase';

class FirestoreService {
  constructor() {
    this.currentUser = null;
    this.listeners = new Map();
  }

  // Get current user
  getCurrentUser() {
    return auth.currentUser;
  }

  // Check if user is authenticated
  isAuthenticated() {
    return !!this.getCurrentUser();
  }

  // Get user document reference
  getUserDocRef(path = '') {
    const user = this.getCurrentUser();
    if (!user) {
      throw new Error('User not authenticated');
    }
    return doc(collection(doc(collection(firestore, 'users'), user.uid), path));
  }

  // Get user document reference (simplified)
  getUserDoc() {
    const user = this.getCurrentUser();
    if (!user) {
      throw new Error('User not authenticated');
    }
    return doc(firestore, 'users', user.uid);
  }

  // Keep auth fields (email, displayName, photoURL) in sync on login
  async upsertAuthFields() {
    const user = this.getCurrentUser();
    if (!user) return;
    const userDocRef = this.getUserDoc();
    const snap = await getDoc(userDocRef);
    if (!snap.exists()) {
      await this.createUserDocument();
      return;
    }
    await updateDoc(userDocRef, {
      email: user.email || '',
      displayName: user.displayName || '',
      photoURL: user.photoURL || '',
      lastUpdated: new Date().toISOString()
    });
  }

  // API Keys management
  async getApiKeys() {
    try {
      if (!this.isAuthenticated()) {
        console.log('FirestoreService getApiKeys - User not authenticated');
        throw new Error('User not authenticated');
      }

      console.log('FirestoreService getApiKeys - User authenticated, fetching API keys');
      const userDocRef = this.getUserDoc();
      const docSnap = await getDoc(userDocRef);
      
      if (docSnap.exists()) {
        const data = docSnap.data();
        const apiKeys = data.apiKeys || { instagram: '', youtube: '', linkedin: '' };
        console.log('FirestoreService getApiKeys - Retrieved API keys:', {
          instagram: apiKeys.instagram ? 'Present' : 'Empty',
          youtube: apiKeys.youtube ? 'Present' : 'Empty',
          linkedin: apiKeys.linkedin ? 'Present' : 'Empty'
        });
        return apiKeys;
      } else {
        console.log('FirestoreService getApiKeys - Document does not exist, creating with default API keys');
        // Create user document with default API keys
        await this.createUserDocument();
        return { instagram: '', youtube: '', linkedin: '' };
      }
    } catch (error) {
      console.error('FirestoreService getApiKeys - Error fetching API keys from Firestore:', error);
      throw error;
    }
  }

  async updateApiKeys(apiKeys) {
    try {
      if (!this.isAuthenticated()) {
        throw new Error('User not authenticated');
      }

      const userDocRef = this.getUserDoc();
      await updateDoc(userDocRef, {
        apiKeys: apiKeys,
        lastUpdated: new Date().toISOString()
      });
      
      return true;
    } catch (error) {
      console.error('Error updating API keys in Firestore:', error);
      throw error;
    }
  }

  async clearApiKeys() {
    try {
      if (!this.isAuthenticated()) {
        throw new Error('User not authenticated');
      }

      const userDocRef = this.getUserDoc();
      await updateDoc(userDocRef, {
        apiKeys: { instagram: '', youtube: '', linkedin: '' },
        lastUpdated: new Date().toISOString()
      });
      
      return true;
    } catch (error) {
      console.error('Error clearing API keys in Firestore:', error);
      throw error;
    }
  }

  // Platform status management
  async getPlatformStatuses() {
    try {
      if (!this.isAuthenticated()) {
        throw new Error('User not authenticated');
      }

      const userDocRef = this.getUserDoc();
      const docSnap = await getDoc(userDocRef);
      
      if (docSnap.exists()) {
        const data = docSnap.data();
        return data.platformStatuses || {
          instagram: false,
          youtube: false,
          linkedin: false
        };
      } else {
        // Create user document with default platform statuses
        await this.createUserDocument();
        return {
          instagram: false,
          youtube: false,
          linkedin: false
        };
      }
    } catch (error) {
      console.error('Error fetching platform statuses from Firestore:', error);
      throw error;
    }
  }

  async updatePlatformStatuses(platformStatuses) {
    try {
      if (!this.isAuthenticated()) {
        throw new Error('User not authenticated');
      }

      const userDocRef = this.getUserDoc();
      await updateDoc(userDocRef, {
        platformStatuses: platformStatuses,
        lastUpdated: new Date().toISOString()
      });
      
      return true;
    } catch (error) {
      console.error('Error updating platform statuses in Firestore:', error);
      throw error;
    }
  }

  async updatePlatformStatus(platform, isEnabled) {
    try {
      if (!this.isAuthenticated()) {
        throw new Error('User not authenticated');
      }

      const userDocRef = this.getUserDoc();
      const docSnap = await getDoc(userDocRef);
      
      let platformStatuses = {
        instagram: false,
        youtube: false,
        linkedin: false
      };
      
      if (docSnap.exists()) {
        const data = docSnap.data();
        platformStatuses = data.platformStatuses || platformStatuses;
      }
      
      platformStatuses[platform] = isEnabled;
      
      await updateDoc(userDocRef, {
        platformStatuses: platformStatuses,
        lastUpdated: new Date().toISOString()
      });
      
      return true;
    } catch (error) {
      console.error(`Error updating ${platform} status in Firestore:`, error);
      throw error;
    }
  }

  // User profile management
  async getUserProfile() {
    try {
      if (!this.isAuthenticated()) {
        throw new Error('User not authenticated');
      }

      const userDocRef = this.getUserDoc();
      const docSnap = await getDoc(userDocRef);
      
      if (docSnap.exists()) {
        const data = docSnap.data();
        return data.profile || {};
      } else {
        await this.createUserDocument();
        return {};
      }
    } catch (error) {
      console.error('Error fetching user profile from Firestore:', error);
      throw error;
    }
  }

  async updateUserProfile(profileData) {
    try {
      if (!this.isAuthenticated()) {
        throw new Error('User not authenticated');
      }

      const userDocRef = this.getUserDoc();
      await updateDoc(userDocRef, {
        profile: profileData,
        lastUpdated: new Date().toISOString()
      });
      
      return true;
    } catch (error) {
      console.error('Error updating user profile in Firestore:', error);
      throw error;
    }
  }

  // Create user document
  async createUserDocument() {
    try {
      if (!this.isAuthenticated()) {
        throw new Error('User not authenticated');
      }

      const user = this.getCurrentUser();
      const userDocRef = this.getUserDoc();
      
      const userData = {
        uid: user.uid,
        email: user.email,
        displayName: user.displayName,
        photoURL: user.photoURL,
        createdAt: new Date().toISOString(),
        lastUpdated: new Date().toISOString(),
        apiKeys: {
          instagram: '',
          youtube: '',
          linkedin: ''
        },
        platformStatuses: {
          instagram: false,
          youtube: false,
          linkedin: false
        },
        profile: {
          displayName: user.displayName || '',
          email: user.email || '',
          bio: '',
          website: '',
          location: ''
        }
      };

      await setDoc(userDocRef, userData);
      return true;
    } catch (error) {
      console.error('Error creating user document in Firestore:', error);
      throw error;
    }
  }

  // Real-time listeners
  subscribeToUserData(callback) {
    const user = this.getCurrentUser();
    if (!user) {
      throw new Error('User not authenticated');
    }

    const userDocRef = this.getUserDoc();
    const listenerKey = `userData_${user.uid}`;
    
    // Remove existing listener if any
    if (this.listeners.has(listenerKey)) {
      this.listeners.get(listenerKey)();
    }

    const unsubscribe = onSnapshot(userDocRef, (doc) => {
      if (doc.exists()) {
        const data = doc.data();
        callback({
          apiKeys: data.apiKeys || { instagram: '', youtube: '', linkedin: '' },
          platformStatuses: data.platformStatuses || { instagram: false, youtube: false, linkedin: false },
          profile: data.profile || {}
        });
      } else {
        // Document doesn't exist, create it
        this.createUserDocument().then(() => {
          callback({
            apiKeys: { instagram: '', youtube: '', linkedin: '' },
            platformStatuses: { instagram: false, youtube: false, linkedin: false },
            profile: {}
          });
        });
      }
    }, (error) => {
      console.error('Error in user data listener:', error);
    });

    this.listeners.set(listenerKey, unsubscribe);
    return unsubscribe;
  }

  // Cleanup all listeners
  cleanup() {
    this.listeners.forEach((unsubscribe, key) => {
      unsubscribe();
    });
    this.listeners.clear();
  }
}

// Create and export a singleton instance
const firestoreService = new FirestoreService();
export default firestoreService;
