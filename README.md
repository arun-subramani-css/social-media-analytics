# Social Media Analytics Dashboard

A modern, responsive React-based dashboard for tracking social media performance across Instagram, YouTube, and LinkedIn platforms.

## Features

- 🔐 **Authentication**: Firebase Auth with Google and Email sign-in
- 📊 **Analytics**: Real-time metrics and interactive charts
- 🎨 **Modern UI**: Clean, minimalist design with dark mode support
- 📱 **Responsive**: Mobile-first design that works on all devices
- 🔄 **Real-time**: Live data updates and notifications
- 📈 **Charts**: Interactive line and bar charts using Chart.js
- 🎯 **Platform-specific**: Dedicated pages for each social media platform

## Tech Stack

- **Frontend**: React 18, React Router, Context API
- **Styling**: CSS Modules with CSS Variables
- **Charts**: Chart.js with react-chartjs-2
- **Authentication**: Firebase Auth
- **State Management**: React Context API
- **Icons**: React Icons (Feather Icons)
- **Date Handling**: date-fns, react-datepicker

## Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Firebase project
- MongoDB (for backend API)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd social-media-analytics-dashboard
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Setup**
   ```bash
   cp env.example .env
   ```
   
   Update the `.env` file with your Firebase configuration:
   ```env
   REACT_APP_FIREBASE_API_KEY=your_firebase_api_key
   REACT_APP_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
   REACT_APP_FIREBASE_PROJECT_ID=your_project_id
   REACT_APP_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
   REACT_APP_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
   REACT_APP_FIREBASE_APP_ID=your_app_id
   REACT_APP_API_URL=http://localhost:5000/api
   ```

4. **Start the development server**
   ```bash
   npm start
   ```

   The app will open at [http://localhost:3000](http://localhost:3000)

### Firebase Setup

1. Create a new Firebase project at [Firebase Console](https://console.firebase.google.com)
2. Enable Authentication and add Google and Email providers
3. Get your Firebase configuration from Project Settings
4. Update the `.env` file with your Firebase config

### Backend API Setup

The dashboard expects a backend API running on `http://localhost:5000/api` with the following endpoints:

- `POST /users` - Create user
- `GET /users/:uid` - Get user data
- `PUT /users/:uid` - Update user data
- `GET /analytics` - Get aggregated analytics
- `GET /analytics/:platform` - Get platform-specific analytics
- `POST /platforms/:platform/connect` - Connect platform
- `DELETE /platforms/:platform/disconnect` - Disconnect platform

## Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── Layout.jsx      # Main layout wrapper
│   ├── Sidebar.jsx     # Navigation sidebar
│   ├── Navbar.jsx      # Top navigation bar
│   ├── Chart.jsx       # Chart wrapper component
│   └── Calendar.jsx    # Date range picker
├── context/            # React Context providers
│   ├── AuthContext.js  # Authentication state
│   ├── ThemeContext.js # Dark mode state
│   └── AnalyticsContext.js # Analytics data state
├── pages/              # Page components
│   ├── Dashboard.jsx   # Main dashboard
│   ├── Instagram.jsx   # Instagram analytics
│   ├── YouTube.jsx     # YouTube analytics
│   ├── LinkedIn.jsx    # LinkedIn analytics
│   └── Login.jsx       # Authentication page
├── services/           # API and external services
│   ├── firebase.js     # Firebase configuration
│   └── api.js          # API client
├── styles/             # Global styles
│   └── index.css       # CSS variables and base styles
├── utils/              # Utility functions
│   └── chartUtils.js   # Chart configuration and helpers
└── App.js              # Main app component
```

## Key Components

### Dashboard
- Aggregated metrics across all platforms
- Interactive charts showing trends
- Platform performance summary
- Date range filtering

### Platform Pages
- Platform-specific metrics and charts
- Connection status and management
- Key insights and recommendations
- Individual platform analytics

### Authentication
- Google OAuth integration
- Email/password authentication
- User profile management
- Secure session handling

## Styling

The dashboard uses a modular CSS approach with CSS variables for theming:

- **Primary Color**: #06B6D4 (Cyan)
- **Dark Mode**: Automatic theme switching
- **Responsive**: Mobile-first design
- **Accessibility**: WCAG compliant color contrast

## Development

### Available Scripts

- `npm start` - Start development server
- `npm build` - Build for production
- `npm test` - Run tests
- `npm eject` - Eject from Create React App

### Code Style

- Use functional components with hooks
- Follow React best practices
- Use TypeScript interfaces for data structures
- Implement proper error boundaries
- Write accessible HTML

## Deployment

### Build for Production

```bash
npm run build
```

### Environment Variables

Make sure to set the following environment variables in your production environment:

- `REACT_APP_FIREBASE_API_KEY`
- `REACT_APP_FIREBASE_AUTH_DOMAIN`
- `REACT_APP_FIREBASE_PROJECT_ID`
- `REACT_APP_FIREBASE_STORAGE_BUCKET`
- `REACT_APP_FIREBASE_MESSAGING_SENDER_ID`
- `REACT_APP_FIREBASE_APP_ID`
- `REACT_APP_API_URL`

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For support and questions, please open an issue in the repository.
