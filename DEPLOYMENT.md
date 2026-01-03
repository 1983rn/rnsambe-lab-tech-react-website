# RN_LAB_TECH Platform - Render Deployment Guide

## Quick Deploy to Render

### 1. Connect Repository
- Go to [Render Dashboard](https://dashboard.render.com)
- Click "New +" → "Web Service"
- Connect your GitHub repository

### 2. Configure Build Settings
- **Build Command**: `npm install && npm run build`
- **Start Command**: `npx serve -s build -l $PORT`
- **Environment**: Node
- **Plan**: Free

### 3. Environment Variables
Add these in Render dashboard:
```
NODE_ENV=production
REACT_APP_DEVELOPER_EMAIL=juniornsambe@yahoo.com
REACT_APP_DEVELOPER_PASSWORD=blessings19831983/
```

### 4. Deploy
- Click "Create Web Service"
- Render will automatically build and deploy

## Default Login Credentials

### Developer Access
- URL: `https://your-app.onrender.com/dev-access-portal`
- Username: `juniornsambe@yahoo.com`
- Password: `blessings19831983/`

### School Access (Pre-configured)
- Username: `NANJATICDSS`
- Password: `1994`
- School: NANJATI COMMUNITY DAY SECONDARY SCHOOL

## Features Available After Deployment
- ✅ Cross-browser compatibility
- ✅ Automatic credential initialization
- ✅ School registration and approval system
- ✅ Application subscription management
- ✅ Developer dashboard with full controls
- ✅ Secure developer access via hidden URL

## Support
Contact: robertnsambe@gmail.com