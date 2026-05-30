from fastapi import APIRouter, HTTPException
from models.schemas import UserRegister, UserLogin
from utils.database import get_postgres
from jose import jwt
from dotenv import load_dotenv
import bcrypt
import os

load_dotenv()

router = APIRouter(prefix="/auth", tags=["Authentication"])

def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

def verify_password(plain: str, hashed: str) -> bool:
    return bcrypt.checkpw(plain.encode('utf-8'), hashed.encode('utf-8'))

def create_token(data: dict) -> str:
    return jwt.encode(data, os.getenv("JWT_SECRET"), algorithm="HS256")

@router.post("/register")
def register(user: UserRegister):
    conn = get_postgres()
    cur = conn.cursor()
    try:
        cur.execute("SELECT id FROM users WHERE email=%s", (user.email,))
        if cur.fetchone():
            raise HTTPException(status_code=400, detail="Email already registered")
        hashed = hash_password(user.password)
        cur.execute(
            "INSERT INTO users (name, email, password_hash, role) VALUES (%s,%s,%s,%s) RETURNING id",
            (user.name, user.email, hashed, user.role)
        )
        user_id = cur.fetchone()[0]
        conn.commit()
        token = create_token({"id": user_id, "email": user.email, "role": user.role})
        return {"message": "User registered successfully", "token": token, "role": user.role}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        cur.close()
        conn.close()

@router.post("/login")
def login(user: UserLogin):
    conn = get_postgres()
    cur = conn.cursor()
    try:
        cur.execute("SELECT id, name, password_hash, role FROM users WHERE email=%s", (user.email,))
        row = cur.fetchone()
        if not row or not verify_password(user.password, row[2]):
            raise HTTPException(status_code=401, detail="Invalid email or password")
        token = create_token({"id": row[0], "email": user.email, "role": row[3]})
        return {"message": "Login successful", "token": token, "role": row[3], "name": row[1]}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        cur.close()
        conn.close()