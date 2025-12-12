# Firebase Setup Guide for Social Media Analytics Dashboard

## Overview
This guide explains how to set up Firebase for the Social Media Analytics Dashboard, including Realtime Database, Authentication, and security rules.

## 1. Firebase Project Setup

### Create Firebase Project
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Create a project"
3. Enter project name: `social-media-analytics-737fd`
4. Enable Google Analytics (optional)
5. Create project

### Enable Authentication
1. In Firebase Console, go to "Authentication" > "Sign-in method"
2. Enable "Email/Password" provider
3. Enable "Google" provider
4. Add authorized domains:
   - `localhost` (for development)
   - Your production domain

### Enable Realtime Database
1. Go to "Realtime Database" in Firebase Console
2. Click "Create Database"
3. Choose "Start in test mode" (we'll add security rules later)
4. Select a location (choose closest to your users)
5. Note the database URL: `https://social-media-analytics-737fd-default-rtdb.firebaseio.com/`

## 2. Security Rules Configuration

### Apply Security Rules
1. Go to "Realtime Database" > "Rules"
2. Replace the default rules with the content from `firebase-security-rules.json`
3. Click "Publish"

### Key Security Features
- Users can only access their own data (`auth.uid == $uid`)
- API keys are protected and only accessible by the owner
- Platform statuses are validated as boolean values
- Analytics data is read-only for users
- System settings require admin privileges

## 3. Database Schema

### User Data Structure
```
users/
  {uid}/
    profile/
      displayName: string
      email: string
      bio: string
      website: string
      location: string
      createdAt: timestamp
      updatedAt: timestamp
    
    settings/
      apiKeys/
        instagram: string
        youtube: string
        linkedin: string
      
      platformStatus/
        instagram: boolean
        youtube: boolean
        linkedin: boolean
      
      lastSynced/
        {timestamp}: timestamp
    
    connections/
      instagram/
        connectedAt: timestamp
        status: string
      youtube/
        connectedAt: timestamp
        status: string
      linkedin/
        connectedAt: timestamp
        status: string
    
    analytics/
      {platform}/
        followers: number
        likes: number
        views: number
        engagement: number
        growth: number
        chartData: object
```

## 4. Backend Configuration

### Firebase Admin SDK Setup
1. Go to "Project Settings" > "Service Accounts"
2. Click "Generate new private key"
3. Download the JSON file
4. Store it securely (never commit to version control)

### Environment Variables
Add to your `.env` file:
```
FIREBASE_PROJECT_ID=social-media-analytics-737fd
FIREBASE_DATABASE_URL=https://social-media-analytics-737fd-default-rtdb.firebaseio.com/
FIREBASE_SERVICE_ACCOUNT_PATH=path/to/service-account-key.json
```

### Backend Server
Use the Firebase-based backend:
```bash
npm run backend-firebase
```

## 5. Frontend Configuration

### Firebase Config
The Firebase configuration is already set up in `src/services/firebase.js` with fallback values.

### Real-time Features
- Platform status changes update in real-time across all components
- API key changes are synchronized immediately
- Dashboard filters update automatically when platform statuses change

## 6. Testing the Setup

### Test Authentication
1. Start the frontend: `npm start`
2. Go to Settings page
3. Try toggling platform statuses
4. Verify changes persist after page refresh

### Test Real-time Updates
1. Open the app in two browser tabs
2. Change platform status in one tab
3. Verify the change appears in the other tab immediately

### Test Security Rules
1. Try accessing another user's data (should be denied)
2. Verify API keys are not exposed in network requests
3. Test that platform statuses are properly validated

## 7. Production Deployment

### Security Checklist
- [ ] Security rules are properly configured
- [ ] Service account key is stored securely
- [ ] Environment variables are set correctly
- [ ] Authorized domains include production URL
- [ ] API keys are encrypted in transit

### Monitoring
- Set up Firebase monitoring and alerts
- Monitor database usage and costs
- Track authentication events
- Monitor security rule violations

## 8. Troubleshooting

### Common Issues

#### Authentication Errors
- Check if Google provider is enabled
- Verify authorized domains include your domain
- Ensure Firebase config is correct

#### Database Permission Denied
- Check security rules
- Verify user is authenticated
- Ensure user is accessing their own data

#### Real-time Updates Not Working
- Check if Firebase listeners are properly set up
- Verify cleanup functions are called
- Check browser console for errors

#### API Key Validation Fails
- Verify API key format validation
- Check if platform-specific validation is working
- Ensure error handling is comprehensive

## 9. Migration from MongoDB

### Data Migration
If migrating from MongoDB:
1. Export existing user data
2. Transform data to Firebase schema
3. Import using Firebase Admin SDK
4. Verify data integrity
5. Update frontend to use Firebase

### Rollback Plan
- Keep MongoDB backup until migration is verified
- Implement feature flags to switch between databases
- Monitor error rates and performance
- Have rollback procedure documented

## 10. Performance Optimization

### Database Optimization
- Use Firebase indexes for complex queries
- Implement pagination for large datasets
- Cache frequently accessed data
- Monitor database usage and costs

### Real-time Optimization
- Limit real-time listeners to necessary data
- Implement proper cleanup of listeners
- Use Firebase offline persistence
- Optimize data structure for real-time updates

## Support

For issues or questions:
1. Check Firebase Console for errors
2. Review browser console for client-side errors
3. Check backend logs for server-side issues
4. Consult Firebase documentation
5. Review security rules for permission issues
