# app_firebase.py
import os
import json
import hashlib
from datetime import datetime
from joblib import load
from flask import Flask, request, jsonify, render_template
from flask_cors import CORS

# Firebase Admin
import firebase_admin
from firebase_admin import credentials, firestore

# === CONFIG: set these before running ===
SERVICE_ACCOUNT_PATH = os.environ.get("GOOGLE_APPLICATION_CREDENTIALS", "serviceAccount.json")
FIRESTORE_COLLECTION = "detections"   # Firestore collection name
MODEL_PATH = "model/model.joblib"
KEYWORD_PATH = "model/keywords.json"
# ========================================

# Init Flask
app = Flask(__name__, static_folder="static", template_folder="templates")
CORS(app)

# Initialize Firebase Admin
if not firebase_admin._apps:
    try:
        cred = credentials.Certificate(SERVICE_ACCOUNT_PATH)
        firebase_admin.initialize_app(cred)
    except Exception as e:
        print(f"Warning: Could not initialize Firebase Admin SDK: {e}")
        print("Please ensure serviceAccount.json is configured correctly.")

db = firestore.client()

# Load model & keywords
if os.path.exists(MODEL_PATH) and os.path.exists(KEYWORD_PATH):
    model = load(MODEL_PATH)
    with open(KEYWORD_PATH, "r") as f:
        keywords = json.load(f)
else:
    model = None
    keywords = []
    print("Warning: Model or keywords file not found. Analysis will not work.")


# Simple helpers (same as earlier)
def find_highlights(text, keywords):
    highlights = []
    lower = text.lower()
    for kw in keywords:
        start = 0
        while True:
            idx = lower.find(kw.lower(), start)
            if idx == -1:
                break
            highlights.append({"word": text[idx:idx+len(kw)], "start": idx, "end": idx+len(kw)})
            start = idx + len(kw)
    # dedupe by position
    seen = set()
    uniq = []
    for h in highlights:
        k = (h["start"], h["end"])
        if k not in seen:
            seen.add(k)
            uniq.append(h)
    return uniq

SUGGESTED = [
    "Let's keep this respectful.",
    "Please be kind when replying.",
    "I disagree — let's discuss calmly."
]

def detect_type(text):
    text_l = text.lower()
    if any(word in text_l for word in ["kill","hurt","attack"]):
        return "threat"
    if any(word in text_l for word in ["stupid","idiot","loser","useless"]):
        return "insult"
    if any(word in text_l for word in ["shut up","shutup"]):
        return "abuse"
    return "harassment"

# POST /analyze
@app.route("/analyze", methods=["POST"])
def analyze():
    payload = request.json or {}
    message = payload.get("message", "")
    user_id = payload.get("user_id", None)   # optional
    if not isinstance(message, str) or message.strip() == "":
        return jsonify({"error": "message required"}), 400

    clean = message.strip()
    
    if not model or not keywords:
        return jsonify({"error": "ML model not loaded"}), 500

    # model predict probability for toxic class (1)
    prob = float(model.predict_proba([clean])[0][1])
    label = "toxic" if prob >= 0.5 else "safe"

    hits = find_highlights(clean, keywords)
    keyword_boost = min(0.25, 0.05 * len(hits))
    confidence = min(0.99, prob + keyword_boost)
    ttype = detect_type(clean) if label == "toxic" else "neutral"

    result = {
        "label": label,
        "type": ttype,
        "confidence": round(confidence, 2),
        "highlights": hits,
        "suggested_replies": SUGGESTED[:3],
        "alert": True if label == "toxic" else False,
        "timestamp": datetime.utcnow().isoformat() + "Z"
    }

    # Hash message for privacy; do NOT store raw message text in Firestore unless you have consent
    hasher = hashlib.sha256()
    hasher.update(clean.encode("utf-8"))
    message_hash = hasher.hexdigest()

    # Prepare Firestore document
    doc = {
        "message_hash": message_hash,
        "label": result["label"],
        "type": result["type"],
        "confidence": result["confidence"],
        "highlights": result["highlights"],
        "suggested_replies": result["suggested_replies"],
        "alert": result["alert"],
        "timestamp": firestore.SERVER_TIMESTAMP  # server time
    }
    if user_id:
        doc["user_id"] = user_id

    try:
        # Write to Firestore
        if firebase_admin._apps:
            db.collection(FIRESTORE_COLLECTION).add(doc)
    except Exception as e:
        # Log but do not fail the analysis response
        print("Error writing to Firestore:", e)

    return jsonify(result)

@app.route("/health", methods=["GET"])
def health():
    return jsonify({"status": "ok"})

if __name__ == "__main__":
    # Ensure GOOGLE_APPLICATION_CREDENTIALS env var set or SERVICE_ACCOUNT_PATH points to key
    if not os.path.exists(SERVICE_ACCOUNT_PATH) and not os.environ.get("GOOGLE_APPLICATION_CREDENTIALS"):
        print("WARNING: service account file not found at", SERVICE_ACCOUNT_PATH)
        print("Please set GOOGLE_APPLICATION_CREDENTIALS or place serviceAccount.json in root.")

    # Create dummy model/keyword files if they don't exist
    if not os.path.exists("model"):
        os.makedirs("model")
    if not os.path.exists(MODEL_PATH):
        print(f"Warning: Dummy model created at {MODEL_PATH}. Backend will not function correctly.")
        with open(MODEL_PATH, "w") as f: f.write("")
    if not os.path.exists(KEYWORD_PATH):
        print(f"Warning: Dummy keywords file created at {KEYWORD_PATH}. Backend will not function correctly.")
        with open(KEYWORD_PATH, "w") as f: f.write("[]")


    app.run(debug=True, port=5000)