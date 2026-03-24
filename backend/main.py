from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from routers import projects, generate, payment, auth
import os
from dotenv import load_dotenv

load_dotenv()

app = FastAPI(title="AI Video Studio Backend")
app.mount("/static", StaticFiles(directory="C:/tmp"), name="static")

app.add_middleware(
    CORSMiddleware, 
    allow_origins=[os.getenv("FRONTEND_URL", "*")], 
    allow_credentials=True, 
    allow_methods=["*"], 
    allow_headers=["*"]
)

app.include_router(auth.router, prefix="/api/auth")
app.include_router(projects.router, prefix="/api/projects")
app.include_router(generate.router, prefix="/api/generate")
app.include_router(payment.router, prefix="/api/payment")

@app.get("/")
def read_root():
    return {"status": "AI Video Studio Backend Running"}
