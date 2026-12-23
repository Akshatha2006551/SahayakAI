
/* =====================================
   SAHAAYA AI - MAIN ELEMENTS
===================================== */

const messages = document.getElementById("messages");
const input = document.getElementById("userInput");

const sendBtn = document.getElementById("sendBtn");
const micBtn = document.getElementById("micBtn");
const stopVoiceBtn = document.getElementById("stopVoiceBtn");

const language = document.getElementById("language");

const silentPanel = document.getElementById("silentPanel");


/* =====================================
   LANGUAGE SETTINGS
===================================== */

const languageCodes = {
    en: "en-IN",
    kn: "kn-IN",
    hi: "hi-IN"
};


/* =====================================
   VOICE RECOGNITION
===================================== */

const SpeechRecognition =
    window.SpeechRecognition ||
    window.webkitSpeechRecognition;

let recognition = null;
let isListening = false;


/* =====================================
   ADD CHAT MESSAGE
===================================== */

function addMessage(text, type) {

    const div = document.createElement("div");

    div.className = type + "-message";

    const p = document.createElement("p");

    p.textContent = text;

    div.appendChild(p);

    messages.appendChild(div);

    messages.scrollTop = messages.scrollHeight;
}


/* =====================================
   GEMINI AI CHAT FUNCTION
===================================== */

async function sendMessage() {

    const message = input.value.trim();

    if (!message) return;

    // Display user message
    addMessage(message, "user");

    input.value = "";

    sendBtn.disabled = true;

    const loading = document.createElement("div");

    loading.className = "bot-message";

    loading.textContent = "Sahaaya AI is thinking...";

    messages.appendChild(loading);

    messages.scrollTop = messages.scrollHeight;

    try {

        const response = await fetch("/chat", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({

                message: message,

                language: language.value

            })

        });

        const data = await response.json();

        if (!response.ok) {

            throw new Error(
                data.reply || "AI service unavailable."
            );

        }

        loading.textContent = data.reply;

        // Speak AI response
        speakResponse(data.reply);

    } catch (error) {

        loading.textContent =
            error.message || "Please try again.";

    } finally {

        sendBtn.disabled = false;

        messages.scrollTop = messages.scrollHeight;

    }
}


/* =====================================
   TEXT TO SPEECH
===================================== */

function speakResponse(text) {

    if (!("speechSynthesis" in window)) return;

    window.speechSynthesis.cancel();

    const speech = new SpeechSynthesisUtterance(text);

    speech.lang =
        languageCodes[language.value] || "en-IN";

    speech.rate = 0.9;

    window.speechSynthesis.speak(speech);
}


/* =====================================
   SEND BUTTON
===================================== */

sendBtn.addEventListener("click", sendMessage);


/* =====================================
   ENTER KEY
===================================== */

input.addEventListener("keydown", function(event) {

    if (event.key === "Enter") {

        event.preventDefault();

        sendMessage();

    }

});


/* =====================================
   START VOICE INPUT
===================================== */

if (SpeechRecognition) {

    recognition = new SpeechRecognition();

    recognition.continuous = false;

    recognition.interimResults = false;

    recognition.onstart = function() {

        isListening = true;

        micBtn.textContent = "🎙 Listening...";

    };

    recognition.onresult = function(event) {

        const transcript =
            event.results[0][0].transcript;

        input.value = transcript;

        sendMessage();

    };

    recognition.onerror = function(event) {

        if (event.error !== "aborted") {

            addMessage(
                "Voice recognition failed. Please try again or type your message.",
                "bot"
            );

        }

    };

    recognition.onend = function() {

        isListening = false;

        micBtn.textContent = "🎙 Speak";

    };

    micBtn.addEventListener("click", function() {

        if (isListening) return;

        recognition.lang =
            languageCodes[language.value] || "en-IN";

        try {

            recognition.start();

        } catch (error) {

            addMessage(
                "Unable to start microphone. Please try again.",
                "bot"
            );

        }

    });

} else {

    micBtn.addEventListener("click", function() {

        addMessage(
            "Your browser does not support voice recognition. Please use text input.",
            "bot"
        );

    });

}


/* =====================================
   STOP VOICE
===================================== */

stopVoiceBtn.addEventListener("click", function() {

    if (recognition && isListening) {

        recognition.stop();

    }

    if ("speechSynthesis" in window) {

        window.speechSynthesis.cancel();

    }

});


/* =====================================
   ACCESSIBILITY - LARGE TEXT
===================================== */

function toggleLargeText() {

    document.body.classList.toggle("large-text");

}


/* =====================================
   ACCESSIBILITY - HIGH CONTRAST
===================================== */

function toggleHighContrast() {

    document.body.classList.toggle("high-contrast");

}


/* =====================================
   SILENT ASSISTANCE
===================================== */

function toggleSilentAssistance() {

    if (!silentPanel) return;

    silentPanel.hidden = !silentPanel.hidden;

}


/* =====================================
   QUICK COMMUNICATION MESSAGES
===================================== */

document.querySelectorAll(".quick-message")
    .forEach(function(button) {

        button.addEventListener("click", function() {

            input.value = button.dataset.message;

            sendMessage();

        });

    });
