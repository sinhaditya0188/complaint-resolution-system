import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from dotenv import load_dotenv
import os

load_dotenv()

def send_status_email(to_email: str, ticket_id: str, status: str):
    try:
        sender = os.getenv("EMAIL_ADDRESS")
        password = os.getenv("EMAIL_PASSWORD")

        if not sender or not password:
            print("⚠️ Email credentials not set in .env")
            return False

        msg = MIMEMultipart("alternative")
        msg["Subject"] = f"Complaint Update — Ticket {ticket_id}"
        msg["From"] = sender
        msg["To"] = to_email

        status_messages = {
            "in_progress": "Your complaint is being reviewed by our team.",
            "resolved": "Your complaint has been resolved. Thank you for your patience.",
            "open": "Your complaint has been received and is in our queue."
        }

        body = f"""
Hello,

Your complaint ticket {ticket_id} has been updated.

Status: {status.upper()}
{status_messages.get(status, '')}

You can track your complaint anytime using your ticket ID.

Thanks,
Complaint Resolution Team
        """

        msg.attach(MIMEText(body, "plain"))

        with smtplib.SMTP_SSL("smtp.gmail.com", 465) as server:
            server.login(sender, password)
            server.sendmail(sender, to_email, msg.as_string())

        print(f"✅ Email sent to {to_email}")
        return True

    except Exception as e:
        print(f"❌ Email failed: {e}")
        return False