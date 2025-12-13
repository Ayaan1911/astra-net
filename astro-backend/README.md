# Astra-Net Backend (Laptop-2)

> 🚀 Unified Threat Score (UTS) API with Session-Based Authentication

## 🎯 Overview

This is the **Laptop-2 backend** for the Astra-Net hackathon project. It provides:

- **UTS Scoring Engine** - Calculates threat levels from solar, earth, orbit data
- **Session-Based Auth** - Email OTP verification (Brownie Challenge)
- **WebSocket Alerts** - Real-time threat broadcasting
- **Mock Mode** - Test without PostgreSQL

---

## 📋 Prerequisites

- **Node.js** 18+
- **PostgreSQL** 14+ (or use mock mode)
- **Gmail Account** for OTP emails

---

## ⚡ Quick Start

### 1. Install Dependencies
```bash
cd astro-backend
npm install
```

### 2. Setup Environment
```bash
# Copy example env file
cp .env.example .env
```

Edit `.env` with your settings:
```env
# Server
PORT=4000
NODE_ENV=development

# PostgreSQL (shared with Laptop-1)
DATABASE_URL=postgresql://postgres:password@localhost:5432/astra

# Session
SESSION_SECRET=your-random-secret-key-here

# Email (for OTP)
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-gmail-app-password

# Mock Mode (set to true to skip DB)
MOCK_DB=false

# UTS Configuration
UTS_THRESHOLD=70
UTS_WEIGHTS_SOLAR=0.5
UTS_WEIGHTS_EARTH=0.3
UTS_WEIGHTS_ORBIT=0.2

# Logging
LOG_LEVEL=info
LOG_TO_FILE=false
```

### 3. Run Server
```bash
# Development mode
npm run dev

# OR with mock data (no PostgreSQL needed)
$env:MOCK_DB="true"; npm run dev   # PowerShell
MOCK_DB=true npm run dev            # Linux/Mac
```

---

## 🔗 Connecting Laptop-1 and Laptop-2

### Architecture
```
┌─────────────────┐      ┌─────────────────┐
│   LAPTOP-1      │      │   LAPTOP-2      │
│   (Data Ingest) │      │   (UTS Engine)  │
├─────────────────┤      ├─────────────────┤
│ NASA API Fetch  │      │ /api/v1/threat  │
│ NOAA API Fetch  │ ───► │ /api/v1/auth    │
│ Insert to DB    │      │ WebSocket       │
└────────┬────────┘      └────────┬────────┘
         │                        │
         └──────────┬─────────────┘
                    │
            ┌───────▼───────┐
            │  PostgreSQL   │
            │   (Shared)    │
            └───────────────┘
```

### Shared PostgreSQL Setup

Both laptops connect to the **same PostgreSQL database**.

#### Option A: PostgreSQL on Laptop-1 (Recommended)
1. Install PostgreSQL on Laptop-1
2. Create database and tables
3. Share connection to Laptop-2 via network

#### Option B: Cloud PostgreSQL (Easiest)
- Use [Supabase](https://supabase.com) or [Neon](https://neon.tech) (free)
- Both laptops use the same connection string

### Required Database Tables

```sql
-- Users table (for auth)
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  password TEXT,
  otp_code TEXT,
  otp_expires TIMESTAMP,
  is_verified BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Solar events (Laptop-1 inserts)
CREATE TABLE IF NOT EXISTS solar_events (
  id SERIAL PRIMARY KEY,
  kp_index NUMERIC,
  xray_flux NUMERIC,
  solar_wind_speed NUMERIC,
  events JSONB,
  timestamp TIMESTAMP DEFAULT NOW()
);

-- Earth hazards (Laptop-1 inserts)
CREATE TABLE IF NOT EXISTS earth_hazards (
  id SERIAL PRIMARY KEY,
  fire_count INTEGER,
  flood_zones INTEGER,
  heat_anomalies INTEGER,
  timestamp TIMESTAMP DEFAULT NOW()
);

-- Orbit objects (Laptop-1 inserts)
CREATE TABLE IF NOT EXISTS orbit_objects (
  id SERIAL PRIMARY KEY,
  name TEXT,
  type TEXT,
  x NUMERIC,
  y NUMERIC,
  z NUMERIC,
  timestamp TIMESTAMP DEFAULT NOW()
);

-- Sessions table (auto-created by connect-pg-simple)
```

---

## 🔌 API Endpoints

### Health & Monitoring
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/health` | Health check |
| GET | `/api/v1/metrics` | System metrics |
| GET | `/api/v1/ready` | Readiness probe |

### Authentication (Brownie Challenge)
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/v1/auth/request-otp` | Send OTP to email |
| POST | `/api/v1/auth/verify-otp` | Verify OTP & login |
| GET | `/api/v1/auth/me` | Get current user |
| POST | `/api/v1/auth/logout` | Logout |

### Threat APIs
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/threat/unified` | Get UTS score |
| GET | `/api/v1/solar` | Solar data |
| GET | `/api/v1/earth` | Earth hazards |
| GET | `/api/v1/orbit` | Orbit objects |

### UTS Testing (Dev Mode Only)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/uts/test?scenario=normal` | Test UTS scenarios |
| GET | `/api/v1/uts/scenarios` | List scenarios |
| POST | `/api/v1/uts/compute` | Custom UTS calculation |

---

## 🧪 Testing

### Test Without Database (Mock Mode)
```bash
$env:MOCK_DB="true"; npm run dev
```

Then test:
```bash
# Health check
curl http://localhost:4000/api/v1/health

# UTS test (mock data)
curl "http://localhost:4000/api/v1/uts/test?scenario=high-solar"
```

### Import Postman Collection
1. Open Postman
2. Import `postman_collection.json`
3. Run tests

---

## 📁 Project Structure

```
src/
├── auth/           # Authentication (OTP, session)
├── config/         # Environment & config
├── middleware/     # Request logging, error handling
├── routes/         # API routes
├── services/       # Business logic
├── utils/          # UTS engine, logger, mocks
├── database.ts     # PostgreSQL connection
└── index.ts        # Entry point
```

---

## 🔧 Gmail App Password Setup

For OTP emails:
1. Go to [Google Account Security](https://myaccount.google.com/security)
2. Enable 2-Factor Authentication
3. Generate App Password
4. Use that password in `EMAIL_PASS`

---

## 🚀 Production Deployment

```bash
# Build
npm run build

# Start production
npm start
```

---

## 👥 Team

- **Laptop-1**: Data Ingestion (NASA, NOAA APIs)
- **Laptop-2**: UTS Engine + Auth (This Backend)

---

## 📞 Support

For issues, check:
1. PostgreSQL is running: `netstat -ano | findstr 5432`
2. Environment variables are set
3. Use `MOCK_DB=true` for offline testing
