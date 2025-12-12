# Firestore Setup Guide for Social Media Analytics Dashboard

## Overview
This guide explains how to set up Firestore for storing user API keys and settings in the Social Media Analytics Dashboard.

## 1. Enable Firestore in Firebase Console

### Create Firestore Database
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project: `social-media-analytics-737fd`
3. Go to "Firestore Database" in the left sidebar
4. Click "Create database"
5. Choose "Start in production mode" (we'll add security rules later)
6. Select a location (choose closest to your users)
7. Click "Done"

## 2. Apply Security Rules

### Copy Security Rules
1. Go to "Firestore Database" > "Rules" tab
2. Replace the default rules with the content from `firestore-security-rules.rules`
3. Click "Publish"

### Key Security Features
- **User isolation**: Users can only access their own data (`request.auth.uid == userId`)
- **Data validation**: Ensures proper structure for API keys, platform statuses, and profiles
- **Read-only analytics**: Users can read analytics but not write
- **Admin-only system settings**: Only admin users can access system settings

## 3. Database Schema

### User Document Structure
```
users/{userId}
├── uid: string (user's Firebase UID)
├── email: string (user's email)
├── displayName: string (user's display name)
├── photoURL: string (user's profile photo)
├── createdAt: string (ISO timestamp)
├── lastUpdated: string (ISO timestamp)
├── apiKeys: {
│   ├── instagram: string
│   ├── youtube: string
│   └── linkedin: string
│   }
├── platformStatuses: {
│   ├── instagram: boolean
│   ├── youtube: boolean
│   └── linkedin: boolean
│   }
└── profile: {
    ├── displayName: string
    ├── email: string
    ├── bio: string
    ├── website: string
    └── location: string
    }
```

## 4. Frontend Integration

### Firestore Service
The `firestoreService.js` provides methods for:
- **API Key Management**: `getApiKeys()`, `updateApiKeys()`, `clearApiKeys()`
- **Platform Status**: `getPlatformStatuses()`, `updatePlatformStatuses()`
- **User Profile**: `getUserProfile()`, `updateUserProfile()`
- **Real-time Updates**: `subscribeToUserData()`

### Authentication Flow
1. User signs in with Google
2. Firestore service checks if user document exists
3. If not, creates user document with default values
4. Sets up real-time listener for user data
5. API keys and settings sync automatically

## 5. Testing the Setup

### Test User Document Creation
1. Sign in with Google in the app
2. Go to Settings page
3. Check Firestore Console - you should see a new user document
4. Verify the document structure matches the schema

### Test API Key Storage
1. Enter API keys in the Settings page
2. Click "Save Changes"
3. Check Firestore Console - API keys should be stored in the user document
4. Sign out and sign back in - API keys should persist

### Test Real-time Updates
1. Open the app in two browser tabs
2. Change API keys in one tab
3. Verify changes appear in the other tab immediately

## 6. Security Best Practices

### Data Protection
- **API keys are encrypted** in transit and at rest
- **User isolation** prevents cross-user data access
- **Input validation** ensures data integrity
- **Audit logging** tracks all data changes

### Access Control
- **Authentication required** for all operations
- **User-specific data** only accessible by the owner
- **Admin privileges** for system-wide operations
- **Rate limiting** prevents abuse

## 7. Production Deployment

### Security Checklist
- [ ] Firestore security rules are applied
- [ ] User authentication is working
- [ ] API keys are properly encrypted
- [ ] Real-time listeners are cleaned up
- [ ] Error handling is comprehensive

### Monitoring
- Set up Firestore monitoring and alerts
- Monitor database usage and costs
- Track authentication events
- Monitor security rule violations

## 8. Troubleshooting

### Common Issues

#### "Permission denied" errors
- Check if user is authenticated
- Verify security rules are correct
- Ensure user is accessing their own data

#### Real-time updates not working
- Check if Firestore listeners are properly set up
- Verify cleanup functions are called
- Check browser console for errors

#### API keys not persisting
- Verify Firestore write permissions
- Check if user document exists
- Ensure proper error handling

#### Document structure errors
- Verify data matches the expected schema
- Check validation functions in security rules
- Ensure all required fields are present

## 9. Migration from API

### Data Migration
If migrating from the API backend:
1. Export existing user data
2. Transform data to Firestore schema
3. Import using Firestore Admin SDK
4. Verify data integrity
5. Update frontend to use Firestore

### Rollback Plan
- Keep API backend running during migration
- Implement feature flags to switch between storage
- Monitor error rates and performance
- Have rollback procedure documented

## 10. Performance Optimization

### Firestore Optimization
- Use Firestore indexes for complex queries
- Implement pagination for large datasets
- Cache frequently accessed data
- Monitor database usage and costs

### Real-time Optimization
- Limit real-time listeners to necessary data
- Implement proper cleanup of listeners
- Use Firestore offline persistence
- Optimize data structure for real-time updates

## Support

For issues or questions:
1. Check Firebase Console for errors
2. Review browser console for client-side errors
3. Check Firestore security rules
4. Consult Firebase documentation
5. Review security rules for permission issues
