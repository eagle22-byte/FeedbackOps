
from contextlib import asynccontextmanager

from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from pydantic import BaseModel, Field
from typing import Optional

from database import Base, engine, get_db
from models import Feedback
from mcp_server import mcp
from mcp.server.transport_security import TransportSecuritySettings

Base.metadata.create_all(bind=engine)

# Build the MCP application before starting FastAPI.
mcp_app = mcp.streamable_http_app(
    transport_security=TransportSecuritySettings(
        allowed_hosts=[
            "feedbackops.onrender.com",
            "feedbackops.onrender.com:*"
        ],
        allowed_origins=[
            "https://feedback-ops-iota.vercel.app"
        ]
    )
)

# Start and stop the MCP session manager with FastAPI.
@asynccontextmanager
async def lifespan(app: FastAPI):
    async with mcp.session_manager.run():
        yield


app = FastAPI(
    title="FeedbackOps API",
    version="1.0.0",
    lifespan=lifespan
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


class FeedbackCreate(BaseModel):
    customer_name: str = Field(min_length=1, max_length=100)
    message: str = Field(min_length=1)
    category: str = "General"
    priority: str = "Medium"


class FeedbackUpdate(BaseModel):
    customer_name: Optional[str] = None
    message: Optional[str] = None
    category: Optional[str] = None
    priority: Optional[str] = None
    status: Optional[str] = None


@app.get("/")
def home():
    return {"message": "FeedbackOps API is running"}


@app.get("/api/feedback")
def get_feedback(db: Session = Depends(get_db)):
    return db.query(Feedback).order_by(
        Feedback.id.desc()
    ).all()


@app.post("/api/feedback", status_code=201)
def create_feedback(
    data: FeedbackCreate,
    db: Session = Depends(get_db)
):
    item = Feedback(**data.model_dump())
    db.add(item)
    db.commit()
    db.refresh(item)
    return item


@app.patch("/api/feedback/{feedback_id}")
def update_feedback(
    feedback_id: int,
    data: FeedbackUpdate,
    db: Session = Depends(get_db)
):
    item = db.query(Feedback).filter(
        Feedback.id == feedback_id
    ).first()

    if not item:
        raise HTTPException(
            status_code=404,
            detail="Feedback not found"
        )

    changes = data.model_dump(exclude_unset=True)

    for key, value in changes.items():
        if value is not None:
            setattr(item, key, value)

    db.commit()
    db.refresh(item)
    return item


@app.delete("/api/feedback/{feedback_id}")
def delete_feedback(
    feedback_id: int,
    db: Session = Depends(get_db)
):
    item = db.query(Feedback).filter(
        Feedback.id == feedback_id
    ).first()

    if not item:
        raise HTTPException(
            status_code=404,
            detail="Feedback not found"
        )

    db.delete(item)
    db.commit()

    return {"message": "Feedback deleted successfully"}


# Mount MCP after the existing API routes.
# MCP endpoint: /mcp
app.mount("/", mcp_app)
