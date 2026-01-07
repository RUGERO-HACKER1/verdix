# UmuhinziHub Frontend - Agent Instructions

## Project Overview
React + TypeScript + Vite + Shadcn/ui + TailwindCSS agricultural management system frontend.

## Development Commands

### Start Development Server
```bash
npm run dev
```
Server runs on http://localhost:8080

### Build for Production
```bash
npm run build
```

### Build for Development
```bash
npm run build:dev
```

### Lint Code
```bash
npm run lint
```

### Preview Production Build
```bash
npm run preview
```

## Environment Variables
Located in `.env` file (copy from `.env.example`):
- `VITE_API_BASE_URL` - Backend API URL (default: http://localhost:3000/api)
- `ADMIN_EMAIL` - Admin login email
- `ADMIN_PASSWORD` - Admin login password

## Project Structure
```
src/
├── admin/          # Admin-specific components and pages
├── assets/         # Static assets (images, icons, etc.)
├── components/     # Reusable UI components (Shadcn/ui)
├── context/        # React Context providers (Auth, Crops, etc.)
├── hooks/          # Custom React hooks
├── lib/            # Utility functions and configurations
├── pages/          # Page components (route components)
├── services/       # API service functions
├── App.tsx         # Root application component
└── main.tsx        # Application entry point
```

## Key Features
- JWT-based authentication
- Crop management (CRUD operations)
- GPS/geolocation integration with reverse geocoding
- Real-time notifications
- AI assistant integration
- Profile management

## Code Conventions
- Use TypeScript for all new files
- Follow existing component patterns (functional components with hooks)
- Use Shadcn/ui components for UI elements
- Implement proper error handling with try/catch
- Use context for global state management
- Follow existing naming conventions (PascalCase for components, camelCase for functions)

## Testing
Currently no automated tests configured. Manual testing required.

## Common Issues
- Ensure `.env` file exists with correct `VITE_API_BASE_URL`
- Backend must be running for API calls to work
- Location features require HTTPS in production (or localhost in dev)
