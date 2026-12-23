
from google import genai
from dotenv import load_dotenv
import os

print("Starting Sahaaya AI Gemini test...")

load_dotenv()

api_key = os.getenv("GEMINI_API_KEY")

if not api_key:
    print("ERROR: API key not found.")
    raise SystemExit(1)

try:
    client = genai.Client(api_key=api_key)

    response = client.models.generate_content(
        model="gemini-3.5-flash-lite",
        contents="Say hello in simple English."
    )

    print("\nSUCCESS! Gemini is connected.")
    print("Gemini response:", response.text)

except Exception as error:
    print("\nGEMINI ERROR:")
    print(type(error).__name__)
    print(str(error))
