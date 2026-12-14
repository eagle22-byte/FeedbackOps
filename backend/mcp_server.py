
from mcp.server.fastmcp import FastMCP
from sqlalchemy.orm import Session

from database import SessionLocal
from models import Feedback
from mcp.server.transport_security import TransportSecuritySettings
mcp = FastMCP(
    "FeedbackOps",
    transport_security=TransportSecuritySettings(
        enable_dns_rebinding_protection=True,
        allowed_hosts=[
            "feedbackops.onrender.com",
            "feedbackops.onrender.com:*"
        ],
        allowed_origins=[
            "https://feedback-ops-iota.vercel.app"
        ]
    )
)


def serialize_feedback(item):
    return {
        "id": item.id,
        "customer_name": item.customer_name,
        "message": item.message,
        "category": item.category,
        "priority": item.priority,
        "status": item.status,
        "created_at": (
            item.created_at.isoformat()
            if item.created_at else None
        )
    }


@mcp.tool()
def add_feedback(
    customer_name: str,
    message: str,
    category: str = "General",
    priority: str = "Medium"
) -> dict:
    """Add a customer feedback record to FeedbackOps."""

    if priority not in ["Low", "Medium", "High"]:
        return {"error": "Priority must be Low, Medium, or High"}

    db: Session = SessionLocal()
    try:
        item = Feedback(
            customer_name=customer_name,
            message=message,
            category=category,
            priority=priority,
            status="Open"
        )
        db.add(item)
        db.commit()
        db.refresh(item)
        return serialize_feedback(item)
    finally:
        db.close()


@mcp.tool()
def list_feedback() -> list:
    """List all customer feedback records."""

    db: Session = SessionLocal()
    try:
        items = db.query(Feedback).order_by(
            Feedback.id.desc()
        ).all()
        return [serialize_feedback(item) for item in items]
    finally:
        db.close()


@mcp.tool()
def update_feedback(
    feedback_id: int,
    status: str = None,
    priority: str = None,
    category: str = None,
    message: str = None
) -> dict:
    """Update the status, priority, category, or message of feedback."""

    allowed_statuses = ["Open", "In Progress", "Resolved"]
    allowed_priorities = ["Low", "Medium", "High"]

    if status is not None and status not in allowed_statuses:
        return {"error": "Invalid status"}

    if priority is not None and priority not in allowed_priorities:
        return {"error": "Invalid priority"}

    db: Session = SessionLocal()
    try:
        item = db.query(Feedback).filter(
            Feedback.id == feedback_id
        ).first()

        if not item:
            return {"error": "Feedback not found"}

        changes = {
            "status": status,
            "priority": priority,
            "category": category,
            "message": message
        }

        for key, value in changes.items():
            if value is not None:
                setattr(item, key, value)

        db.commit()
        db.refresh(item)
        return serialize_feedback(item)
    finally:
        db.close()


@mcp.tool()
def delete_feedback(feedback_id: int) -> dict:
    """Delete a feedback record using its ID."""

    db: Session = SessionLocal()
    try:
        item = db.query(Feedback).filter(
            Feedback.id == feedback_id
        ).first()

        if not item:
            return {"error": "Feedback not found"}

        db.delete(item)
        db.commit()
        return {
            "success": True,
            "message": f"Feedback {feedback_id} deleted"
        }
    finally:
        db.close()

if __name__ == "__main__":
    mcp.run(transport="stdio")
