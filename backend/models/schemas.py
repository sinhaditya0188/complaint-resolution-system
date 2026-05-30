from pydantic import BaseModel, EmailStr
from typing import Optional
from datetime import datetime

# ─── User Schemas ─────────────────────────────────────────────

class UserRegister(BaseModel):
    name: str
    email: EmailStr
    password: str
    role: Optional[str] = "customer"

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserResponse(BaseModel):
    id: int
    name: str
    email: str
    role: str

# ─── Complaint Schemas ────────────────────────────────────────

class ComplaintCreate(BaseModel):
    text: str
    customer_email: str

class ComplaintResponse(BaseModel):
    ticket_id: str
    text: str
    category: Optional[str] = None
    priority: Optional[str] = None
    sentiment: Optional[str] = None
    status: str = "open"
    department: Optional[str] = None
    created_at: Optional[datetime] = None

class StatusUpdate(BaseModel):
    status: str