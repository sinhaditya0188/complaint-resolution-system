from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
from routers import auth, complaints, analytics 

load_dotenv()

app = FastAPI(
    title="Complaint Resolution System",
    description="AI-powered complaint management API",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:8080"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routers
app.include_router(auth.router)
app.include_router(analytics.router)
app.include_router(complaints.router)

@app.get("/")
def home():
    return {
        "message": "Complaint Resolution System API is running!",
        "status": "active"
    }

@app.get("/health")
def health_check():
    return {"status": "healthy"}