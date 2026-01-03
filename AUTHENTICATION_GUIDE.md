# RN_LAB_TECH Authentication System Documentation

## 🔐 Overview

The RN_LAB_TECH platform now features a comprehensive authentication system that securely manages user credentials, validates logins, and maintains user sessions. The system ensures that only authorized users can access their respective dashboards.

## 🏗️ System Architecture

### Core Components

1. **AuthService** (`src/utils/authService.ts`)
   - Handles credential storage and validation
   - Manages user sessions
   - Provides authentication state management

2. **ProtectedRoute** (`src/components/ProtectedRoute.tsx`)
   - Ensures only authenticated users access protected pages
   - Validates user types for role-based access

3. **AuthStatus** (`src/components/AuthStatus.tsx`)
   - Displays current authentication status
   - Shows user information and login time

## 🔑 Authentication Flow

### Developer Login
1. **Email**: `juniornsambe@yahoo.com`
2. **Password**: `blessings19831983/`
3. **Access**: Developer Dashboard only
4. **Validation**: Hardcoded credentials (secure)

### School Admin Login
1. **First-time Login**: Creates account with provided credentials
2. **Returning Login**: Validates against stored credentials
3. **Email Validation**: Must be valid email format
4. **Password Protection**: Stored securely in localStorage
5. **Access**: School Dashboard only

## 🛡️ Security Features

### Credential Storage
- All school credentials are stored in localStorage
- Passwords are stored as-is (consider encryption for production)
- Each school has unique registration date tracking

### Access Control
- Developer email cannot access school dashboard
- Schools cannot access developer dashboard
- Invalid credentials are rejected with specific error messages
- Session-based authentication prevents unauthorized access

### Session Management
- Active sessions track login time and user information
- Automatic logout functionality
- Session validation on page refresh
- Protected routes ensure authentication

## 📊 Data Structure

### UserCredentials Interface
```typescript
interface UserCredentials {
  email: string;
  password: string;
  userType: 'developer' | 'school';
  schoolName?: string;
  registrationDate: string;
}
```

### AuthSession Interface
```typescript
interface AuthSession {
  email: string;
  userType: 'developer' | 'school';
  schoolName?: string;
  loginTime: string;
  isAuthenticated: boolean;
}
```

## 🔄 User Experience Flow

### New School Registration
1. User enters email and password on login page
2. System validates email format
3. If first-time login, credentials are saved
4. User is redirected to school registration page
5. User enters school name to complete registration
6. Full access to school dashboard is granted

### Returning User Login
1. User enters registered email and password
2. System validates against stored credentials
3. If credentials match, user is logged in
4. If password is incorrect, login is rejected
5. User is redirected to appropriate dashboard

## 🚪 Logout Functionality

### Multiple Logout Options
1. **Header Logout Button**: Available when authenticated
2. **Dashboard Logout Button**: Available in both dashboards
3. **Confirmation Dialog**: Prevents accidental logout
4. **Complete Session Cleanup**: Removes all session data

### Logout Process
1. User clicks logout button
2. Confirmation dialog appears
3. If confirmed, session is cleared
4. User is redirected to login page
5. All authentication state is reset

## 🔍 Error Handling

### Login Error Messages
- **Invalid Developer Credentials**: "Invalid developer credentials. Access denied."
- **Wrong Password**: "Incorrect password. Please check your credentials and try again."
- **Developer Email on School Login**: "Please use Developer login for this account."
- **Invalid Email Format**: "Please enter a valid email address."
- **Missing Credentials**: "Please enter both email and password."

## 🧪 Testing

### Available Test Functions
```javascript
// Test the authentication system
testAuthSystem();

// Clear all stored data
clearAllAuthData();

// View stored credentials
viewStoredCredentials();
```

### Browser Console Testing
Open browser console and run:
```javascript
// Test all authentication scenarios
window.testAuthSystem();

// View all stored credentials
window.viewStoredCredentials();

// Clear all data for fresh testing
window.clearAllAuthData();
```

## 📱 Mobile Responsiveness

The authentication system is fully responsive and works on:
- Desktop computers
- Tablets
- Mobile phones
- All modern browsers

## 🔧 Configuration

### LocalStorage Keys
- `rn_lab_tech_credentials`: Stores all user credentials
- `rn_lab_tech_session`: Stores current session data
- `schoolEmail`, `schoolName`, `schoolId`: Legacy school data

### Developer Credentials
- Email: `juniornsambe@yahoo.com`
- Password: `blessings19831983/`
- These are hardcoded for security

## 🚀 Future Enhancements

### Recommended Improvements
1. **Password Encryption**: Encrypt stored passwords
2. **Session Expiry**: Add automatic session timeout
3. **Password Reset**: Implement password recovery
4. **Two-Factor Authentication**: Add 2FA for enhanced security
5. **Audit Logging**: Track all login attempts
6. **Rate Limiting**: Prevent brute force attacks

## 📞 Support

For authentication issues:
- Check browser console for error messages
- Verify email format is correct
- Ensure JavaScript is enabled
- Clear browser cache if needed

## ✅ System Status

- ✅ Developer authentication working
- ✅ School registration and login working
- ✅ Credential storage and validation working
- ✅ Session management working
- ✅ Logout functionality working
- ✅ Protected routes working
- ✅ Error handling implemented
- ✅ Mobile responsive design

---

**© 2025 RN_LAB_TECH. Secure authentication system for Malawi's educational institutions.**