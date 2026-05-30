import psycopg2
from dotenv import load_dotenv
import os

load_dotenv()

def setup_tables():
    conn = psycopg2.connect(os.getenv("POSTGRES_URL"))
    cur = conn.cursor()

    # Users table
    cur.execute("""
        CREATE TABLE IF NOT EXISTS users (
            id SERIAL PRIMARY KEY,
            name VARCHAR(100) NOT NULL,
            email VARCHAR(100) UNIQUE NOT NULL,
            password_hash VARCHAR(255) NOT NULL,
            role VARCHAR(20) DEFAULT 'customer',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
    """)

    # Departments table
    cur.execute("""
        CREATE TABLE IF NOT EXISTS departments (
            id SERIAL PRIMARY KEY,
            name VARCHAR(100) NOT NULL
        );
    """)

    # Insert default departments
    cur.execute("""
        INSERT INTO departments (name) VALUES
            ('Logistics'),
            ('Billing & Finance'),
            ('Customer Service'),
            ('Technical Support'),
            ('General')
        ON CONFLICT DO NOTHING;
    """)

    conn.commit()
    cur.close()
    conn.close()
    print("✅ Tables created successfully!")
    print("✅ Default departments added!")

if __name__ == "__main__":
    setup_tables()