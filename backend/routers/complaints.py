from fastapi import APIRouter, HTTPException
from models.schemas import ComplaintCreate, StatusUpdate
from utils.database import get_mongodb, get_postgres
import google.generativeai as genai
from dotenv import load_dotenv
from datetime import datetime
from utils.email_sender import send_status_email
import os, uuid, json

load_dotenv()

router = APIRouter(prefix="/complaint", tags=["Complaints"])

# Department mapping
DEPT_MAP = {
    "delivery": 1,
    "billing": 2,
    "behavior": 3,
    "technical": 4,
    "general": 5
}

def classify_complaint(text: str) -> dict:
    try:
        genai.configure(api_key=os.getenv("GEMINI_API_KEY"))
        model = genai.GenerativeModel("gemini-1.5-flash")
        prompt = f"""
You are a complaint classification system.
Analyze this complaint and return ONLY a JSON object with these exact keys:
- category: one of [delivery, billing, behavior, technical, general]
- priority: one of [low, medium, high]
- sentiment: one of [positive, neutral, negative]

Complaint: "{text}"

Return ONLY the JSON, no explanation, no markdown.
"""
        response = model.generate_content(prompt)
        result = json.loads(response.text.strip())
        return result
    except Exception as e:
        return {"category": "general", "priority": "medium", "sentiment": "neutral"}

@router.post("/submit")
def submit_complaint(complaint: ComplaintCreate):
    db = get_mongodb()
    try:
        # AI Classification
        ai_result = classify_complaint(complaint.text)
        
        # Generate ticket ID
        ticket_id = "TKT-" + str(uuid.uuid4())[:8].upper()
        
        # Get department
        dept_id = DEPT_MAP.get(ai_result.get("category", "general"), 5)
        
        # Store in MongoDB
        doc = {
            "ticket_id": ticket_id,
            "text": complaint.text,
            "customer_email": complaint.customer_email,
            "category": ai_result.get("category", "general"),
            "priority": ai_result.get("priority", "medium"),
            "sentiment": ai_result.get("sentiment", "neutral"),
            "status": "open",
            "department_id": dept_id,
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow()
        }
        db["complaints"].insert_one(doc)
        
        return {
            "message": "Complaint submitted successfully",
            "ticket_id": ticket_id,
            "category": doc["category"],
            "priority": doc["priority"],
            "sentiment": doc["sentiment"],
            "status": "open"
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/track/{ticket_id}")
def track_complaint(ticket_id: str):
    db = get_mongodb()
    try:
        complaint = db["complaints"].find_one(
            {"ticket_id": ticket_id},
            {"_id": 0}
        )
        if not complaint:
            raise HTTPException(status_code=404, detail="Ticket not found")
        complaint["created_at"] = str(complaint.get("created_at", ""))
        complaint["updated_at"] = str(complaint.get("updated_at", ""))
        return complaint
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/all")
def get_all_complaints():
    db = get_mongodb()
    try:
        complaints = list(db["complaints"].find({}, {"_id": 0}))
        for c in complaints:
            c["created_at"] = str(c.get("created_at", ""))
            c["updated_at"] = str(c.get("updated_at", ""))
        return {"complaints": complaints, "total": len(complaints)}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.patch("/status/{ticket_id}")
def update_status(ticket_id: str, update: StatusUpdate):
    db = get_mongodb()
    try:
        result = db["complaints"].update_one(
            {"ticket_id": ticket_id},
            {"$set": {"status": update.status, "updated_at": datetime.utcnow()}}
        )
        if result.matched_count == 0:
            raise HTTPException(status_code=404, detail="Ticket not found")

        # Email notification bhejo customer ko
        complaint = db["complaints"].find_one({"ticket_id": ticket_id}, {"_id": 0})
        if complaint:
            send_status_email(
                to_email=complaint["customer_email"],
                ticket_id=ticket_id,
                status=update.status
            )

        return {"message": f"Status updated to {update.status}"}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))