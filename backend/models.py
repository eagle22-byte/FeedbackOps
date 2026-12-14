
from sqlalchemy import Column, Integer, String, Text, DateTime
from sqlalchemy.sql import func
from database import Base


class Feedback(Base):
    __tablename__ = "feedback"

    id = Column(Integer, primary_key=True, index=True)
    customer_name = Column(String(100), nullable=False)
    message = Column(Text, nullable=False)
    category = Column(String(50), default="General")
    priority = Column(String(20), default="Medium")
    status = Column(String(20), default="Open")
    created_at = Column(DateTime(timezone=True), server_default=func.now())
