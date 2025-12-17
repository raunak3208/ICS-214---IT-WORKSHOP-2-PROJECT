# PatternIQ - AI-Powered IQ Testing Application

A full-stack IQ testing application with a React/Next.js frontend and Python FastAPI backend.

## Quick Start

### Prerequisites
- Node.js 18+
- Python 3.9+

### Installation

\`\`\`bash
# Install frontend dependencies
npm install

# Install backend dependencies
cd backend
pip install -r requirements.txt
cd ..
\`\`\`

### Running the Application

**Terminal 1: Start FastAPI Backend**
\`\`\`bash
cd backend
python app.py
\`\`\`
Backend runs on `http://localhost:8000`

**Terminal 2: Start React Frontend**
\`\`\`bash
npm run dev
\`\`\`
Frontend runs on `http://localhost:3000`

### Access the App
Open `http://localhost:3000` in your browser.

## Features

- 10-question adaptive IQ test (5 minutes)
- 48 total puzzles with varying difficulty (8 Easy, 8 Medium, 32 Hard)
- Real-time scoring with adaptive difficulty adjustment
- Performance analytics with interactive graphs
- Response time tracking per question
- Global leaderboard with top performers
- Instant results with personalized cognitive insights
- Beautiful, responsive UI with dark/light support

## Project Structure

\`\`\`
project-root/
├── app/                    # Next.js frontend
│   ├── page.tsx           # Main page with test interface
│   ├── layout.tsx         # Root layout
│   └── globals.css        # Global styles
├── components/            # React components
│   └── ui/               # shadcn/ui components
├── backend/              # Python FastAPI backend
│   ├── main.py          # FastAPI application with all logic
│   ├── app.py           # Entry point
│   ├── requirements.txt  # Python dependencies
│   ├── run.sh          # Startup script (Linux/Mac)
│   └── run.bat         # Startup script (Windows)
├── SETUP_INSTRUCTIONS.md # Detailed setup guide
└── README.md            # This file
\`\`\`

## API Endpoints

- `GET /api/health` - Health check
- `POST /api/session/start` - Start a new test session
- `POST /api/question/next` - Get next question
- `POST /api/answer/submit` - Submit answer and get score
- `POST /api/session/complete` - Complete test session
- `GET /api/leaderboard` - Get top performers
- `GET /api/stats/{session_id}` - Get session statistics

## Technologies Used

**Frontend:**
- Next.js 16 (App Router)
- React 19
- TypeScript
- Tailwind CSS v4
- Recharts (for graphs)
- shadcn/ui components

**Backend:**
- FastAPI (Python web framework)
- Uvicorn (ASGI server)
- Pydantic (data validation)
- Python 3.9+

## Puzzle Categories

### Easy (8 puzzles)
- Basic number sequences
- Simple patterns
- Logic puzzles

### Medium (8 puzzles)
- Fibonacci sequences
- Prime numbers
- Algebraic patterns

### Hard (32 puzzles)
- Prime number sequences
- Cubic numbers
- Complex Fibonacci variations
- Set theory and logic
- Matrix puzzles
- Memory challenges

## Scoring System

- Base points: 10 per question
- Difficulty multiplier: 1 + (difficulty - 5) / 10
- Time bonus: Max 10 bonus points for speed
- Adaptive difficulty: Increases on correct answers, decreases on wrong answers

## Troubleshooting

**Backend won't start:**
- Ensure Python 3.9+ is installed: `python --version`
- Install requirements: `pip install -r backend/requirements.txt`
- Port 8000 is available (or change it in `backend/app.py`)

**Frontend won't connect:**
- Ensure backend is running on `http://localhost:8000`
- Check browser console for errors
- Make sure frontend is accessing `http://localhost:3000` (not 127.0.0.1)

**Port conflicts:**
- Frontend: Port 3000 (Next.js)
- Backend: Port 8000 (FastAPI)

See `SETUP_INSTRUCTIONS.md` for detailed troubleshooting.
