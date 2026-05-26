from sqlalchemy import Column, Integer, String, DateTime, Text, ForeignKey
from sqlalchemy.sql import func
from app.db.database import Base

class Room(Base):
    __tablename__ = "rooms"

    id          = Column(Integer, primary_key=True, index=True)
    name        = Column(String(100), unique=True)
    description = Column(String(200))
    emoji       = Column(String(10), default="💬")
    created_at  = Column(DateTime(timezone=True), server_default=func.now())

class Message(Base):
    __tablename__ = "messages"

    id         = Column(Integer, primary_key=True, index=True)
    room_id    = Column(Integer, ForeignKey("rooms.id"))
    username   = Column(String(50))
    content    = Column(Text)
    created_at = Column(DateTime(timezone=True), server_default=func.now())