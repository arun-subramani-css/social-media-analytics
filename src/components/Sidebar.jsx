import React, { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import { 
  FiHome, 
  FiInstagram, 
  FiYoutube, 
  FiLinkedin, 
  FiSettings, 
  FiSun, 
  FiMoon,
  FiChevronLeft,
  FiChevronRight
} from 'react-icons/fi';
import './Sidebar.css';

const Sidebar = () => {
  const { isDarkMode, toggleDarkMode } = useTheme();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const location = useLocation();

  const navigationItems = [
    { path: '/', icon: FiHome, label: 'Dashboard' },
    { path: '/instagram', icon: FiInstagram, label: 'Instagram' },
    { path: '/youtube', icon: FiYoutube, label: 'YouTube' },
    { path: '/linkedin', icon: FiLinkedin, label: 'LinkedIn' }
  ];

  const isActive = (path) => {
    if (path === '/') {
      return location.pathname === '/';
    }
    return location.pathname.startsWith(path);
  };

  return (
    <aside className={`sidebar ${isCollapsed ? 'collapsed' : ''} ${isDarkMode ? 'dark' : ''}`}>
      <div className="sidebar-header">
        {!isCollapsed && (
          <h2 className="sidebar-title">Analytics</h2>
        )}
        <button 
          className="collapse-btn"
          onClick={() => setIsCollapsed(!isCollapsed)}
          aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {isCollapsed ? <FiChevronRight /> : <FiChevronLeft />}
        </button>
      </div>

      <nav className="sidebar-nav">
        <ul className="nav-list">
          {navigationItems.map((item) => {
            const Icon = item.icon;
            return (
              <li key={item.path} className="nav-item">
                <NavLink
                  to={item.path}
                  className={({ isActive: active }) => 
                    `nav-link ${active ? 'active' : ''}`
                  }
                  title={isCollapsed ? item.label : ''}
                >
                  <Icon className="nav-icon" />
                  {!isCollapsed && <span className="nav-label">{item.label}</span>}
                </NavLink>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="sidebar-footer">
        <button 
          className="theme-toggle"
          onClick={toggleDarkMode}
          title={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {isDarkMode ? <FiSun /> : <FiMoon />}
          {!isCollapsed && (
            <span>{isDarkMode ? 'Light Mode' : 'Dark Mode'}</span>
          )}
        </button>
        
        <NavLink 
          to="/settings" 
          className={({ isActive }) => 
            `settings-link ${isActive ? 'active' : ''}`
          }
          title={isCollapsed ? 'Settings' : ''}
        >
          <FiSettings className="settings-icon" />
          {!isCollapsed && <span>Settings</span>}
        </NavLink>
      </div>
    </aside>
  );
};

export default Sidebar;
