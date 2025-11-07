# Veranda Pro - Frontend SPA

This is the standalone React frontend application for Veranda Pro, separated from the Laravel backend.

## Technology Stack

- **Framework**: React 18
- **Language**: TypeScript
- **Routing**: React Router v6
- **Build Tool**: Vite
- **State Management**: Jotai
- **HTTP Client**: Axios
- **UI Components**: Radix UI, Headless UI
- **Styling**: Tailwind CSS
- **Icons**: Lucide React

## Prerequisites

- Node.js 20+
- npm or yarn
- Backend API running on http://localhost:8000

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

Update `.env` with your backend API URL:

```env
VITE_API_BASE_URL=http://localhost:8000/api
VITE_APP_NAME=Veranda Pro
```

### 3. Copy Components from Original Project

Copy the existing frontend code from the monolithic application:

```bash
# Copy components
cp -r ../resources/js/components ./src/

# Copy pages
cp -r ../resources/js/pages ./src/

# Copy hooks
cp -r ../resources/js/hooks ./src/

# Copy layouts
cp -r ../resources/js/layouts ./src/

# Copy lib
cp -r ../resources/js/lib ./src/

# Copy types
cp -r ../resources/js/types ./src/

# Copy CSS
cp -r ../resources/css ./src/
```

### 4. Start Development Server

```bash
npm run dev
```

The application will be available at http://localhost:3000

## Project Structure

```
frontend-spa/
├── src/
│   ├── api/              # API client and services
│   │   ├── client.ts     # Axios instance with interceptors
│   │   └── auth.ts       # Auth API calls
│   ├── components/       # UI components
│   ├── pages/            # Page components
│   ├── hooks/            # Custom React hooks
│   ├── layouts/          # Layout components
│   ├── routes/           # Route definitions
│   │   └── index.tsx     # Main route config
│   ├── context/          # React context
│   │   └── AuthContext.tsx
│   ├── types/            # TypeScript types
│   ├── lib/              # Utilities
│   └── css/              # Stylesheets
├── public/
├── .env                  # Environment variables
├── vite.config.ts
├── tsconfig.json
└── package.json
```

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Lint code
- `npm run format` - Format code with Prettier
- `npm run types` - Type check

## API Configuration

The frontend communicates with the backend API through Axios. The API base URL is configured in `.env`:

```env
VITE_API_BASE_URL=http://localhost:8000/api
```

### Authentication

The frontend uses token-based authentication:

1. User logs in → receives JWT token
2. Token stored in localStorage
3. Token sent with every API request in Authorization header
4. Token automatically refreshed when expired

### API Client Features

- Automatic token attachment to requests
- Token refresh on 401 errors
- Global error handling
- Request/response interceptors

## Converting from Inertia to React Router

### Remove Inertia Imports

```typescript
// Before (Inertia)
import { Head, Link, router } from '@inertiajs/react';

// After (React Router)
import { Link, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
```

### Replace Props with API Calls

```typescript
// Before (Inertia)
export default function Dashboard({ projects }: Props) {
  return <div>{projects.map(...)}</div>;
}

// After (React SPA)
export default function Dashboard() {
  const [projects, setProjects] = useState([]);
  
  useEffect(() => {
    fetchProjects();
  }, []);
  
  const fetchProjects = async () => {
    const response = await apiClient.get('/projects');
    setProjects(response.data.projects);
  };
  
  return <div>{projects.map(...)}</div>;
}
```

### Update Navigation

```typescript
// Before (Inertia)
<Link href="/projects">Projects</Link>
router.visit('/projects');

// After (React Router)
<Link to="/projects">Projects</Link>
const navigate = useNavigate();
navigate('/projects');
```

## Building for Production

```bash
# Build
npm run build

# Output directory: dist/
```

Deploy the `dist/` folder to:
- Static hosting (Netlify, Vercel, Cloudflare Pages)
- CDN
- Web server (Nginx, Apache)

### Environment Variables for Production

Create `.env.production`:

```env
VITE_API_BASE_URL=https://api.example.com/api
VITE_APP_NAME=Veranda Pro
VITE_APP_ENV=production
```

## CORS Configuration

Ensure the backend API allows requests from the frontend origin:

Backend `config/cors.php`:

```php
'allowed_origins' => [
    env('FRONTEND_URL', 'http://localhost:3000'),
],
```

Backend `.env`:

```env
FRONTEND_URL=http://localhost:3000
```

## Troubleshooting

### CORS Errors

- Check backend CORS configuration
- Verify frontend URL in backend `.env`
- Ensure `supports_credentials` is set in backend

### Authentication Issues

- Check token is stored in localStorage
- Verify Authorization header is sent
- Check backend Sanctum configuration

### Module Not Found Errors

- Ensure all dependencies are installed: `npm install`
- Check path aliases in `vite.config.ts`
- Verify imports use correct paths

### Build Errors

- Clear node_modules and reinstall: `rm -rf node_modules && npm install`
- Check TypeScript errors: `npm run types`
- Verify all imports are correct

## Development Workflow

1. **Start Backend API**
   ```bash
   cd ../veranda_pro-backend
   php artisan serve --port=8000
   ```

2. **Start Frontend Dev Server**
   ```bash
   npm run dev
   ```

3. **Access Application**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:8000/api

## Additional Resources

- [React Documentation](https://react.dev)
- [React Router Documentation](https://reactrouter.com)
- [Vite Documentation](https://vitejs.dev)
- [Axios Documentation](https://axios-http.com)
- [Tailwind CSS Documentation](https://tailwindcss.com)

## License

Proprietary - All rights reserved
