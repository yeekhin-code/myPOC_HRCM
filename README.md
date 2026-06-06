# HR Case Management System

A comprehensive case management application for HR teams to review and process job applications through a structured workflow with multiple stages.

## Features

✨ **Core Functionality**
- **Candidate Submission Form** - Comprehensive application form with validation
- **HR Dashboard** - View, filter, sort, and manage all applications
- **Review Interface** - Detailed review form with multiple tabs for efficient processing
- **Workflow Management** - Multi-stage process with skip/revisit capabilities
- **Interview Scheduling** - Calendar integration for scheduling candidate interviews
- **File Management** - Upload and manage candidate documents with cover letters
- **Comments System** - Add notes and observations at any stage
- **Task Assignment** - Assign and track tasks to different employees and stages
- **Status Tracking** - Real-time application status and priority management
- **Advanced Analytics** - Comprehensive reporting with metrics, trends, and visualizations
- **Error Monitoring** - Built-in error logging dashboard for system health monitoring

📋 **Workflow Stages**
1. **Initialization** - Form submission by candidate
2. **HR Review** - Resume review and optional phone screening
3. **Manager Interview** - Up to 2 rounds of interviews
4. **Technical Assessment** - Optional technical test
5. **Verification** - References and background checks
6. **Final Status** - Offer, reject, or hold decisions

🎯 **Advanced Features**
- Skip optional stages in the workflow
- Revisit previous stages when needed
- Filter applications by status, role, and search term
- Sort by date, name, or priority
- Real-time statistics dashboard
- Persistent storage using localStorage
- Responsive design for all screen sizes

## Project Structure

```
/home/node/txai-projects/project/
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
├── tailwind.config.js
├── postcss.config.js
├── .env
├── README.md
└── src/
    ├── main.tsx
    ├── App.tsx
    ├── index.css
    ├── vite-env.d.ts
    ├── types/
    │   └── index.ts                 # TypeScript type definitions
    ├── context/
    │   ├── ApplicationContext.tsx   # Application state management
    │   └── ErrorContext.tsx         # Error logging state management
    ├── utils/
    │   └── errorLogger.ts           # Error logging utility
    └── components/
        ├── Dashboard.tsx            # HR dashboard with filters
        ├── SubmissionForm.tsx       # Candidate application form
        ├── ReviewForm.tsx           # Comprehensive review interface
        ├── StageWorkflow.tsx        # Workflow stage management
        ├── InterviewScheduler.tsx   # Interview scheduling modal
        ├── Analytics.tsx            # Advanced analytics dashboard
        ├── ErrorDashboard.tsx       # Error monitoring dashboard
        └── ErrorBoundary.tsx        # React error boundary
```

## Installation

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Verify configuration:**
   - All required configuration files are already set up
   - Environment variables are pre-configured in `.env`

## Running the Application

### Development Mode

Start the development server:
```bash
mkdir -p /home/node/txai-projects/project/.logs && npm run dev -- --host 0.0.0.0 > /home/node/txai-projects/project/.logs/server.log 2>&1
```

The application will be available at:
- **Local:** http://localhost:5173
- **Network:** http://0.0.0.0:5173

### Production Build

Build for production:
```bash
npm run build
```

Preview production build:
```bash
npm run preview
```

## Deployment

This application is configured for automatic deployment to GitHub Pages.

### Quick Deployment to GitHub Pages

1. **Enable GitHub Pages:**
   - Go to **Settings** → **Pages** in your repository
   - Under **Source**, select **GitHub Actions**

2. **Push to Main Branch:**
   ```bash
   git add .
   git commit -m "Deploy to GitHub Pages"
   git push origin main
   ```

3. **Access Your Site:**
   - Your site will be live at: `https://<username>.github.io/<repo-name>/`
   - Deployment typically takes 2-3 minutes

### Automatic Deployment

The repository includes a GitHub Actions workflow (`.github/workflows/deploy.yml`) that:
- Automatically deploys on every push to `main` or `master` branch
- Sets `VITE_BASE_PATH=/<repo-name>/` for correct routing
- Builds and uploads the application to GitHub Pages

### Manual Deployment

For manual deployment or other hosting platforms:
```bash
# Build for production
VITE_BASE_PATH=/your-repo-name/ npm run build

# The dist folder contains your production-ready application
```

For detailed deployment instructions, troubleshooting, and alternative platforms, see [DEPLOYMENT.md](./DEPLOYMENT.md).

## Technology Stack

