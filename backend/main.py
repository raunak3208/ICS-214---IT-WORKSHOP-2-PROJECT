from fastapi import FastAPI, HTTPException, BackgroundTasks
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel
from typing import List, Optional, Dict
from datetime import datetime, timedelta
import json
import os
import random
import uuid
from pathlib import Path

app = FastAPI(title="PatternIQ Backend", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:8000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class SessionStartResponse(BaseModel):
    session_id: str
    status: str
    total_questions: int

class QuestionResponse(BaseModel):
    question_id: str
    type: str
    question: str
    options: List[str]
    difficulty: str

class AnswerSubmitRequest(BaseModel):
    session_id: str
    question_id: str
    answer: str
    time_taken: float

class AnswerSubmitResponse(BaseModel):
    is_correct: bool
    points: int
    total_score: int
    new_difficulty: str
    questions_answered: int
    is_complete: bool

class SessionCompleteRequest(BaseModel):
    session_id: str

# Data storage
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
DATA_DIR = BASE_DIR / "data"
DATA_DIR.mkdir(exist_ok=True)



active_sessions: Dict = {}
completed_sessions: Dict = {}  
leaderboard_data: List = []

# Puzzle Pool
PUZZLES = {
    "Hard": [
        {"id": "h1", "type": "Number Sequence", "question": "What is the next number in this sequence? 2, 3, 5, 7, 11, 13, 17, 19, 23, ?", "options": ["29", "31", "25", "27"], "correct": "29"},
        {"id": "h2", "type": "Pattern Recognition", "question": "Identify the pattern: 1, 1, 2, 3, 5, 8, 13, 21, 34, 55, ?", "options": ["89", "90", "91", "92"], "correct": "89"},
        {"id": "h3", "type": "Logic", "question": "If A > B, B > C, C > D, and D > E, then which statement must be true?", "options": ["A < E", "A > E", "E > A", "A = E"], "correct": "A > E"},
        {"id": "h4", "type": "Number Sequence", "question": "What is the next number? 1, 8, 27, 64, 125, 216, 343, ?", "options": ["512", "513", "514", "515"], "correct": "512"},
        {"id": "h5", "type": "Pattern Recognition", "question": "Find the missing number: 2, 5, 10, 17, 26, 37, 50, ?", "options": ["64", "65", "66", "67"], "correct": "65"},
        {"id": "h6", "type": "Logic", "question": "Which statement is logically equivalent to 'If P then Q'?", "options": ["If Q then P", "If not Q then not P", "If not P then not Q", "Q or not P"], "correct": "If not Q then not P"},
        {"id": "h7", "type": "Number Sequence", "question": "What is the next number? 1, 4, 10, 20, 35, 56, 84, 120, ?", "options": ["165", "166", "167", "168"], "correct": "165"},
        {"id": "h8", "type": "Pattern Recognition", "question": "Identify the pattern: 3, 6, 12, 24, 48, 96, 192, ?", "options": ["384", "385", "386", "387"], "correct": "384"},
        {"id": "h9", "type": "Logic", "question": "If X and Y are both prime numbers greater than 2, which must be true?", "options": ["X + Y is even", "X + Y is odd", "X * Y is prime", "X - Y is prime"], "correct": "X + Y is even"},
        {"id": "h10", "type": "Number Sequence", "question": "Calculate the next: 1, 2, 6, 24, 120, 720, 5040, ?", "options": ["40320", "40321", "40322", "40323"], "correct": "40320"},
        
        
        {"id": "h11", "type": "Pattern Recognition", "question": "What is the next number? 1, 3, 7, 15, 31, 63, 127, ?", "options": ["255", "256", "257", "258"], "correct": "255"},
        {"id": "h12", "type": "Logic", "question": "Which set contains ONLY prime numbers? ", "options": ["{2, 3, 5, 7}", "{2, 3, 5, 9}", "{3, 5, 7, 9}", "{2, 4, 6, 8}"], "correct": "{2, 3, 5, 7}"},
        {"id": "h13", "type": "Number Sequence", "question": "Find the pattern: 1, 4, 13, 40, 121, 364, ?", "options": ["1093", "1094", "1095", "1096"], "correct": "1093"},
        {"id": "h14", "type": "Pattern Recognition", "question": "What is the next term? 1, 6, 15, 28, 45, 66, 91, ?", "options": ["120", "121", "122", "123"], "correct": "120"},
        {"id": "h15", "type": "Logic", "question": "In a set of 8 elements, what is the maximum number of 3-element subsets?", "options": ["56", "24", "16", "8"], "correct": "56"},
        {"id": "h16", "type": "Number Sequence", "question": "Determine the next: 2, 3, 5, 7, 11, 13, 17, 19, 23, 29, ?", "options": ["31", "33", "35", "37"], "correct": "31"},
        {"id": "h17", "type": "Pattern Recognition", "question": "Identify the next: 5, 11, 23, 47, 95, 191, ?", "options": ["383", "384", "385", "386"], "correct": "383"},
        {"id": "h18", "type": "Logic", "question": "If A ⊂ B and B ⊂ C, what is the maximum size of A if |B| = 5 and |C| = 6?", "options": ["4", "5", "6", "7"], "correct": "5"},
        {"id": "h19", "type": "Number Sequence", "question": "What comes next? 1, 2, 4, 8, 16, 32, 64, 128, ?", "options": ["256", "257", "258", "259"], "correct": "256"},
        {"id": "h20", "type": "Pattern Recognition", "question": "Find the next: 1, 10, 100, 1000, 10000, ?", "options": ["100000", "100001", "100002", "100003"], "correct": "100000"},
        
        # Complex Logic & Reasoning
        {"id": "h21", "type": "Logic", "question": "Which number doesn't fit the pattern? 2, 4, 8, 16, 32, 64, 128", "options": ["4", "16", "64", "All fit"], "correct": "All fit"},
        {"id": "h22", "type": "Number Sequence", "question": "What is the next number? 10, 20, 30, 50, 80, 130, ?", "options": ["210", "211", "212", "213"], "correct": "210"},
        {"id": "h23", "type": "Pattern Recognition", "question": "Determine the pattern: 1, 2, 3, 5, 8, 13, 21, 34, 55, ?", "options": ["89", "90", "91", "92"], "correct": "89"},
        {"id": "h24", "type": "Logic", "question": "If the ratio of A to B is 3:4 and A = 9, what is B?", "options": ["12", "11", "10", "13"], "correct": "12"},
        {"id": "h25", "type": "Number Sequence", "question": "What is the next? 144, 121, 100, 81, 64, 49, ?", "options": ["36", "35", "34", "33"], "correct": "36"},
        {"id": "h26", "type": "Pattern Recognition", "question": "Find the next term: 1, 4, 9, 16, 25, 36, 49, 64, ?", "options": ["81", "82", "83", "84"], "correct": "81"},
        {"id": "h27", "type": "Logic", "question": "How many diagonals does a pentagon (5-sided polygon) have?", "options": ["5", "6", "7", "8"], "correct": "5"},
        {"id": "h28", "type": "Number Sequence", "question": "What is the next? 2, 5, 10, 17, 26, 37, 50, 65, ?", "options": ["82", "83", "84", "85"], "correct": "82"},
        {"id": "h29", "type": "Pattern Recognition", "question": "Identify next: 10, 15, 21, 28, 36, 45, ?", "options": ["55", "56", "57", "58"], "correct": "55"},
        {"id": "h30", "type": "Logic", "question": "If A happens with 30% probability and B with 40%, what is P(A or B) if independent?", "options": ["58%", "70%", "60%", "50%"], "correct": "58%"},
        
        # Ultra-Hard Advanced Questions
        {"id": "h31", "type": "Number Sequence", "question": "Calculate: 1, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89, 144, ?", "options": ["233", "234", "235", "236"], "correct": "233"},
        {"id": "h32", "type": "Pattern Recognition", "question": "What is the next? 3, 5, 8, 13, 21, 34, 55, ?", "options": ["89", "90", "91", "92"], "correct": "89"},
        {"id": "h33", "type": "Logic", "question": "In a 3x3 grid, how many ways can you place 3 non-attacking rooks?", "options": ["216", "120", "362880", "9"], "correct": "362880"},
        {"id": "h34", "type": "Number Sequence", "question": "Find the next: 0, 1, 1, 2, 3, 5, 8, 13, 21, 34, ?", "options": ["55", "56", "57", "58"], "correct": "55"},
        {"id": "h35", "type": "Pattern Recognition", "question": "What is the pattern? 2, 6, 18, 54, 162, 486, ?", "options": ["1458", "1459", "1460", "1461"], "correct": "1458"},
        {"id": "h36", "type": "Logic", "question": "What is the sum of angles in a heptagon (7-sided)?", "options": ["900°", "1080°", "1260°", "1440°"], "correct": "900°"},
    ]
}

def get_session_data(session_id: str) -> Dict:
    if session_id not in active_sessions:
        raise HTTPException(status_code=404, detail="Session not found")
    return active_sessions[session_id]

def calculate_difficulty_string(difficulty_score: float) -> str:
    return "Hard"

def get_random_questions() -> List[Dict]:
    """Get 10 random questions from Hard pool"""
    selected = random.sample(PUZZLES["Hard"], min(10, len(PUZZLES["Hard"])))
    return selected

def save_leaderboard_entry(session_id: str, iq_score: int, accuracy: float, total_time: float):
    """Save result to leaderboard"""
    entry = {
        "rank": len(leaderboard_data) + 1,
        "session_id": session_id[:8],
        "iq_score": iq_score,
        "accuracy": accuracy,
        "total_time": total_time,
        "timestamp": datetime.now().isoformat()
    }
    leaderboard_data.append(entry)
    leaderboard_data.sort(key=lambda x: x["iq_score"], reverse=True)
    for i, entry in enumerate(leaderboard_data[:100], 1):
        entry["rank"] = i

# API Routes
@app.get("/")
@app.get("/api/health")
async def health():
    """Health check endpoint"""
    return {"status": "ok", "timestamp": datetime.now().isoformat()}

@app.post("/api/session/start", response_model=SessionStartResponse)
async def start_session():
    """Start a new test session"""
    session_id = str(uuid.uuid4())
    questions = get_random_questions()
    
    active_sessions[session_id] = {
        "session_id": session_id,
        "start_time": datetime.now(),
        "questions": questions,
        "current_question_idx": 0,
        "questions_answered": 0,
        "current_difficulty": 5.0,
        "score": 0,
        "answers": [],
        "response_times": []
    }
    
    return SessionStartResponse(
        session_id=session_id,
        status="started",
        total_questions=10
    )

@app.post("/api/question/next", response_model=QuestionResponse)
async def get_next_question(data: dict):
    """Get the next question"""
    session_id = data.get("session_id")
    session = get_session_data(session_id)
    
    if session["current_question_idx"] >= len(session["questions"]):
        raise HTTPException(status_code=400, detail="All questions answered")
    
    question = session["questions"][session["current_question_idx"]]
    difficulty = calculate_difficulty_string(session["current_difficulty"])
    
    return QuestionResponse(
        question_id=question["id"],
        type=question["type"],
        question=question["question"],
        options=question["options"],
        difficulty=difficulty
    )

@app.post("/api/answer/submit", response_model=AnswerSubmitResponse)
async def submit_answer(request_data: AnswerSubmitRequest):
    """Submit an answer and get adaptive feedback"""
    session = get_session_data(request_data.session_id)
    
    if session["current_question_idx"] >= len(session["questions"]):
        raise HTTPException(status_code=400, detail="All questions answered")
    
    question = session["questions"][session["current_question_idx"]]
    is_correct = question["correct"] == request_data.answer
    
    
    time_bonus = max(0, 10 - request_data.time_taken / 5)
    base_points = 10
    difficulty_multiplier = 1 + (session["current_difficulty"] - 5) / 10
    points = int(base_points * difficulty_multiplier + time_bonus)
    
    # Store answer
    session["answers"].append({
        "question_id": question["id"],
        "answer": request_data.answer,
        "is_correct": is_correct,
        "time_taken": request_data.time_taken,
        "points": points,
        "difficulty": calculate_difficulty_string(session["current_difficulty"])
    })
    session["response_times"].append({
        "question": session["current_question_idx"] + 1,
        "time": request_data.time_taken
    })
    
    if is_correct:
        session["score"] += points
        session["current_difficulty"] = min(10.0, session["current_difficulty"] + 0.5)
    else:
        session["current_difficulty"] = max(1.0, session["current_difficulty"] - 0.3)
    
    session["current_question_idx"] += 1
    session["questions_answered"] += 1
    
    is_complete = session["questions_answered"] >= 10
    
    return AnswerSubmitResponse(
        is_correct=is_correct,
        points=points,
        total_score=session["score"],
        new_difficulty=calculate_difficulty_string(session["current_difficulty"]),
        questions_answered=session["questions_answered"],
        is_complete=is_complete
    )

@app.post("/api/session/complete")
async def complete_session(request_data: SessionCompleteRequest):
    """Complete a test session"""
    session = get_session_data(request_data.session_id)
    

    total_time = (datetime.now() - session["start_time"]).total_seconds()
    correct_answers = sum(1 for a in session["answers"] if a["is_correct"])
    accuracy = (correct_answers / len(session["answers"])) * 100 if session["answers"] else 0
    
   
    base_iq = 100
    iq_score = base_iq + (correct_answers / 10) * 30
    
    hard_correct = sum(1 for a in session["answers"] if a["is_correct"])
    hard_total = len(session["answers"])
    
    accuracy_by_difficulty = {
        "Easy": 0,
        "Medium": 0,
        "Hard": int((hard_correct / hard_total * 100) if hard_total > 0 else 0),
    }

    save_leaderboard_entry(request_data.session_id, int(iq_score), accuracy, total_time)
    
    completed_sessions[request_data.session_id] = {
        "session_id": request_data.session_id,
        "total_time": total_time,
        "performance_data": session["response_times"],
        "accuracy_by_difficulty": accuracy_by_difficulty,
        "answers": session["answers"],
        "timestamp": datetime.now().isoformat()
    }
    
  
    del active_sessions[request_data.session_id]
    
    return {
        "session_id": request_data.session_id,
        "iq_score": int(iq_score),
        "accuracy": accuracy,
        "total_time": total_time,
        "correct_answers": correct_answers,
        "accuracy_by_difficulty": accuracy_by_difficulty,
        "performance_data": session["response_times"]
    }

@app.get("/api/leaderboard")
async def get_leaderboard(limit: int = 10):
    """Get global leaderboard"""
    return {"leaderboard": leaderboard_data[:limit]}

@app.get("/api/stats/{session_id}")
async def get_stats(session_id: str):
    """Get session statistics - returns ONLY data from that specific test"""
    if session_id in completed_sessions:
        completed = completed_sessions[session_id]
        return {
            "total_time": completed["total_time"],
            "performance_data": completed["performance_data"],
            "accuracy_by_difficulty": completed["accuracy_by_difficulty"]
        }
    
    # If session still active, return active session data
    for session in active_sessions.values():
        if session["session_id"] == session_id:
            return {
                "total_time": (datetime.now() - session["start_time"]).total_seconds(),
                "performance_data": session["response_times"],
                "accuracy_by_difficulty": {
                    "Easy": 0,
                    "Medium": 0,
                    "Hard": 0
                }
            }
    
    return {"error": "Session not found"}

if __name__ == "__main__":
    import uvicorn
    print("🚀 Starting FastAPI server on http://0.0.0.0:8000")
    print("📝 API docs available at http://localhost:8000/docs")
    print("⚙️  Make sure React frontend is running on port 3000")
    uvicorn.run(app, host="0.0.0.0", port=8000)
