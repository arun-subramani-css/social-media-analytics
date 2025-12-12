import React, { useState, useMemo, useEffect } from 'react';
import { useTheme } from '../context/ThemeContext';
import { fetchYoutubeChannelStats, fetchYoutubeRecentVideoStats } from '../services/api';
import firestoreService from '../services/firestoreService';
import { 
  FiChevronLeft, 
  FiChevronRight, 
  FiInstagram, 
  FiYoutube, 
  FiLinkedin,
  FiCalendar,
  FiTrendingUp,
  FiX,
  FiClock,
  FiHeart,
  FiEye,
  FiMessageCircle,
  FiRefreshCw
} from 'react-icons/fi';
import './PostsCalendar.css';

const PostsCalendar = ({ analyticsData, dateRange }) => {
  const { isDarkMode } = useTheme();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDay, setSelectedDay] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [realYoutubeData, setRealYoutubeData] = useState(null);
  const [isLoadingYoutube, setIsLoadingYoutube] = useState(false);

  // Fetch real YouTube data
  useEffect(() => {
    const fetchRealYoutubeData = async () => {
      try {
        if (firestoreService.isAuthenticated()) {
          const apiKeys = await firestoreService.getApiKeys();
          const ytKey = apiKeys?.youtube;
          
          if (ytKey) {
            setIsLoadingYoutube(true);
            console.log('PostsCalendar - Fetching real YouTube data for calendar...');
            
            // Get date range for the last 90 days to capture more videos
            const endDate = new Date();
            const startDate = new Date();
            startDate.setDate(startDate.getDate() - 90);
            
            const channelStats = await fetchYoutubeChannelStats(ytKey, 'UCsudmEHUmtLkIcQRB-qL1dg');
            const videoStats = await fetchYoutubeRecentVideoStats(ytKey, 'UCsudmEHUmtLkIcQRB-qL1dg', startDate, endDate);
            
            console.log('PostsCalendar - Real YouTube data fetched:', { channelStats, videoStats });
            
            setRealYoutubeData({
              channelStats,
              videoStats,
              videos: videoStats.items || []
            });
          }
        }
      } catch (error) {
        console.error('PostsCalendar - Error fetching real YouTube data:', error);
      } finally {
        setIsLoadingYoutube(false);
      }
    };

    fetchRealYoutubeData();
  }, []);

  // Generate posts data for the calendar
  const postsData = useMemo(() => {
    const posts = [];
    const today = new Date();
    
    // Generate posts data for the last 30 days
    for (let i = 0; i < 30; i++) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      
      const dayPosts = [];
      
      // Instagram posts (1-3 posts per day) - Mock data
      const instagramCount = Math.floor(Math.random() * 3) + 1;
      for (let j = 0; j < instagramCount; j++) {
        const postTypes = ['Photo', 'Story', 'Reel'];
        const postType = postTypes[Math.floor(Math.random() * postTypes.length)];
        dayPosts.push({
          id: `instagram-${i}-${j}`,
          platform: 'instagram',
          type: 'post',
          title: `${postType} Post ${j + 1}`,
          content: `Beautiful ${postType.toLowerCase()} shared with my followers`,
          time: `${Math.floor(Math.random() * 12) + 1}:${Math.floor(Math.random() * 60).toString().padStart(2, '0')} ${Math.random() > 0.5 ? 'AM' : 'PM'}`,
          likes: Math.floor(Math.random() * 1000) + 100,
          comments: Math.floor(Math.random() * 100) + 10,
          views: Math.floor(Math.random() * 5000) + 500
        });
      }
      
      // YouTube videos - Use real data if available
      if (realYoutubeData?.videos && realYoutubeData.videos.length > 0) {
        // Check if any real YouTube videos were uploaded on this date
        const dateStr = date.toISOString().split('T')[0];
        const videosOnThisDate = realYoutubeData.videos.filter(video => {
          if (video.publishedAt) {
            const videoDate = new Date(video.publishedAt);
            const videoDateStr = videoDate.toISOString().split('T')[0];
            return videoDateStr === dateStr;
          }
          return false;
        });

        // Add real YouTube videos uploaded on this date
        videosOnThisDate.forEach((video, videoIndex) => {
          const publishedDate = new Date(video.publishedAt);
          const timeStr = publishedDate.toLocaleTimeString('en-US', { 
            hour: 'numeric', 
            minute: '2-digit',
            hour12: true 
          });
          
          dayPosts.push({
            id: `youtube-real-${video.id}`,
            platform: 'youtube',
            type: 'video',
            title: video.title,
            content: `Real YouTube video: ${video.title}`,
            time: timeStr,
            likes: video.likes || 0,
            comments: video.comments || 0,
            views: video.views || 0,
            duration: video.duration || 'Unknown',
            publishedAt: video.publishedAt,
            isRealData: true
          });
        });
      }
      
      // LinkedIn posts (0-2 per day) - Mock data
      const linkedinCount = Math.floor(Math.random() * 3);
      for (let j = 0; j < linkedinCount; j++) {
        const postTypes = ['Professional Update', 'Industry Insight', 'Career Tip'];
        const postType = postTypes[Math.floor(Math.random() * postTypes.length)];
        dayPosts.push({
          id: `linkedin-${i}-${j}`,
          platform: 'linkedin',
          type: 'post',
          title: postType,
          content: `Sharing insights about ${postType.toLowerCase()} in my industry`,
          time: `${Math.floor(Math.random() * 12) + 1}:${Math.floor(Math.random() * 60).toString().padStart(2, '0')} ${Math.random() > 0.5 ? 'AM' : 'PM'}`,
          likes: Math.floor(Math.random() * 2000) + 200,
          comments: Math.floor(Math.random() * 150) + 15,
          views: Math.floor(Math.random() * 8000) + 800
        });
      }
      
      if (dayPosts.length > 0) {
        posts.push({
          date: date.toISOString().split('T')[0],
          posts: dayPosts
        });
      }
    }
    
    return posts;
  }, [analyticsData, realYoutubeData]);

  // Get calendar days for current month
  const calendarDays = useMemo(() => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startDate = new Date(firstDay);
    startDate.setDate(startDate.getDate() - firstDay.getDay());
    
    const days = [];
    const current = new Date(startDate);
    
    for (let i = 0; i < 42; i++) {
      const dayData = {
        date: new Date(current),
        isCurrentMonth: current.getMonth() === month,
        isToday: current.toDateString() === new Date().toDateString(),
        posts: []
      };
      
      // Find posts for this date
      const dateStr = current.toISOString().split('T')[0];
      const dayPosts = postsData.find(p => p.date === dateStr);
      if (dayPosts) {
        dayData.posts = dayPosts.posts;
      }
      
      days.push(dayData);
      current.setDate(current.getDate() + 1);
    }
    
    return days;
  }, [currentDate, postsData]);

  const navigateMonth = (direction) => {
    setCurrentDate(prev => {
      const newDate = new Date(prev);
      newDate.setMonth(prev.getMonth() + direction);
      return newDate;
    });
  };

  const handleDayClick = (day) => {
    if (day.posts.length > 0) {
      setSelectedDay(day);
      setShowModal(true);
    }
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedDay(null);
  };

  const getPlatformIcon = (platform) => {
    switch (platform) {
      case 'instagram': return <FiInstagram />;
      case 'youtube': return <FiYoutube />;
      case 'linkedin': return <FiLinkedin />;
      default: return null;
    }
  };

  const getPlatformColor = (platform) => {
    switch (platform) {
      case 'instagram': return '#E4405F';
      case 'youtube': return '#FF0000';
      case 'linkedin': return '#0077B5';
      default: return '#6B7280';
    }
  };

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  return (
    <div className={`posts-calendar ${isDarkMode ? 'dark' : ''}`}>
      <div className="calendar-header">
        <div className="calendar-title">
          <FiCalendar className="calendar-icon" />
          <h3>Posts Calendar</h3>
        </div>
        <div className="calendar-navigation">
          <button 
            className="nav-button"
            onClick={() => navigateMonth(-1)}
          >
            <FiChevronLeft />
          </button>
          <span className="month-year">
            {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
          </span>
          <button 
            className="nav-button"
            onClick={() => navigateMonth(1)}
          >
            <FiChevronRight />
          </button>
        </div>
      </div>

      <div className="calendar-grid">
        <div className="calendar-weekdays">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
            <div key={day} className="weekday">{day}</div>
          ))}
        </div>
        
        <div className="calendar-days">
          {calendarDays.map((day, index) => (
            <div 
              key={index} 
              className={`calendar-day ${!day.isCurrentMonth ? 'other-month' : ''} ${day.isToday ? 'today' : ''} ${day.posts.length > 0 ? 'has-posts' : ''}`}
              onClick={() => handleDayClick(day)}
            >
              <div className="day-number">{day.date.getDate()}</div>
              {day.posts.length > 0 && (
                <div className="day-posts">
                  {day.posts.slice(0, 3).map((post, postIndex) => (
                    <div 
                      key={post.id}
                      className="post-indicator"
                      style={{ backgroundColor: getPlatformColor(post.platform) }}
                      title={`${post.platform} ${post.type} at ${post.time}`}
                    >
                      {getPlatformIcon(post.platform)}
                    </div>
                  ))}
                  {day.posts.length > 3 && (
                    <div className="more-posts">+{day.posts.length - 3}</div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="calendar-legend">
        <div className="legend-title">
          <FiTrendingUp className="legend-icon" />
          <span>Platform Activity</span>
          {isLoadingYoutube && (
            <span className="loading-indicator">
              <FiRefreshCw className="spinning" />
              Loading YouTube data...
            </span>
          )}
        </div>
        <div className="legend-items">
          <div className="legend-item">
            <div className="legend-color" style={{ backgroundColor: '#E4405F' }}></div>
            <span>Instagram</span>
          </div>
          <div className="legend-item">
            <div className="legend-color" style={{ backgroundColor: '#FF0000' }}></div>
            <span>YouTube {realYoutubeData ? '(Real Data)' : '(Mock Data)'}</span>
          </div>
          <div className="legend-item">
            <div className="legend-color" style={{ backgroundColor: '#0077B5' }}></div>
            <span>LinkedIn</span>
          </div>
        </div>
      </div>

      {/* Posts Modal */}
      {showModal && selectedDay && (
        <div className="posts-modal-overlay" onClick={closeModal}>
          <div className="posts-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>
                Posts for {selectedDay.date.toLocaleDateString('en-US', { 
                  weekday: 'long', 
                  year: 'numeric', 
                  month: 'long', 
                  day: 'numeric' 
                })}
              </h3>
              <button className="modal-close" onClick={closeModal}>
                <FiX />
              </button>
            </div>
            
            <div className="modal-content">
              {selectedDay.posts.map((post) => (
                <div key={post.id} className="post-item">
                  <div className="post-header">
                    <div className="post-platform">
                      <div 
                        className="platform-icon"
                        style={{ backgroundColor: getPlatformColor(post.platform) }}
                      >
                        {getPlatformIcon(post.platform)}
                      </div>
                      <div className="platform-info">
                        <span className="platform-name">
                          {post.platform.charAt(0).toUpperCase() + post.platform.slice(1)}
                        </span>
                        <span className="post-type">{post.type}</span>
                      </div>
                    </div>
                    <div className="post-time">
                      <FiClock />
                      {post.time}
                    </div>
                  </div>
                  
                  <div className="post-content">
                    <h4 className="post-title">{post.title}</h4>
                    <p className="post-description">{post.content}</p>
                  </div>
                  
                  <div className="post-stats">
                    <div className="stat-item">
                      <FiHeart />
                      <span>{post.likes?.toLocaleString() || 0}</span>
                    </div>
                    <div className="stat-item">
                      <FiMessageCircle />
                      <span>{post.comments?.toLocaleString() || 0}</span>
                    </div>
                    <div className="stat-item">
                      <FiEye />
                      <span>{post.views?.toLocaleString() || 0}</span>
                    </div>
                    {post.duration && (
                      <div className="stat-item">
                        <FiClock />
                        <span>{post.duration}</span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PostsCalendar;
