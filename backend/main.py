import os
from pathlib import Path

from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from google import genai

BASE_DIR = Path(__file__).resolve().parent.parent
load_dotenv(BASE_DIR / ".env")

api_key = os.getenv("GEMINI_API_KEY")

app = FastAPI(title="MY AI Backend")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://127.0.0.1:8080",
        "http://localhost:8080",
    ],
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)

class ChatRequest(BaseModel):
    message: str

@app.get("/")
def home():
    return {"status": "online", "message": "MY AI Backend is ready"}

@app.get("/health")
def health():
    return {"status": "healthy"}

@app.post("/chat")
def chat(request: ChatRequest):
    if not api_key:
        return {"error": "API key is not configured"}

    if not request.message.strip():
        return {"error": "Please enter a message"}

    try:
        client = genai.Client(api_key=api_key)
        response = client.models.generate_content(
            model="gemini-3.5-flash-lite",
            contents=request.message,
        )
        return {"reply": response.text or "No response received"}

    except Exception as e:
        message = str(e).replace(api_key or "", "[HIDDEN]")
        print("GEMINI ERROR:", type(e).__name__, message, flush=True)
        return {"error": "AI service could not respond. Check Termux logs."}
