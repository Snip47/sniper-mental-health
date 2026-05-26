from sqlalchemy import Column, Integer, String, DateTime, Text
from sqlalchemy.sql import func
from app.db.database import Base

class MoodEntry(Base):
    __tablename__ = "mood_entries"

    id         = Column(Integer, primary_key=True, index=True)
    username   = Column(String(50))
    mood       = Column(Integer)
    note       = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())