# CIVICFIX
### *AI-Powered Local Civic Issue Reporting & Resolution Platform*

![CivicFix Banner](https://img.shields.io/badge/CIVICFIX-AI--Powered%20Civic%20Platform-teal?style=for-the-badge)
![FastAPI](https://img.shields.io/badge/Backend-FastAPI-009688?style=flat-square&logo=fastapi)
![React](https://img.shields.io/badge/Frontend-React%2018%20%2B%20Vite-61DAFB?style=flat-square&logo=react)
![TailwindCSS](https://img.shields.io/badge/Styling-Tailwind%20CSS-38B2AC?style=flat-square&logo=tailwind-css)
![Groq AI](https://img.shields.io/badge/AI-Groq%20LLaMA%203.3-orange?style=flat-square)
![Leaflet](https://img.shields.io/badge/Maps-Leaflet%20%2B%20OpenStreetMap-199900?style=flat-square&logo=leaflet)
![SQLite](https://img.shields.io/badge/Database-SQLite%20%2B%20SQLAlchemy-003B57?style=flat-square&logo=sqlite)

---

## 1. Project Overview & Problem Statement

Local civic issues—such as deep potholes, overflowing garbage bins, non-functional streetlights, water pipeline bursts, and clogged storm drains—directly impact public safety, health, and urban mobility. 

### The Problem:
- **Residents** struggle with cumbersome grievance portals, lack of transparency, and zero visibility into whether an issue is actually being addressed.
- **Municipal Administrators** are overwhelmed with unstructured reports, incorrect categorizations, ambiguous severity assessments, and fragmented prioritization.

### The Solution: **CIVICFIX**
CIVICFIX closes the civic communication loop with a modern, high-polish web platform:
1. **Frictionless Resident Reporting**: Snap or select a photo, pin coordinates via GPS Geolocation, and enter a quick grievance description.
2. **Generative AI Triage**: Groq LLaMA models (with a **100% reliable deterministic fallback**) classify the issue, evaluate public hazard severity, draft executive operational summaries, and route to the correct municipal department.
3. **Interactive Geospatial Map**: View community complaints on an interactive Leaflet OpenStreetMap with color-coded severity pins and live filters.
4. **Administrative Triage & Priority Queue**: City administrators review issues, generate AI operational briefs, adjust severity, dispatch departments, add internal notes, and advance issues through a transparent resolution lifecycle.
5. **Real-time Lifecycle Tracking**: Residents track live status progress on visual timelines and receive in-app notifications.

---

## 2. Tech Stack

- **Frontend**: React 18, Vite, Tailwind CSS, React Router v6, Axios, Leaflet & React-Leaflet, Lucide React, Recharts
- **Backend**: Python 3.10+, FastAPI, Pydantic v2, SQLAlchemy, Uvicorn, Python-dotenv, httpx, aiofiles
- **Database**: SQLite (local zero-configuration persistence)
- **AI Engine**: Groq API (`llama-3.3-70b-versatile`) with built-in **Deterministic Heuristic Fallback Engine**
- **Maps**: Leaflet + OpenStreetMap tiles + Browser Geolocation API

---

## 3. Project Structure

```
civicfix/
│
├── backend/
│   ├── app/
│   │   ├── routes/
│   │   │   ├── __init__.py
│   │   │   ├── auth.py              # Login & demo credentials
│   │   │   ├── issues.py            # Grievance CRUD, image uploads, notifications
│   │   │   ├── admin.py             # Dashboard stats, status transition, priority queue
│   │   │   └── ai.py                # AI triage & executive admin brief endpoints
│   │   ├── services/
│   │   │   ├── __init__.py
│   │   │   └── ai_service.py        # Groq LLaMA client + Deterministic Fallback Engine
│   │   ├── database.py              # SQLite engine & session management
│   │   ├── models.py                # SQLAlchemy ORM models (User, Issue, IssueUpdate, AdminNote, Notification)
│   │   ├── schemas.py               # Pydantic validation schemas
│   │   ├── seed_data.py             # 10+ realistic synthetic civic issue generator
│   │   └── main.py                  # FastAPI application entrypoint & static mounts
│   ├── sample_images/               # Bundled sample SVG images for instant testing
│   ├── uploads/                     # User-uploaded grievance photos (<5MB)
│   ├── requirements.txt             # Python backend dependencies
│   ├── .env.example                 # Environment variables template
│   └── .env                         # Local environment configuration
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx           # Top navigation with role switcher & notifications popover
│   │   │   ├── AdminSidebar.jsx     # Collapsible admin portal sidebar
│   │   │   ├── CivicMap.jsx         # Interactive Leaflet map with severity-coded pins
│   │   │   ├── MapPicker.jsx        # Location pin picker with GPS geolocation
│   │   │   ├── StatusBadge.jsx      # Status badge with lifecycle colors & icons
│   │   │   ├── SeverityBadge.jsx    # Severity badge (Low, Medium, High, Critical)
│   │   │   ├── AISuggestionCard.jsx # AI analysis card with editable suggestions
│   │   │   ├── Timeline.jsx         # Visual stepper & audit log timeline
│   │   │   └── Footer.jsx           # Footer with reload demo data button
│   │   ├── pages/
│   │   │   ├── LandingPage.jsx      # Hero, core pillars, interactive mini-map preview
│   │   │   ├── LoginPage.jsx        # Demo login screen with 1-click shortcuts
│   │   │   ├── ResidentDashboard.jsx# "Make Your Community Better" welcome & summary stats
│   │   │   ├── ReportIssuePage.jsx  # End-to-end multi-step grievance filing & AI triage
│   │   │   ├── MyReportsPage.jsx    # Filterable list/cards of resident reports
│   │   │   ├── IssueDetailPage.jsx  # Public/resident view with map, photo & timeline
│   │   │   ├── MapPage.jsx          # Fullscreen interactive civic issue map
│   │   │   └── admin/
│   │   │       ├── AdminDashboard.jsx    # Admin metrics & Recharts visualizations
│   │   │       ├── AdminIssuesPage.jsx   # Searchable and filterable issue management table
│   │   │       ├── AdminIssueDetailPage.jsx # Status controller, notes, Groq admin brief
│   │   │       ├── AdminPriorityQueue.jsx   # AI-ranked dispatch queue with hazard scoring
│   │   │       └── AdminAnalyticsPage.jsx   # SLA performance & department workload charts
│   │   ├── context/
│   │   │   ├── AuthContext.jsx      # Demo authentication state & switchers
│   │   │   └── NotificationContext.jsx # In-app notifications & toast system
│   │   ├── services/
│   │   │   └── api.js               # Axios API client methods
│   │   ├── App.jsx                  # Main router configuration
│   │   ├── index.css                # Tailwind base styles & custom animations
│   │   └── main.jsx                 # React root mounting
│   ├── index.html                   # HTML shell with Google Fonts & Leaflet styles
│   ├── package.json                 # Frontend dependencies
│   ├── vite.config.js               # Vite config with backend dev proxy
│   └── tailwind.config.js           # CivicFix color tokens & styling theme
│
├── README.md                        # Documentation & Presentation Guide
└── .gitignore                       # Git ignore rules
```

---

## 4. Demo Credentials & Quick Switcher

For seamless hackathon evaluation, CIVICFIX includes **1-Click Demo Switcher Buttons** on the top navigation bar and login screen:

| Role | Email | Password | Quick Access |
|---|---|---|---|
| **Resident** | `resident@civicfix.demo` | `resident123` | Click **"Resident"** button in Navbar or Login page |
| **Administrator** | `admin@civicfix.demo` | `admin123` | Click **"Admin"** button in Navbar or Login page |

---

## 5. Quick Start & Installation

### Prerequisites:
- Python 3.10+
- Node.js 18+ & npm

### Step 1: Backend Setup
```bash
# Navigate to backend directory
cd backend

# Install dependencies
pip install -r requirements.txt

# (Optional) Add your Groq API key in .env for live LLM analysis
# If left blank, the deterministic fallback runs seamlessly!
cp .env.example .env

# Run FastAPI server (runs on http://127.0.0.1:8000)
python -m uvicorn app.main:app --reload --port 8000
```

### Step 2: Frontend Setup
```bash
# In a separate terminal, navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Run Vite development server (runs on http://localhost:5173)
npm run dev
```

Open your browser at **`http://localhost:5173`**.

---

## 6. AI Functionality & Zero-Fail Heuristic Fallback

CIVICFIX uses a dual-engine AI architecture for civic intelligence:

1. **Groq LLaMA 3.3 Engine**:
   - Model: `llama-3.3-70b-versatile` (or `llama-3.1-8b-instant`)
   - Uses structured JSON mode to extract category, public hazard severity, concise operational summary, risk rationale, tactical field recommendation, and responsible department.
   - Generates executive operational briefings for city administrators.

2. **Deterministic Heuristic Fallback Engine**:
   - Automatically activates if `GROQ_API_KEY` is missing, rate-limited, or if the system is offline.
   - Parses keyword signatures (`pothole`, `crater`, `asphalt`, `garbage`, `refuse`, `streetlight`, `dark`, `pipe burst`, `water leak`, `drainage`, `fallen tree`, `footpath`, etc.).
   - Evaluates risk amplifiers (`danger`, `hazard`, `school`, `hospital`, `emergency`, `main road`).
   - Guarantees **zero crashes** and consistent, production-ready civic triage even without an internet connection.

---

## 7. Step-by-Step Hackathon Demonstration Flow

Follow this exact 20-step journey to demonstrate the complete end-to-end product:

1. **Open Application**: Navigate to `http://localhost:5173`. Notice the modern hero, "Report. Track. Resolve.", and live map preview.
2. **Login as Resident**: Click **"Continue as Resident"** (or use `resident@civicfix.demo`).
3. **Open Report Page**: Click **"Report an Issue"** in the top navbar or dashboard banner.
4. **Enter Grievance Details**:
   - Title: `Large pothole near Main Road`
   - Description: `There is a large pothole on the road that is difficult for vehicles to avoid.`
5. **Select/Upload Photo**: Click the **"Pothole"** sample photo button (or upload a local file).
6. **Select Location on Map**: Click the interactive map to place the pin or click **"Use My Current Location"**.
7. **Trigger AI Analysis**: Click **"Analyze with AI"**.
8. **Inspect AI Suggestions**: Notice the glowing AI Suggestion Card showing:
   - Category: `Pothole`
   - Severity: `High Severity`
   - Operational Summary
   - Suggested Action: `Deploy rapid asphalt cold-patching unit`
   - Responsible Department: `Road Maintenance & Highways`
9. **Submit Report**: Click **"Submit Civic Grievance"**.
10. **View Confirmation**: See confirmation screen showing new ID (e.g., `CF-1011`).
11. **Check Civic Map**: Click **"View on Civic Map"** and locate the newly placed high-severity marker.
12. **Switch to Admin Mode**: Click **"Admin"** in the navbar quick-switcher.
13. **Explore Admin Dashboard**: View real-time KPI metrics and Recharts visualizations for Category, Status, and Severity distributions.
14. **Open Grievances Table**: Navigate to **"All Issues"** in the sidebar.
15. **Inspect the Pothole Issue**: Open the newly reported pothole grievance (`CF-1011`).
16. **Generate Admin Brief**: Click **"Generate Admin Brief"** to synthesize an executive risk overview.
17. **Advance Resolution Status**:
   - Select new status: `Under Review` → then `In Progress`.
   - Enter note: `Road inspection team dispatched with hot mix asphalt under Work Order #402.`
   - Click **"Apply Status Change"**.
18. **Check AI Priority Queue**: Click **"AI Priority Queue"** in the sidebar to see issues automatically ranked by hazard score.
19. **Switch back to Resident**: Click **"Resident"** in the navbar.
20. **Verify Real-time Tracking**:
   - Notice the unread badge on the **Notification Bell** (`"Status Update: In Progress"`).
   - Navigate to **"My Reports"** and open the pothole issue to verify the updated progress timeline.

---

## 8. API Endpoints Reference

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/auth/login` | Authenticate resident or admin demo credentials |
| `GET` | `/api/issues` | Filterable and searchable grievances list |
| `GET` | `/api/issues/{id}` | Single grievance detail with timeline and admin notes |
| `POST` | `/api/issues` | Submit new grievance with GPS coordinates & AI data |
| `POST` | `/api/issues/upload` | Upload photograph (<5MB, JPG/PNG/WebP/SVG) |
| `GET` | `/api/issues/map` | Geospatial points for map rendering |
| `GET` | `/api/notifications` | In-app user notifications list |
| `PUT` | `/api/notifications/{id}/read` | Mark notification as read |
| `GET` | `/api/admin/dashboard` | Aggregated metrics & chart distribution data |
| `GET` | `/api/admin/priority-queue` | Calculated hazard-score ranked dispatch queue |
| `PUT` | `/api/admin/issues/{id}/status` | Status transition with timeline log & notification |
| `PUT` | `/api/admin/issues/{id}/priority` | Override severity, priority, or department |
| `POST` | `/api/admin/issues/{id}/notes` | Add administrative internal note |
| `POST` | `/api/admin/seed` | Reset and reload synthetic dataset |
| `POST` | `/api/ai/analyze` | Triage grievance via Groq LLaMA or fallback |
| `POST` | `/api/ai/admin-brief` | Generate executive operational brief |

---

## 9. Resilience & Error Handling

- **AI Dependency Resilience**: If Groq API key is missing or offline, the heuristic engine provides instant classification without throwing errors.
- **Map Dependency Resilience**: If browser geolocation is denied, the user can click anywhere on the Leaflet map to position the marker.
- **Network & API Resilience**: Axios interceptors display user-friendly toast messages rather than raw stack traces.
- **Image Validation**: Local file uploads are strictly validated for extension and a 5 MB file size limit.

---

## 10. Future Improvements

- Automated duplicate grievance clustering using geospatial distance algorithms.
- Multilingual voice-to-text grievance reporting for local dialects.
- Automated SMS/WhatsApp notifications via Twilio/Meta integration.
- Computer Vision model for on-device edge defect detection.

---

*Built with ❤️ for the Hackathon Demonstration.*
