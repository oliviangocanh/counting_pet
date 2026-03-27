import os
import warnings
os.environ["CORE_MODEL_SAM_ENABLED"] = "False"
os.environ["CORE_MODEL_SAM3_ENABLED"] = "False"
os.environ["CORE_MODEL_GAZE_ENABLED"] = "False"
warnings.filterwarnings("ignore")

from flask import Flask, jsonify, send_from_directory
from flask_cors import CORS
import cv2
import base64
import random
import json
import threading

app = Flask(__name__, static_folder="web")
CORS(app)

IMAGES_DIR = os.path.join(os.path.dirname(__file__), "anh_test")
LABELS_FILE = os.path.join(os.path.dirname(__file__), "web", "anh_test", "labels.json")
SUPPORTED = (".jpg", ".jpeg", ".png", ".bmp", ".webp")

with open(LABELS_FILE, encoding="utf-8") as f:
    LABELS = json.load(f)

# Import AI lazy - chỉ load khi gọi lần đầu
_ai_ready = False
_ai_lock = threading.Lock()

def ensure_ai():
    global _ai_ready
    if not _ai_ready:
        with _ai_lock:
            if not _ai_ready:
                global ai_count_animals, ai_annotate_image
                from ai_player import ai_count_animals, ai_annotate_image
                # Warm up model
                from ai_player import get_cached_model
                get_cached_model()
                _ai_ready = True

def get_image_pool():
    return [f for f in os.listdir(IMAGES_DIR)
            if f.lower().endswith(SUPPORTED) and f in LABELS]

@app.route("/")
def index():
    return send_from_directory("web", "index.html")

@app.route("/<path:path>")
def static_files(path):
    return send_from_directory("web", path)

@app.route("/api/status")
def status():
    return jsonify({"ready": _ai_ready})

@app.route("/api/random-image")
def random_image():
    pool = get_image_pool()
    chosen = random.choice(pool)
    return jsonify({"filename": chosen})

@app.route("/api/analyze/<filename>")
def analyze(filename):
    ensure_ai()
    path = os.path.join(IMAGES_DIR, filename)
    if not os.path.exists(path):
        return jsonify({"error": "File not found"}), 404

    result = ai_count_animals(path)
    result["correct"] = LABELS.get(filename, -1)

    annotated = ai_annotate_image(path)
    _, buf = cv2.imencode(".jpg", annotated)
    result["annotated"] = "data:image/jpeg;base64," + base64.b64encode(buf).decode("utf-8")

    return jsonify(result)

@app.route("/api/image/<filename>")
def serve_image(filename):
    return send_from_directory(IMAGES_DIR, filename)

if __name__ == "__main__":
    print("Server chạy tại http://localhost:5000")
    app.run(port=5000, debug=False, threaded=True)
