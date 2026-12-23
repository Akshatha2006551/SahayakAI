
from flask import Flask, render_template, request, jsonify
from google import genai
from dotenv import load_dotenv
import os

load_dotenv()

app = Flask(__name__)

# Gemini API configuration
api_key = os.getenv("GEMINI_API_KEY")

client = None

if api_key:
    try:
        client = genai.Client(api_key=api_key)
        print("Gemini API initialized successfully.")
    except Exception:
        app.logger.exception("Gemini initialization failed")
else:
    print("WARNING: GEMINI_API_KEY not found.")


# Sahaaya AI system prompt
SYSTEM_PROMPT = """
You are Sahaaya AI, a multilingual emergency
assistance and accessibility assistant for India.

1. Understand English, Kannada and Hindi.
2. Respond in the user's selected language.
3. Give clear, short and calm guidance.
4. Recognize potential emergencies.
5. For immediate emergencies in India, prominently
   advise calling 112.
6. Never claim to have contacted emergency services.
7. Never diagnose medical conditions.
8. Never delay emergency calls.
9. Never invent hospital locations or phone numbers.
10. Respect user privacy.
11. Provide safe and practical guidance.
"""


LANGUAGES = {
    "en": "English",
    "kn": "Kannada",
    "hi": "Hindi"
}


@app.route("/")
def home():
    return render_template("index.html")


# Health check
@app.route("/health")
def health():
    return jsonify({
        "status": "online",
        "application": "Sahaaya AI",
        "gemini_configured": client is not None
    })


# Gemini chatbot
@app.route("/chat", methods=["POST"])
def chat():

    data = request.get_json(silent=True) or {}

    message = data.get("message", "").strip()
    language = data.get("language", "en")

    if not message:
        return jsonify({
            "reply": "Please enter a message."
        }), 400

    if not client:
        return jsonify({
            "reply": "Gemini API key is not configured."
        }), 503

    selected_language = LANGUAGES.get(
        language, "English"
    )

    try:
        prompt = f"""
{SYSTEM_PROMPT}

Respond in {selected_language}.

User message:
{message}
"""

        response = client.models.generate_content(
            model="gemini-3.5-flash-lite",
            contents=prompt
        )

        return jsonify({
            "reply": response.text or "Please try again.",
            "language": language,
            "status": "success"
        })

    except Exception:
        app.logger.exception("Gemini request failed")

        return jsonify({
            "reply": (
                "Sahaaya AI is temporarily unavailable. "
                "For immediate emergencies in India, call 112."
            ),
            "status": "error"
        }), 503


@app.errorhandler(404)
def page_not_found(error):
    return jsonify({
        "error": "Page not found."
    }), 404


@app.errorhandler(500)
def internal_server_error(error):
    return jsonify({
        "error": "Internal server error."
    }), 500


if __name__ == "__main__":
    app.run(
        host="127.0.0.1",
        port=5000,
        debug=True
    )
