import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { 
  FiBell, 
  FiUser, 
  FiLogOut, 
  FiSettings, 
  FiChevronDown,
  FiRefreshCw
} from 'react-icons/fi';
import './Navbar.css';

const Navbar = () => {
  const { user, logout, userData } = useAuth();
  const { isDarkMode } = useTheme();
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [notifications] = useState([
    { id: 1, message: 'New follower on Instagram', time: '2 min ago', unread: true },
    { id: 2, message: 'YouTube video reached 1K views', time: '1 hour ago', unread: true },
    { id: 3, message: 'LinkedIn post engagement up 15%', time: '3 hours ago', unread: false }
  ]);
  
  const profileRef = useRef(null);
  const notificationsRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setIsProfileOpen(false);
      }
      if (notificationsRef.current && !notificationsRef.current.contains(event.target)) {
        setIsNotificationsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const unreadCount = notifications.filter(n => n.unread).length;

  const handleLogout = () => {
    logout();
    setIsProfileOpen(false);
  };

  return (
    <nav className={`navbar ${isDarkMode ? 'dark' : ''}`}>
      <div className="navbar-left">
        <h1 className="navbar-title">Social Media Analytics</h1>
      </div>

      <div className="navbar-right">
        <button 
          className="refresh-btn"
          onClick={() => window.location.reload()}
          title="Refresh data"
        >
          <FiRefreshCw />
        </button>

        <div className="notifications-container" ref={notificationsRef}>
          <button 
            className={`notifications-btn ${unreadCount > 0 ? 'has-notifications' : ''}`}
            onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
            title="Notifications"
          >
            <FiBell />
            {unreadCount > 0 && (
              <span className="notification-badge">{unreadCount}</span>
            )}
          </button>

          {isNotificationsOpen && (
            <div className="notifications-dropdown">
              <div className="notifications-header">
                <h3>Notifications</h3>
                <span className="notification-count">{unreadCount} new</span>
              </div>
              <div className="notifications-list">
                {notifications.map(notification => (
                  <div 
                    key={notification.id} 
                    className={`notification-item ${notification.unread ? 'unread' : ''}`}
                  >
                    <div className="notification-content">
                      <p className="notification-message">{notification.message}</p>
                      <span className="notification-time">{notification.time}</span>
                    </div>
                    {notification.unread && <div className="unread-indicator"></div>}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="profile-container" ref={profileRef}>
          <button 
            className="profile-btn"
            onClick={() => setIsProfileOpen(!isProfileOpen)}
          >
            <div className="profile-avatar">
              {user?.photoURL ? (
                <img src={user.photoURL} alt="Profile" />
              ) : (
                <FiUser />
              )}
            </div>
            <div className="profile-info">
              <span className="profile-name">
                {user?.displayName || user?.email || 'User'}
              </span>
              <span className="profile-email">{user?.email}</span>
            </div>
            <FiChevronDown className="profile-arrow" />
          </button>

          {isProfileOpen && (
            <div className="profile-dropdown">
              <div className="profile-dropdown-header">
                <div className="profile-dropdown-avatar">
                  {user?.photoURL ? (
                    <img src={user.photoURL} alt="Profile" />
                  ) : (
                    <FiUser />
                  )}
                </div>
                <div className="profile-dropdown-info">
                  <span className="profile-dropdown-name">
                    {user?.displayName || 'User'}
                  </span>
                  <span className="profile-dropdown-email">{user?.email}</span>
                </div>
              </div>
              
              <div className="profile-dropdown-menu">
                <button className="profile-dropdown-item">
                  <FiSettings />
                  <span>Settings</span>
                </button>
                <button className="profile-dropdown-item" onClick={handleLogout}>
                  <FiLogOut />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
