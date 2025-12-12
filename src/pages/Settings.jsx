import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { 
  FiUser, 
  FiMail, 
  FiGlobe, 
  FiBell, 
  FiShield, 
  FiDownload, 
  FiTrash2,
  FiSave,
  FiEdit3,
  FiEye,
  FiEyeOff,
  FiKey,
  FiRefreshCw,
  FiCheck,
  FiX,
  FiHelpCircle,
  FiExternalLink,
  FiAlertTriangle
} from 'react-icons/fi';
import { 
  getApiKeys, 
  updateApiKeys, 
  testApiKey, 
  resetAllApiKeys,
  getPlatformStatuses,
  updatePlatformStatuses
} from '../services/api';
import firestoreService from '../services/firestoreService';
import { 
  validateApiKey, 
  validateAllApiKeys, 
  maskApiKey, 
  getApiKeyInstructions 
} from '../utils/apiKeyValidation';
import ConfirmationModal from '../components/ConfirmationModal';
import toast from 'react-hot-toast';
import './Settings.css';
import { useRef } from 'react';

const Settings = () => {
  const { user, userData, updateUserData } = useAuth();
  const { isDarkMode, toggleDarkMode } = useTheme();
  const [isEditing, setIsEditing] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    displayName: userData?.displayName || user?.displayName || '',
    email: user?.email || '',
    bio: userData?.bio || '',
    website: userData?.website || '',
    location: userData?.location || ''
  });

  // API Key management state
  const [apiKeys, setApiKeys] = useState({
    instagram: '',
    youtube: '',
    linkedin: ''
  });
  const [apiKeyErrors, setApiKeyErrors] = useState({});
  const [apiKeyVisibility, setApiKeyVisibility] = useState({
    instagram: false,
    youtube: false,
    linkedin: false
  });
  const [isLoadingApiKeys, setIsLoadingApiKeys] = useState(false);
  const [isSavingApiKeys, setIsSavingApiKeys] = useState(false);
  const [testingKeys, setTestingKeys] = useState({});
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [confirmAction, setConfirmAction] = useState(null);
  const youtubeAutoSaveTimerRef = useRef(null);

  // Platform status management state
  const [platformStatuses, setPlatformStatuses] = useState({
    instagram: false,
    youtube: false,
    linkedin: false
  });
  const [isLoadingPlatformStatus, setIsLoadingPlatformStatus] = useState(false);
  const [isSavingPlatformStatus, setIsSavingPlatformStatus] = useState(false);
  const [platformLastSynced, setPlatformLastSynced] = useState({
    instagram: null,
    youtube: null,
    linkedin: null
  });

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSave = () => {
    updateUserData(formData);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setFormData({
      displayName: userData?.displayName || user?.displayName || '',
      email: user?.email || '',
      bio: userData?.bio || '',
      website: userData?.website || '',
      location: userData?.location || ''
    });
    setIsEditing(false);
  };

  // API Key management functions
  useEffect(() => {
    // Set up Firestore real-time listener if user is authenticated
    if (user && firestoreService.isAuthenticated()) {
      try {
        const unsubscribe = firestoreService.subscribeToUserData((data) => {
          setApiKeys(data.apiKeys);
          setPlatformStatuses(data.platformStatuses);
        });

        // Cleanup listener on unmount
        return () => {
          unsubscribe();
          firestoreService.cleanup();
        };
      } catch (error) {
        console.log('Firestore listener not available:', error);
      }
    }
  }, [user]);

  // Platform status management functions
  const fetchPlatformStatuses = async () => {
    setIsLoadingPlatformStatus(true);
    try {
      // Try Firebase first if authenticated, fallback to API
      if (firestoreService.isAuthenticated()) {
        try {
          const data = await firestoreService.getPlatformStatuses();
          setPlatformStatuses(data);
        } catch (firebaseError) {
          console.log('Firebase error, using API fallback');
          const response = await getPlatformStatuses();
          setPlatformStatuses(response.platformStatuses || { instagram: false, youtube: false, linkedin: false });
          setPlatformLastSynced(response.lastSynced || { instagram: null, youtube: null, linkedin: null });
        }
      } else {
        console.log('User not authenticated, using API fallback');
        const response = await getPlatformStatuses();
        setPlatformStatuses(response.platformStatuses || { instagram: false, youtube: false, linkedin: false });
        setPlatformLastSynced(response.lastSynced || { instagram: null, youtube: null, linkedin: null });
      }
    } catch (error) {
      console.error('Error fetching platform statuses:', error);
      // Set default values on error
      setPlatformStatuses({ instagram: false, youtube: false, linkedin: false });
      setPlatformLastSynced({ instagram: null, youtube: null, linkedin: null });
    } finally {
      setIsLoadingPlatformStatus(false);
    }
  };

  const handlePlatformToggle = (platform) => {
    const currentStatus = platformStatuses[platform];
    const hasApiKey = apiKeys[platform] && apiKeys[platform].trim();
    
    if (!hasApiKey && !currentStatus) {
      toast.error(`Please add your ${platform} API key first`);
      return;
    }

    if (currentStatus) {
      // Show confirmation modal for disabling
      setConfirmAction({
        type: 'disable-platform',
        platform,
        title: `Disable ${platform.charAt(0).toUpperCase() + platform.slice(1)} Integration`,
        message: `This will stop fetching data from ${platform} and remove it from cross-platform comparisons. Are you sure?`,
        onConfirm: () => {
          updatePlatformStatus(platform, false);
        }
      });
      setShowConfirmModal(true);
    } else {
      // Enable platform directly
      updatePlatformStatus(platform, true);
    }
  };

  const updatePlatformStatus = async (platform, enabled) => {
    setIsSavingPlatformStatus(true);
    try {
      // Try Firebase first if authenticated, fallback to API
      if (firestoreService.isAuthenticated()) {
        try {
          await firestoreService.updatePlatformStatus(platform, enabled);
          setPlatformStatuses(prev => ({
            ...prev,
            [platform]: enabled
          }));
        } catch (firebaseError) {
          console.log('Firebase error, using API fallback');
          await updatePlatformStatuses({ [platform]: enabled });
          setPlatformStatuses(prev => ({
            ...prev,
            [platform]: enabled
          }));
        }
      } else {
        console.log('User not authenticated, using API fallback');
        await updatePlatformStatuses({ [platform]: enabled });
        setPlatformStatuses(prev => ({
          ...prev,
          [platform]: enabled
        }));
      }
      
      if (enabled) {
        toast.success(`${platform.charAt(0).toUpperCase() + platform.slice(1)} integration enabled`);
      } else {
        toast.success(`${platform.charAt(0).toUpperCase() + platform.slice(1)} integration disabled`);
      }
    } catch (error) {
      console.error(`Error updating ${platform} status:`, error);
      toast.error(`Failed to update ${platform} status`);
    } finally {
      setIsSavingPlatformStatus(false);
    }
  };

  const handleReconnectPlatform = (platform) => {
    // Scroll to API key section
    const apiKeySection = document.querySelector('.api-key-item');
    if (apiKeySection) {
      apiKeySection.scrollIntoView({ behavior: 'smooth' });
    }
    toast(`Please add your ${platform} API key to enable integration`);
  };

  const fetchApiKeys = async () => {
    setIsLoadingApiKeys(true);
    try {
      // Try Firebase first if authenticated, fallback to API
      if (firestoreService.isAuthenticated()) {
        try {
          const data = await firestoreService.getApiKeys();
          setApiKeys(data);
        } catch (firebaseError) {
          console.log('Firebase error, using API fallback');
          const response = await getApiKeys();
          setApiKeys(response.apiKeys || { instagram: '', youtube: '', linkedin: '' });
        }
      } else {
        console.log('User not authenticated, using API fallback');
        const response = await getApiKeys();
        setApiKeys(response.apiKeys || { instagram: '', youtube: '', linkedin: '' });
      }
    } catch (error) {
      console.error('Error fetching API keys:', error);
      // Set default empty values on error
      setApiKeys({ instagram: '', youtube: '', linkedin: '' });
    } finally {
      setIsLoadingApiKeys(false);
    }
  };

  const handleApiKeyChange = (platform, value) => {
    const nextKeys = {
      ...apiKeys,
      [platform]: value
    };
    setApiKeys(nextKeys);

    // Clear error when user starts typing
    if (apiKeyErrors[platform]) {
      setApiKeyErrors(prev => ({
        ...prev,
        [platform]: null
      }));
    }

    // Auto-persist all platform keys to Firestore (debounced) so they survive refresh
    if (firestoreService.isAuthenticated()) {
      if (youtubeAutoSaveTimerRef.current) {
        clearTimeout(youtubeAutoSaveTimerRef.current);
      }
      youtubeAutoSaveTimerRef.current = setTimeout(async () => {
        try {
          await firestoreService.updateApiKeys(nextKeys);
          // silent success; no toast to avoid noise while typing
        } catch (e) {
          // ignore; user can press Save as fallback
        }
      }, 800);
    }
  };

  const validateApiKeys = () => {
    const validation = validateAllApiKeys(apiKeys);
    setApiKeyErrors(validation.errors);
    return validation.isValid;
  };

  const handleSaveApiKeys = async () => {
    if (!validateApiKeys()) {
      toast.error('Please fix validation errors before saving');
      return;
    }

    setIsSavingApiKeys(true);
    try {
      // Try Firestore first if authenticated, fallback to API
      if (firestoreService.isAuthenticated()) {
        try {
          await firestoreService.updateApiKeys(apiKeys);
          toast.success('API keys saved successfully to your account');
        } catch (firestoreError) {
          console.log('Firestore error, using API fallback');
          await updateApiKeys(apiKeys);
          toast.success('API keys saved successfully');
        }
      } else {
        console.log('User not authenticated, using API fallback');
        await updateApiKeys(apiKeys);
        toast.success('API keys saved successfully');
      }
    } catch (error) {
      console.error('Error saving API keys:', error);
      toast.error('Failed to save API keys');
    } finally {
      setIsSavingApiKeys(false);
    }
  };

  const handleTestApiKey = async (platform) => {
    const key = apiKeys[platform];
    if (!key) {
      toast.error('Please enter an API key to test');
      return;
    }

    const validation = validateApiKey(platform, key);
    if (!validation.isValid) {
      toast.error(validation.error);
      return;
    }

    setTestingKeys(prev => ({ ...prev, [platform]: true }));
    try {
      const result = await testApiKey(platform, key);
      if (result.success) {
        toast.success(result.message);
      } else {
        toast.error(result.message);
      }
    } catch (error) {
      console.error(`Error testing ${platform} API key:`, error);
      toast.error(`Failed to test ${platform} API key`);
    } finally {
      setTestingKeys(prev => ({ ...prev, [platform]: false }));
    }
  };

  const handleResetAllApiKeys = () => {
    setConfirmAction({
      type: 'reset',
      title: 'Reset All API Keys',
      message: 'This will permanently delete all your API keys. You will need to re-enter them to continue using platform integrations. Are you sure?',
      onConfirm: async () => {
        try {
          // Try Firestore first if authenticated, fallback to API
          if (firestoreService.isAuthenticated()) {
            try {
              await firestoreService.clearApiKeys();
              setApiKeys({ instagram: '', youtube: '', linkedin: '' });
              toast.success('All API keys have been reset from your account');
            } catch (firestoreError) {
              console.log('Firestore error, using API fallback');
              await resetAllApiKeys();
              setApiKeys({ instagram: '', youtube: '', linkedin: '' });
              toast.success('All API keys have been reset');
            }
          } else {
            console.log('User not authenticated, using API fallback');
            await resetAllApiKeys();
            setApiKeys({ instagram: '', youtube: '', linkedin: '' });
            toast.success('All API keys have been reset');
          }
        } catch (error) {
          console.error('Error resetting API keys:', error);
          toast.error('Failed to reset API keys');
        }
      }
    });
    setShowConfirmModal(true);
  };

  const toggleApiKeyVisibility = (platform) => {
    setApiKeyVisibility(prev => ({
      ...prev,
      [platform]: !prev[platform]
    }));
  };

  const SettingSection = ({ title, children, icon: Icon }) => (
    <div className={`setting-section ${isDarkMode ? 'dark' : ''}`}>
      <div className="setting-section-header">
        <Icon className="setting-section-icon" />
        <h3 className="setting-section-title">{title}</h3>
      </div>
      <div className="setting-section-content">
        {children}
      </div>
    </div>
  );

  const SettingItem = ({ label, children, description }) => (
    <div className="setting-item">
      <div className="setting-item-label">
        <label className="setting-label">{label}</label>
        {description && <p className="setting-description">{description}</p>}
      </div>
      <div className="setting-item-control">
        {children}
      </div>
    </div>
  );

  return (
    <div className={`settings-page ${isDarkMode ? 'dark' : ''}`}>
      <div className="settings-header">
        <h1>Settings</h1>
        <p>Manage your account preferences and platform connections</p>
      </div>

      <div className="settings-content">
        <SettingSection title="Profile Information" icon={FiUser}>
          <SettingItem 
            label="Display Name" 
            description="This is how your name appears on the dashboard"
          >
            {isEditing ? (
              <input
                type="text"
                name="displayName"
                value={formData.displayName}
                onChange={handleInputChange}
                className="setting-input"
                placeholder="Enter your display name"
              />
            ) : (
              <span className="setting-value">{formData.displayName || 'Not set'}</span>
            )}
          </SettingItem>

          <SettingItem 
            label="Email Address" 
            description="Your account email address"
          >
            <span className="setting-value">{formData.email}</span>
          </SettingItem>

          <SettingItem 
            label="Bio" 
            description="Tell us about yourself"
          >
            {isEditing ? (
              <textarea
                name="bio"
                value={formData.bio}
                onChange={handleInputChange}
                className="setting-textarea"
                placeholder="Write a short bio..."
                rows={3}
              />
            ) : (
              <span className="setting-value">{formData.bio || 'No bio added'}</span>
            )}
          </SettingItem>

          <SettingItem 
            label="Website" 
            description="Your personal or business website"
          >
            {isEditing ? (
              <input
                type="url"
                name="website"
                value={formData.website}
                onChange={handleInputChange}
                className="setting-input"
                placeholder="https://yourwebsite.com"
              />
            ) : (
              <span className="setting-value">{formData.website || 'Not set'}</span>
            )}
          </SettingItem>

          <SettingItem 
            label="Location" 
            description="Your current location"
          >
            {isEditing ? (
              <input
                type="text"
                name="location"
                value={formData.location}
                onChange={handleInputChange}
                className="setting-input"
                placeholder="City, Country"
              />
            ) : (
              <span className="setting-value">{formData.location || 'Not set'}</span>
            )}
          </SettingItem>

          <div className="setting-actions">
            {isEditing ? (
              <>
                <button className="setting-btn primary" onClick={handleSave}>
                  <FiSave />
                  Save Changes
                </button>
                <button className="setting-btn secondary" onClick={handleCancel}>
                  Cancel
                </button>
              </>
            ) : (
              <button className="setting-btn primary" onClick={() => setIsEditing(true)}>
                <FiEdit3 />
                Edit Profile
              </button>
            )}
          </div>
        </SettingSection>

        <SettingSection title="Appearance" icon={FiGlobe}>
          <SettingItem 
            label="Theme" 
            description="Choose your preferred theme"
          >
            <div className="theme-toggle-container">
              <button 
                className={`theme-option ${!isDarkMode ? 'active' : ''}`}
                onClick={() => !isDarkMode || toggleDarkMode()}
              >
                <FiEye />
                Light
              </button>
              <button 
                className={`theme-option ${isDarkMode ? 'active' : ''}`}
                onClick={() => isDarkMode || toggleDarkMode()}
              >
                <FiEyeOff />
                Dark
              </button>
            </div>
          </SettingItem>
        </SettingSection>

        <SettingSection title="Notifications" icon={FiBell}>
          <SettingItem 
            label="Email Notifications" 
            description="Receive updates via email"
          >
            <label className="toggle-switch">
              <input type="checkbox" defaultChecked />
              <span className="toggle-slider"></span>
            </label>
          </SettingItem>

          <SettingItem 
            label="Push Notifications" 
            description="Receive browser notifications"
          >
            <label className="toggle-switch">
              <input type="checkbox" defaultChecked />
              <span className="toggle-slider"></span>
            </label>
          </SettingItem>

          <SettingItem 
            label="Weekly Reports" 
            description="Get weekly analytics summaries"
          >
            <label className="toggle-switch">
              <input type="checkbox" defaultChecked />
              <span className="toggle-slider"></span>
            </label>
          </SettingItem>
        </SettingSection>

        <SettingSection title="Platform Connections" icon={FiShield}>
          {['instagram', 'youtube', 'linkedin'].map(platform => {
            const isEnabled = platformStatuses[platform];
            const hasApiKey = apiKeys[platform] && apiKeys[platform].trim();
            const lastSynced = platformLastSynced[platform];
            const platformIcon = platform === 'instagram' ? '📷' : platform === 'youtube' ? '📺' : '💼';
            
            return (
              <div key={platform} className="platform-connection-item">
                <div className="platform-connection-header">
                  <div className="platform-connection-info">
                    <div className="platform-connection-title">
                      <span className="platform-icon">{platformIcon}</span>
                      <h4 className="platform-name">
                        {platform.charAt(0).toUpperCase() + platform.slice(1)}
                      </h4>
                      <span className={`platform-status-badge ${isEnabled ? 'enabled' : 'disabled'}`}>
                        {isEnabled ? 'Connected' : 'Not Connected'}
                      </span>
                    </div>
                    <p className="platform-connection-description">
                      {isEnabled 
                        ? 'Real-time data fetching and cross-platform comparisons enabled'
                        : 'Connect your account to enable data integration and analytics'
                      }
                    </p>
                    {lastSynced && (
                      <p className="platform-last-synced">
                        Last synced: {new Date(lastSynced).toLocaleString()}
                      </p>
                    )}
                  </div>
                  
                  <div className="platform-connection-controls">
                    <button 
                      className="platform-manage-btn"
                      onClick={() => {
                        // Scroll to API key section
                        const apiKeySection = document.querySelector('.api-key-item');
                        if (apiKeySection) {
                          apiKeySection.scrollIntoView({ behavior: 'smooth' });
                        }
                        toast(`Please add your ${platform} API key to enable integration`);
                      }}
                    >
                      <FiRefreshCw />
                      Manage
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
          
          <div className="platform-connections-footer">
            <div className="platform-connections-info">
              <p className="platform-connections-note">
                <FiHelpCircle className="info-icon" />
                Add your API keys below to connect platforms and enable real-time data fetching.
              </p>
            </div>
          </div>
        </SettingSection>

        <SettingSection title="API Key Management" icon={FiKey}>
          <div className="api-keys-header">
            <p className="api-keys-description">
              Manage your platform API keys to enable data integration. Keep your keys secure and never share them.
            </p>
            <div className="api-keys-help">
              <button 
                className="help-btn"
                onClick={() => {
                  const helpText = "API keys allow secure access to platform data. Store them safely and never expose them in public code or URLs.";
                  toast(helpText, { duration: 5000 });
                }}
              >
                <FiHelpCircle />
                Security Tips
              </button>
            </div>
          </div>

          {['instagram', 'youtube', 'linkedin'].map(platform => {
                const instructions = getApiKeyInstructions(platform);
                const isVisible = apiKeyVisibility[platform];
                const hasError = apiKeyErrors[platform];
                const isTesting = testingKeys[platform];
                const currentKey = apiKeys[platform];

                return (
                  <div key={platform} className="api-key-item">
                    <div className="api-key-header">
                      <div className="api-key-info">
                        <h4 className="api-key-title">
                          {instructions?.title || `${platform.charAt(0).toUpperCase() + platform.slice(1)} API Key`}
                        </h4>
                        <p className="api-key-description">
                          {instructions?.steps[0] || `Enter your ${platform} API key`}
                        </p>
                      </div>
                      <div className="api-key-actions">
                        <button 
                          className="api-key-btn secondary"
                          onClick={() => {
                            if (instructions?.helpUrl) {
                              window.open(instructions.helpUrl, '_blank');
                            }
                          }}
                          disabled={!instructions?.helpUrl}
                        >
                          <FiExternalLink />
                          Get Key
                        </button>
                      </div>
                    </div>

                    <div className="api-key-input-container">
                      <div className="api-key-input-wrapper">
                        <input
                          type={isVisible ? 'text' : 'password'}
                          value={currentKey}
                          onChange={(e) => handleApiKeyChange(platform, e.target.value)}
                          placeholder={`Enter your ${platform} API key`}
                          className={`api-key-input ${hasError ? 'error' : ''}`}
                          aria-label={`${platform} API key`}
                        />
                        <button
                          type="button"
                          className="api-key-visibility-btn"
                          onClick={() => toggleApiKeyVisibility(platform)}
                          aria-label={isVisible ? 'Hide API key' : 'Show API key'}
                        >
                          {isVisible ? <FiEyeOff /> : <FiEye />}
                        </button>
                      </div>
                      
                      <div className="api-key-actions-inline">
                        <button
                          className="api-key-btn primary"
                          onClick={() => handleTestApiKey(platform)}
                          disabled={!currentKey || isTesting}
                        >
                          {isTesting ? (
                            <>
                              <div className="loading-spinner small"></div>
                              Testing...
                            </>
                          ) : (
                            <>
                              <FiCheck />
                              Test Key
                            </>
                          )}
                        </button>
                      </div>
                    </div>

                    {hasError && (
                      <div className="api-key-error">
                        <FiX className="error-icon" />
                        <span>{hasError}</span>
                      </div>
                    )}

                    {currentKey && !hasError && (
                      <div className="api-key-success">
                        <FiCheck className="success-icon" />
                        <span>Key format is valid</span>
                      </div>
                    )}
                  </div>
                );
              })}

              <div className="api-keys-footer">
                <div className="api-keys-actions">
                  <button
                    className="setting-btn danger"
                    onClick={handleResetAllApiKeys}
                    disabled={!Object.values(apiKeys).some(key => key)}
                  >
                    <FiTrash2 />
                    Reset All Keys
                  </button>
                  <button
                    className="setting-btn primary"
                    onClick={handleSaveApiKeys}
                    disabled={isSavingApiKeys || Object.values(apiKeyErrors).some(error => error)}
                  >
                    {isSavingApiKeys ? (
                      <>
                        <div className="loading-spinner small"></div>
                        Saving...
                      </>
                    ) : (
                      <>
                        <FiSave />
                        Save Changes
                      </>
                    )}
                  </button>
                </div>
              </div>
        </SettingSection>

        <SettingSection title="Data & Privacy" icon={FiShield}>
          <SettingItem 
            label="Export Data" 
            description="Download your analytics data"
          >
            <button className="setting-btn secondary">
              <FiDownload />
              Export Data
            </button>
          </SettingItem>

          <SettingItem 
            label="Delete Account" 
            description="Permanently delete your account and all data"
          >
            <button className="setting-btn danger">
              <FiTrash2 />
              Delete Account
            </button>
          </SettingItem>
        </SettingSection>
      </div>

      <ConfirmationModal
        isOpen={showConfirmModal}
        onClose={() => {
          setShowConfirmModal(false);
          setConfirmAction(null);
        }}
        onConfirm={() => {
          if (confirmAction?.onConfirm) {
            confirmAction.onConfirm();
          }
          setShowConfirmModal(false);
          setConfirmAction(null);
        }}
        title={confirmAction?.title || 'Confirm Action'}
        message={confirmAction?.message || 'Are you sure?'}
        confirmText="Confirm"
        cancelText="Cancel"
        type={confirmAction?.type === 'reset' ? 'danger' : 'warning'}
        isLoading={false}
      />
    </div>
  );
};

export default Settings;
