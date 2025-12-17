"""
PatternIQ Backend - FastAPI Application
Run with: python app.py
"""
import uvicorn

if __name__ == "__main__":
    # Run the FastAPI app
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8000,
        reload=True,
        log_level="info"
    )
