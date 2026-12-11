# EstateX — Intelligent Real Estate Discovery & Management Platform

A full-stack MERN application built for the React Full-Stack Project Expo (100-mark evaluation). EstateX provides an intelligent property discovery experience with AI-powered valuation, immersive 360° tours, side-by-side comparison, and role-based dashboards.

## 🏗️ Architecture Overview

```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│   Client    │────▶│   Server    │────▶│  Database   │
│  (React)    │◀───│  (Express)  │◀───│  (MongoDB)  │
└─────────────┘     └─────────────┘     └─────────────┘
```

### Tech Stack
- **Frontend**: React 18 + Vite + Tailwind CSS + Framer Motion + Lucide React
- **Backend**: Node.js + Express.js + Mongoose + express-validator
- **Database**: MongoDB Atlas with Mongoose ODM
- **Deployment**: Vercel/Netlify (client) + Render/Railway (server)

## 📁 Project Structure

```
estatex/
├── client/                 # React + Vite frontend
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── pages/          # Page components
│   │   ├── context/        # React Context providers
│   │   ├── hooks/          # Custom React hooks
│   │   ├── utils/          # API client, helpers
│   │   ├── App.jsx         # Main app with routing
│   │   └── main.jsx        # Entry point
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── .env.example
├── server/                 # Express.js backend
│   ├── models/             # Mongoose models
│   ├── routes/             # API routes
│   ├── controllers/        # Route controllers
│   ├── middleware/         # Validation & error handling
│   ├── seed/               # Database seeding script
│   ├── server.js           # Entry point
│   ├── package.json
│   └── .env.example
├── package.json            # Root workspace config
└── README.md
```

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- MongoDB Atlas account (or local MongoDB)
- npm or yarn

### Installation

1. **Clone and install dependencies**
```bash
# Install root dependencies
npm install

# Install client dependencies
cd client && npm install

# Install server dependencies
cd ../server && npm install
```

2. **Configure environment variables**
```bash
# Server
cp server/.env.example server/.env
# Edit server/.env with your MongoDB URI

# Client
cp client/.env.example client/.env
# Edit client/.env if API URL differs
```

3. **Seed the database**
```bash
cd server
npm run seed
```
This creates 8+ architectural properties and 4 demo accounts:
- **Admin**: admin@estatex.com / admin123
- **Owner**: owner@estatex.com / owner123
- **Agent**: agent@estatex.com / agent123
- **Seeker**: seeker@estatex.com / seeker123

4. **Start development servers**
```bash
# From root directory
npm run dev
```
- Client: http://localhost:5173
- Server: http://localhost:5000
- Health check: http://localhost:5000/api/health

## 📱 Pages & Features

| Page | Route | Key Features |
|------|-------|--------------|
| **Home** | `/` | Hero search, featured property, intelligence suite preview, role pathways |
| **Discover** | `/discover` | Filterable grid, interactive map, compare shortlist |
| **Property Detail** | `/property/:id` | Image gallery, 360° tour, EMI calculator, enquiry/visit forms |
| **Compare** | `/compare` | Side-by-side matrix (price, EMI, valuation delta, price/sq.ft.) |
| **Valuation** | `/valuation` | AI-powered estimation with confidence bands & comparables |
| **Dashboard** | `/dashboard` | Role switcher (Seeker/Owner/Admin), listings, enquiries, moderation |
| **About Expo** | `/about-expo` | Planning rationale, architecture, API contract, rubric alignment |

### Intelligence Suite
- **360° Room Tour**: Draggable panoramic views with room presets and hotspot navigation
- **3-Property Comparison**: Valuation delta, monthly EMI, price/sq.ft. benchmark
- **EMI Calculator**: Real-time loan calculator with amortization schedule
- **Valuation Engine**: Market-aware estimates with confidence bands (60-95%)

## 🎨 Design System

### Color Palette
- **Background**: `#FAF9F6` (Warm Off-White)
- **Surface**: `#F3F1EC` / `#FFFFFF`
- **Border**: `#E5E2DC` (Hairline)
- **Text Primary**: `#18181B`
- **Text Secondary**: `#57534E`
- **Text Muted**: `#8C857B`
- **Accent Slate**: `#1E293B` (Primary actions)
- **Accent Bronze**: `#B45309` (CTAs, highlights)