- **Frontend Framework:** React 18 with TypeScript
- **Build Tool:** Vite 5
- **Styling:** Tailwind CSS 3
- **Routing:** React Router DOM v6
- **State Management:** React Context API
- **Data Persistence:** localStorage
- **Type Safety:** TypeScript 5

## High-Level Design

### Architecture Overview

The application follows a **component-based architecture** with centralized state management:

1. **Context Layer** (`ApplicationContext`)
   - Manages all application state
   - Handles CRUD operations for applications, comments, tasks, and files
   - Provides localStorage persistence
   - Exposes hooks for components to interact with state

2. **Routing Layer** (`App.tsx`)
   - Three main routes: Dashboard, Submission Form, Review Form
   - Uses React Router for navigation
   - Applies base path configuration for deployment flexibility

3. **Component Layer**
   - **Dashboard:** Displays applications with filtering, sorting, and statistics
   - **SubmissionForm:** Handles new candidate applications with validation
   - **ReviewForm:** Multi-tab interface for detailed review
   - **StageWorkflow:** Manages workflow stages with skip/revisit logic

4. **Type System**
   - Comprehensive TypeScript types for type safety
   - Defines all data structures (Application, Stage, Comment, Task, etc.)
   - Provides mock data for employees and roles

### State Management Flow

```
User Action → Component → Context Method → State Update → localStorage → Re-render
```

### Workflow Engine

The workflow system allows:
- **Linear progression** through stages
- **Optional stage skipping** (phone screening, manager round 2, technical test)
- **Stage revisiting** to update previous decisions
- **Status tracking** (not_started, in_progress, completed, skipped)
- **Notes and timestamps** for each stage

## Environment Variables

The following environment variables are configured in `.env`:

```bash
# Required for deployment
VITE_BASE_PATH=/

# Application Configuration
VITE_APP_NAME=HR Case Management System
VITE_MAX_FILE_SIZE=5242880
```

## Usage Guide

### For Candidates

1. Navigate to the application
2. Click **"New Application"** on the dashboard
3. Fill out the submission form with personal and professional details
4. Select the role and department you're applying for
5. Submit the application

### For HR Teams

1. **Dashboard View:**
   - View all applications with statistics
   - Filter by status, role, or search term
   - Sort by date, name, or priority
   - Click **"Review"** to open an application

2. **Review Interface:**
   - **Details Tab:** View candidate information
   - **Workflow Tab:** Manage stages (start, complete, skip, revisit)
   - **Comments Tab:** Add notes and observations
   - **Tasks Tab:** Create and assign tasks to team members
   - **Files Tab:** Upload and manage documents

3. **Workflow Management:**
   - Start a stage to mark it as in progress
   - Complete a stage to move to the next one
   - Skip optional stages (phone screening, interview round 2, technical test)
   - Revisit completed or skipped stages to update decisions
   - Add notes when completing stages

4. **Final Actions:**
   - **Make Offer:** Mark application as offered
   - **Reject:** Mark application as rejected
   - **On Hold:** Place application on hold

## Data Persistence

- **Storage:** All data is stored in browser localStorage
- **Key:** `hr_case_management_applications`
- **Automatic:** State is saved automatically on every change
- **Recovery:** Data persists across page reloads and browser sessions
- **Note:** Clearing browser data will reset the application

## Browser Compatibility

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)
- Mobile browsers supported with responsive design

## Troubleshooting

### Application won't start
```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

### Port 5173 already in use
```bash
# Kill the process using the port
lsof -ti:5173 | xargs kill -9
```

### Changes not reflecting
```bash
# Clear Vite cache
rm -rf node_modules/.vite
npm run dev
```

### Data not persisting
- Check browser's localStorage is enabled
- Verify you're not in incognito/private mode
- Check browser console for errors

### Build errors
```bash
# Type check
npx tsc --noEmit

# Clean build
rm -rf dist
npm run build
```

## Development Tips

1. **Hot Module Replacement (HMR)** is enabled - changes reflect instantly
2. **TypeScript errors** will show in the console and terminal
3. **Tailwind CSS** - Use utility classes, no custom CSS needed
4. **State updates** - All state changes go through ApplicationContext
5. **Testing** - Test workflow by creating a sample application

## Future Enhancements

Potential improvements for future versions:
- Backend API integration for multi-user support
- Email notifications for stage changes
- Advanced reporting and analytics
- Calendar integration for interviews
- Document OCR for resume parsing
- Real-time collaboration features
- Role-based access control
- Export applications to PDF

## License

Proprietary - HCL Software

---

<div align="center">
  <p><strong>✨ Built by Leona - Vibe coding Agent from HCL Software</strong></p>
</div>
