\# ASTRA-NET Backend



Backend for ASTRA-NET planetary threat monitoring system.



\## Quick Start



\### 1. Start the services

```bash

docker compose up --build

```



\### 2. Initialize database (in new terminal)

```bash

docker compose exec api npm run db:init

```



\### 3. Run data ingesters

```bash

docker compose exec api npm run ingest:tle

docker compose exec api npm run ingest:solar

docker compose exec api npm run ingest:earth

```



\### 4. Calculate threat score

```bash

docker compose exec api npm run threat:calculate

```



\### 5. Test the API

\- Health: http://localhost:4000/api/v1/health

\- Orbit data: http://localhost:4000/api/v1/orbit/objects

\- Threat score: http://localhost:4000/api/v1/threat/unified

\- Earth hazards: http://localhost:4000/api/v1/earth/hazards



\## API Endpoints



\- `GET /api/v1/health` - Health check

\- `GET /api/v1/orbit/objects` - List satellite TLE data

\- `GET /api/v1/earth/hazards` - List Earth hazards (fires, etc.)

\- `GET /api/v1/threat/unified` - Get unified threat score

\- WebSocket on `/` - Real-time alerts



\## Environment Variables



Set in `docker-compose.yml`:

\- `DATABASE\_URL` - PostgreSQL connection

\- `REDIS\_URL` - Redis connection

\- `NASA\_FIRMS\_API\_KEY` - Get from https://firms.modaps.eosdis.nasa.gov/api/



\## Tech Stack



\- Node.js + TypeScript

\- Express + Socket.io

\- PostgreSQL + PostGIS

\- Redis

\- Docker Compose

