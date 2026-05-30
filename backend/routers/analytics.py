from fastapi import APIRouter
from fastapi.responses import StreamingResponse
from utils.database import get_mongodb
import pandas as pd
import io

router = APIRouter(prefix="/analytics", tags=["Analytics"])

@router.get("/summary")
def get_summary():
    db = get_mongodb()
    complaints = list(db["complaints"].find({}, {"_id": 0}))
    
    if not complaints:
        return {"total": 0, "by_category": {}, "by_priority": {}, "by_status": {}}

    df = pd.DataFrame(complaints)

    return {
        "total": len(df),
        "by_category": df["category"].value_counts().to_dict(),
        "by_priority": df["priority"].value_counts().to_dict(),
        "by_status": df["status"].value_counts().to_dict(),
    }

@router.get("/export")
def export_csv():
    db = get_mongodb()
    complaints = list(db["complaints"].find({}, {"_id": 0}))

    if not complaints:
        return {"message": "No data to export"}

    df = pd.DataFrame(complaints)
    df["created_at"] = df["created_at"].astype(str)
    df["updated_at"] = df["updated_at"].astype(str)

    # Remove unnecessary columns
    cols = ["ticket_id", "customer_email", "category", "priority",
            "sentiment", "status", "created_at", "text"]
    df = df[[c for c in cols if c in df.columns]]

    stream = io.StringIO()
    df.to_csv(stream, index=False)
    stream.seek(0)

    return StreamingResponse(
        iter([stream.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=complaints_report.csv"}
    )