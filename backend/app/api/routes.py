from fastapi import APIRouter, Depends, HTTPException, WebSocket, WebSocketDisconnect
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional, List
import json
import random
from app.db.database import get_db
from app.models.user import User
from app.models.message import Room, Message
from app.models.mood import MoodEntry
from app.services.ai_chat import chat_with_ai

router = APIRouter()

AVATARS = ["🌱", "🌸", "🌙", "⭐", "🦋", "🌈", "🕊️", "🌊", "🍃", "✨"]

class JoinRequest(BaseModel):
    username: Optional[str] = None

class ChatRequest(BaseModel):
    message: str
    history: Optional[List[dict]] = []

class MoodRequest(BaseModel):
    username: str
    mood:     int
    note:     Optional[str] = None

class MessageRequest(BaseModel):
    username: str
    content:  str

class ConnectionManager:
    def __init__(self):
        self.active: dict = {}

    async def connect(self, websocket: WebSocket, room_id: int, username: str):
        await websocket.accept()
        if room_id not in self.active:
            self.active[room_id] = []
        self.active[room_id].append({"ws": websocket, "username": username})

    def disconnect(self, websocket: WebSocket, room_id: int):
        if room_id in self.active:
            self.active[room_id] = [
                c for c in self.active[room_id] if c["ws"] != websocket
            ]

    async def broadcast(self, room_id: int, message: dict):
        if room_id in self.active:
            dead = []
            for conn in self.active[room_id]:
                try:
                    await conn["ws"].send_text(json.dumps(message))
                except:
                    dead.append(conn)
            for d in dead:
                self.active[room_id].remove(d)

manager = ConnectionManager()

@router.get("/")
def health():
    return {"status": "Sniper Mental Health API running ✓"}

@router.post("/join")
def join(request: JoinRequest, db: Session = Depends(get_db)):
    if not request.username:
        adjectives = ["Calm", "Brave", "Gentle", "Hopeful", "Serene", "Caring", "Bright", "Strong", "Wise", "Kind"]
        nouns      = ["Willow", "River", "Meadow", "Sunrise", "Forest", "Ocean", "Star", "Phoenix", "Eagle", "Lion"]
        username   = f"{random.choice(adjectives)}{random.choice(nouns)}{random.randint(10, 99)}"
    else:
        username = request.username[:30]

    existing = db.query(User).filter(User.username == username).first()
    if existing:
        return {"username": username, "avatar": existing.avatar}

    avatar = random.choice(AVATARS)
    user   = User(username=username, avatar=avatar)
    db.add(user)
    db.commit()
    return {"username": username, "avatar": avatar}

@router.get("/rooms")
def get_rooms(db: Session = Depends(get_db)):
    rooms = db.query(Room).all()
    if not rooms:
        default_rooms = [
            Room(name="General Support",     description="A safe space to talk about anything on your mind",      emoji="💬"),
            Room(name="Drugs & Substances",  description="Struggling with alcohol, bhang or drugs? Talk here",   emoji="🌿"),
            Room(name="Relationships",       description="Heartbreak, toxic relationships, family pressure",      emoji="💔"),
            Room(name="Peer Pressure",       description="Feeling pressured by friends? You are not alone",      emoji="🤝"),
            Room(name="Kuinama",             description="No food money? Share your struggles and find support",  emoji="🍽️"),
            Room(name="Academic Pressure",   description="Exams, CATs, failing units, career confusion",         emoji="📚"),
            Room(name="Loneliness",          description="Far from home, feeling isolated or lost",              emoji="🌙"),
            Room(name="Wins & Gratitude",    description="Celebrate small victories together",                   emoji="🌟"),
        ]
        for r in default_rooms:
            db.add(r)
        db.commit()
        rooms = db.query(Room).all()
    return rooms

@router.get("/rooms/{room_id}/messages")
def get_messages(room_id: int, db: Session = Depends(get_db)):
    messages = db.query(Message).filter(
        Message.room_id == room_id
    ).order_by(Message.created_at.desc()).limit(50).all()
    return list(reversed(messages))

@router.post("/rooms/{room_id}/messages")
async def post_message(room_id: int, request: MessageRequest, db: Session = Depends(get_db)):
    if len(request.content.strip()) < 1:
        raise HTTPException(status_code=400, detail="Message cannot be empty")

    msg = Message(
        room_id  = room_id,
        username = request.username,
        content  = request.content[:500]
    )
    db.add(msg)
    db.commit()
    db.refresh(msg)

    await manager.broadcast(room_id, {
        "id":         msg.id,
        "username":   msg.username,
        "content":    msg.content,
        "created_at": str(msg.created_at)
    })

    return msg

@router.websocket("/ws/{room_id}/{username}")
async def websocket_endpoint(websocket: WebSocket, room_id: int, username: str):
    await manager.connect(websocket, room_id, username)
    await manager.broadcast(room_id, {
        "type":    "system",
        "content": f"{username} joined the room 🌱"
    })
    try:
        while True:
            await websocket.receive_text()
    except WebSocketDisconnect:
        manager.disconnect(websocket, room_id)
        await manager.broadcast(room_id, {
            "type":    "system",
            "content": f"{username} left the room"
        })

@router.post("/ai/chat")
def ai_chat(request: ChatRequest):
    if len(request.message.strip()) < 1:
        raise HTTPException(status_code=400, detail="Message cannot be empty")
    response = chat_with_ai(request.message, request.history or [])
    return {"response": response}

@router.post("/mood")
def log_mood(request: MoodRequest, db: Session = Depends(get_db)):
    entry = MoodEntry(
        username = request.username,
        mood     = request.mood,
        note     = request.note
    )
    db.add(entry)
    db.commit()
    db.refresh(entry)
    return entry

@router.get("/mood/{username}")
def get_mood_history(username: str, db: Session = Depends(get_db)):
    entries = db.query(MoodEntry).filter(
        MoodEntry.username == username
    ).order_by(MoodEntry.created_at.desc()).limit(30).all()
    return entries