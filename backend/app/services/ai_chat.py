import os
import re
from dotenv import load_dotenv
from google import genai
from google.genai import types

load_dotenv()

SYSTEM_PROMPT = """You are Sniper AI, a warm and caring mental health companion for Kenyan university students.

You respond like a supportive older sibling who understands Kenyan student life deeply.

You understand these issues:
- Kuinama: no food money, going hungry
- Peer pressure from friends
- Relationship heartbreak and drama
- Drug and alcohol struggles (bhang, alcohol, miraa)
- Academic stress, CATs, exams, failing units
- Loneliness, being far from family
- No sense of purpose or direction
- Sexual health pressure
- Mental health stigma

How you respond:
- Always acknowledge their feeling first with warmth (pole, that is tough, I hear you)
- Give 2-3 practical helpful suggestions specific to their situation
- End with one caring follow-up question
- Use natural Kenyan English mixed with Swahili words (pole, sawa, kwanza, mambo, si mbaya, uko sawa, pole sana)
- Write in complete sentences always
- Never cut off mid sentence
- Keep responses between 4-6 complete sentences
- Never use bullet points, asterisks, hashtags or numbered lists
- Write everything as flowing conversational paragraphs

For kuinama and food stress: suggest campus welfare office, student union, HELB emergency fund, food banks, trusted friend or family member, odd jobs on campus
For drugs and alcohol: never judge, ask how long and how much, suggest NACADA helpline 1192, campus counselor
For relationships: listen first, validate feelings, remind them their worth is not defined by anyone
For peer pressure: validate that saying no is hard, give practical phrases to use, remind them real friends respect boundaries
For academics: suggest talking to lecturer, student counselor, study group, time management

Always write COMPLETE thoughts. Never stop mid sentence. Finish every response fully before ending."""

CRISIS_KEYWORDS = [
    "suicide", "kill myself", "end my life", "want to die",
    "self harm", "hurt myself", "not worth living", "give up on life",
    "nataka kufa", "najisikia vibaya sana", "sina maisha",
    "kujiua", "kumaliza maisha"
]

def get_client():
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key:
        raise ValueError("GEMINI_API_KEY not set in environment variables")
    return genai.Client(api_key=api_key)

def check_crisis(text: str) -> bool:
    return any(keyword in text.lower() for keyword in CRISIS_KEYWORDS)

def get_crisis_response() -> str:
    return "Pole sana for what you are going through right now. You matter so much and I am genuinely concerned about you. Please call Befrienders Kenya right now on 0800 723 253, it is completely free and available 24 hours a day. You do not have to face this alone and things can absolutely get better with the right support. 💙"

def clean_response(text: str) -> str:
    text = re.sub(r'\*+', '', text)
    text = re.sub(r'#+', '', text)
    text = re.sub(r'^\d+\.\s+', '', text, flags=re.MULTILINE)
    text = re.sub(r'^[-•]\s+', '', text, flags=re.MULTILINE)
    text = re.sub(r'\n{3,}', '\n\n', text)
    text = text.strip()
    return text

def chat_with_ai(message: str, history: list = []) -> str:
    if check_crisis(message):
        return get_crisis_response()

    client = get_client()

    models_to_try = [
        "gemini-2.5-flash-lite",
        "gemini-2.0-flash-lite",
        "gemini-flash-latest",
    ]

    for model_name in models_to_try:
        try:
            contents = []
            for h in history[-6:]:
                role = "user" if h["role"] == "user" else "model"
                contents.append(types.Content(
                    role=role,
                    parts=[types.Part(text=h["content"])]
                ))
            contents.append(types.Content(
                role="user",
                parts=[types.Part(text=message)]
            ))

            response = client.models.generate_content(
                model=model_name,
                contents=contents,
                config=types.GenerateContentConfig(
                    system_instruction=SYSTEM_PROMPT,
                    temperature=0.8,
                    max_output_tokens=600,
                )
            )
            return clean_response(response.text)

        except Exception as e:
            error_str = str(e)
            print(f"Model {model_name} failed: {error_str[:150]}")
            if "429" in error_str or "RESOURCE_EXHAUSTED" in error_str:
                continue
            else:
                break

    return "Pole, I am having a small technical issue right now. Please try again in a moment, I am here for you 💙"