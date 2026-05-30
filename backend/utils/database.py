from pymongo import MongoClient
from dotenv import load_dotenv
import os
import psycopg2

load_dotenv()

# ─── MongoDB Connection ───────────────────────────────────────
def get_mongodb():
    try:
        client = MongoClient(os.getenv("MONGODB_URL"))
        db = client["complaint_db"]
        # Test connection
        client.admin.command('ping')
        print("✅ MongoDB connected successfully!")
        return db
    except Exception as e:
        print(f"❌ MongoDB connection failed: {e}")
        return None

# ─── PostgreSQL Connection ────────────────────────────────────
def get_postgres():
    try:
        conn = psycopg2.connect(os.getenv("POSTGRES_URL"))
        print("✅ PostgreSQL connected successfully!")
        return conn
    except Exception as e:
        print(f"❌ PostgreSQL connection failed: {e}")
        return None

# ─── Test both connections ────────────────────────────────────
if __name__ == "__main__":
    print("Testing database connections...")
    print("─" * 40)
    mongo_db = get_mongodb()
    pg_conn   = get_postgres()
    print("─" * 40)
    if mongo_db is not None and pg_conn is not None:
        print("🎉 Both databases connected!")
    else:
        print("⚠️  Check your .env file strings")