### Typography
- **Display**: Playfair Display (Editorial serif)
- **Sans**: Plus Jakarta Sans (UI text)
- **Mono**: JetBrains Mono (Prices, numbers, code)

### Motion
- **Float-in**: Sections float in (`y: 44 → 0`, `opacity: 0 → 1`)
- **Parallax**: Staggered vertical offsets on scroll
- **Reduced Motion**: Fully respects `prefers-reduced-motion`
- **Adaptive Cursor**: 8px dot, scales 3x on interactive elements

## 🔌 API Reference

### Health
- `GET /api/health` — Database connection status

### Properties
- `GET /api/properties` — List with filters (`search`, `city`, `propertyType`, `listingType`, `minPrice`, `maxPrice`, `bedrooms`, `status`, `page`, `limit`)
- `GET /api/properties/:id` — Single property with owner
- `POST /api/properties` — Create listing (validated)
- `PATCH /api/properties/:id` — Update/moderate
- `DELETE /api/properties/:id` — Delete

### Valuation
- `POST /api/valuation` — AI market estimate
  ```json
  {
    "city": "Bengaluru",
    "propertyType": "Villa",
    "listingType": "Buy",
    "areaSqFt": 5000,
    "bedrooms": 4,
    "bathrooms": 3,
    "floor": 2,
    "amenities": ["Pool", "Gym"]
  }
  ```

### Enquiries
- `GET /api/enquiries` — List with filters
- `POST /api/enquiries` — Submit enquiry/visit

### Dashboard
- `GET /api/dashboard/summary?role=seeker|owner|admin` — Aggregated metrics

## 🧪 Testing & Verification

```bash
# Verify client builds cleanly
cd client && npm run build

# Verify server syntax
cd server && node --check server.js

# Run seed script
cd server && npm run seed
```

## 🚀 Deployment

### Client (Vercel/Netlify)
1. Connect GitHub repository
2. Set **Root Directory**: `client`
3. **Build Command**: `npm run build`
4. **Output Directory**: `dist`
5. Add environment variable: `VITE_API_URL=https://your-api-domain.com/api`

### Server (Render/Railway)
1. Create new Web Service
2. Connect repository, set **Root Directory**: `server`
4. **Build Command**: `npm install`
5. **Start Command**: `npm start`
6. Add environment variables:
   - `MONGO_URI` (MongoDB Atlas connection string)
   - `CLIENT_URL` (your Vercel/Netlify domain)
   - `NODE_ENV=production`

### Database (MongoDB Atlas)
1. Create M0 Free cluster
2. Create database user with read/write permissions
3. Whitelist IP addresses (0.0.0.0/0 for all)
4. Get connection string: `mongodb+srv://user:pass@cluster.mongodb.net/estatex`
5. Run `npm run seed` after deployment

## 📋 Evaluation Rubric Alignment

| Criterion | Marks | Implementation |
|-----------|-------|----------------|
| Prototype & Project Planning | 15 | `/about-expo` page with problem statement, personas, API contract, system flows |
| Database Integration (MongoDB) | 15 | User/Property/Enquiry models, indexes, seed script with 8+ properties + demo accounts |
| Backend Implementation | 20 | RESTful routes, validation, error handling, health check, role-based dashboard |
| Frontend Implementation | 15 | 7 pages, Framer Motion choreography, adaptive cursor, responsive design |
| Testing & Functionality | 15 | Input validation, empty/error states, E2E interactive flows |
| Visual Direction | 10 | Warm off-white palette, serif/sans/mono typography, Lucide icons |
| Scroll Choreography | 10 | Float-in/out, parallax, reduced-motion support |

**Total: 100 marks**

## 🛠️ Development Scripts

```bash
# From root
npm run dev          # Start both client & server
npm run dev:client   # Client only (port 5173)
npm run dev:server   # Server only (port 5000)
npm run build        # Build both workspaces
npm run seed         # Seed database
npm run check:server # Syntax check server
```

## 📄 License

MIT License — Built for React Full-Stack Project Expo evaluation.
