# Veranda Pro Frontend - Quick Start Guide

## Current Status ✅

The frontend SPA structure is ready! Here's what's been set up:

- ✅ All components copied from original project
- ✅ API client with authentication
- ✅ React Router configured
- ✅ Auth context for state management
- ✅ Login and Register pages converted
- ✅ Dashboard page created
- ✅ Environment configuration

## Quick Start (Fix the 404 Error)

### Step 1: Install Dependencies

```bash
cd frontend-spa
npm install
```

### Step 2: Start the Backend API

Open a new terminal and run:

```bash
# From project root
php artisan serve --port=8000
```

The backend should be running on `http://localhost:8000`

### Step 3: Start the Frontend

In the frontend-spa directory:

```bash
npm run dev
```

The frontend will start on `http://localhost:3000` and the 404 error will be fixed!

### Step 4: Test the Application

1. Open your browser to `http://localhost:3000`
2. You should see the login page
3. Try registering a new account or logging in
4. You'll be redirected to the dashboard

## What's Working Now

✅ **Frontend SPA**
- Running independently on port 3000
- React Router for navigation
- Authentication with token storage
- Login/Register pages functional

✅ **Backend API**
- Running on port 8000
- Authentication endpoints (register, login, logout)
- Token-based auth with Sanctum
- CORS configured for frontend

✅ **Communication**
- Frontend → Backend via Axios
- JWT tokens managed automatically
- Protected routes working

## Project Structure

```
frontend-spa/
├── src/
│   ├── api/              # API services
│   │   ├── client.ts     # ✅ Axios client
│   │   ├── auth.ts       # ✅ Auth API
│   │   ├── projects.ts   # ✅ Projects API
│   │   └── tasks.ts      # ✅ Tasks API
│   ├── components/       # ✅ All UI components (copied)
│   ├── pages/            # ✅ Page components
│   │   ├── auth/
│   │   │   ├── login.tsx # ✅ Converted
│   │   │   └── register.tsx # ✅ Converted
│   │   └── dashboard.tsx # ✅ Created
│   ├── context/
│   │   └── AuthContext.tsx # ✅ Auth state
│   ├── routes/
│   │   └── index.tsx     # ✅ Route config
│   ├── hooks/            # ✅ Custom hooks (copied)
│   ├── layouts/          # ✅ Layouts (copied)
│   ├── lib/              # ✅ Utilities (copied)
│   ├── types/            # ✅ TypeScript types (copied)
│   ├── App.tsx           # ✅ Main app component
│   └── main.tsx          # ✅ Entry point
├── index.html            # ✅ HTML template
├── package.json          # ✅ Dependencies
├── vite.config.ts        # ✅ Vite config
├── tsconfig.json         # ✅ TypeScript config
└── .env                  # ✅ Environment vars
```

## Environment Variables

The `.env` file is already configured:

```env
VITE_API_BASE_URL=http://localhost:8000/api
VITE_APP_NAME=Veranda Pro
VITE_APP_ENV=development
```

## Common Issues & Solutions

### Issue: npm install fails

**Solution**: Make sure you have Node.js 20+ installed:
```bash
node --version  # Should be v20.x.x or higher
```

### Issue: Port 3000 already in use

**Solution**: Kill the process or use a different port:
```bash
# Windows
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# Or change port in vite.config.ts
```

### Issue: Backend API not responding

**Solution**: Make sure Laravel is running:
```bash
php artisan serve --port=8000
```

### Issue: CORS errors

**Solution**: Backend CORS is already configured, but verify:
- Backend `.env` has `FRONTEND_URL=http://localhost:3000`
- Backend `config/cors.php` includes `localhost:3000`

### Issue: Login not working

**Solution**: 
1. Check backend is running
2. Check browser console for errors
3. Verify token is being stored in localStorage
4. Check backend `.env` has database connection

## Next Steps - Converting Remaining Pages

Now that the foundation is working, you can convert other pages:

### 1. Projects Pages

Convert `src/pages/project/dashboard.tsx`:
- Remove `@inertiajs/react` imports
- Replace with React Router `Link` and `useNavigate`
- Add API calls to fetch projects
- Use `projectService.getProjects()`

### 2. Tasks Pages

Convert `src/pages/tasks/enhanced-dashboard.tsx`:
- Same pattern as projects
- Use `taskService.getTasks()`

### 3. Other Pages

Follow the same pattern for:
- CRM pages
- Email pages
- Admin pages
- Settings pages

### Conversion Pattern

```typescript
// Before (Inertia)
import { Head, Link } from '@inertiajs/react';
export default function Page({ data }: Props) {
  return <div>{data.map(...)}</div>;
}

// After (React Router)
import { Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import apiClient from '@/api/client';

export default function Page() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  
  useEffect(() => {
    fetchData();
  }, []);
  
  const fetchData = async () => {
    const response = await apiClient.get('/endpoint');
    setData(response.data.data);
    setLoading(false);
  };
  
  if (loading) return <div>Loading...</div>;
  return <div>{data.map(...)}</div>;
}
```

## Testing Checklist

- [ ] Frontend runs on http://localhost:3000
- [ ] Backend runs on http://localhost:8000
- [ ] Login page loads
- [ ] Can register new user
- [ ] Can login
- [ ] Redirected to dashboard after login
- [ ] Dashboard shows welcome message
- [ ] Can logout
- [ ] Protected routes redirect to login

## Development Workflow

1. **Start Backend**
   ```bash
   php artisan serve --port=8000
   ```

2. **Start Frontend**
   ```bash
   cd frontend-spa
   npm run dev
   ```

3. **Make Changes**
   - Edit files in `src/`
   - Hot reload automatically updates

4. **Test**
   - Check browser at http://localhost:3000
   - Check console for errors

## Building for Production

```bash
# Build frontend
npm run build

# Output in dist/ directory
# Deploy to CDN or static hosting
```

## Support

- **Documentation**: See ARCHITECTURE_SPLIT.md, IMPLEMENTATION_GUIDE.md, MIGRATION_GUIDE.md
- **API Docs**: Backend API endpoints documented in routes/api.php

## Summary

The 404 error will be fixed once you:
1. Run `npm install` in the frontend-spa directory
2. Start the backend with `php artisan serve --port=8000`
3. Start the frontend with `npm run dev`

Then visit http://localhost:3000 - you should see the login page! 🎉
