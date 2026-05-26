from google import genai
from google.genai import types
import os
from dotenv import load_dotenv

load_dotenv()

client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))

models = [
    "gemini-2.5-flash-lite",
    "gemini-2.5-flash",
    "gemini-3-flash-preview",
    "gemini-flash-lite-latest",
    "gemini-2.0-flash-lite",
    "gemini-flash-latest",
]

for model in models:
    try:
        print(f"Trying {model}...")
        response = client.models.generate_content(
            model=model,
            contents="Say hello in one sentence",
            config=types.GenerateContentConfig(
                max_output_tokens=50,
            )
        )
        print(f"SUCCESS: {response.text}")
        print(f"USE THIS MODEL: {model}")
        break
    except Exception as e:
        err = str(e)
        if "429" in err:
            print(f"QUOTA EXHAUSTED for {model}")
        elif "404" in err:
            print(f"NOT FOUND: {model}")
        else:
            print(f"ERROR: {err[:80]}")