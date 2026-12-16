# Server.mjs Extraction Guide

## Extraction Plan

Split `src/dashboard/server.mjs` (2,497 lines) into:

### src/dashboard/routes/api.mjs (~800 lines)

Extract all API endpoint handlers:

- GET /api/overview
- GET /api/projects
- POST /api/ideas/add
- POST /api/projects/activate
- And all other API routes

### src/dashboard/routes/jobs.mjs (~400 lines)

Extract job management endpoints:

- GET /api/jobs
- GET /api/jobs/:id
- GET /api/jobs/:id/stream
- Job status and log endpoints

### src/dashboard/middleware/auth.mjs (~200 lines)

Extract authentication middleware:

- OAuth validation
- Token checking
- Request authentication

### src/dashboard/lib/job-runner.mjs (~400 lines)

Extract core job execution logic:

- Job spawning
- Process management
- Output handling

### Keep in server.mjs (~700 lines)

- Express app setup
- Middleware registration
- Route mounting
- Server start logic

## Steps

1. Create the route/middleware files
2. Extract the identified code sections
3. Update imports in each file
4. Update server.mjs to import and register routes
5. Test all API endpoints

---

Estimated completion time: 2-3 hours
