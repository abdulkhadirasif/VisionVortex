"""
SkillSphere REST API — Flask version
-----------------------------------
"""

from flask import Flask, request, jsonify
from app.extract import extract_strengths_gaps

app = Flask(__name__)

@app.route("/", methods=["GET"])
def home():
    return jsonify({
        "message": "Welcome to SkillSphere API",
    })

@app.route("/analyze", methods=["POST"])
def analyze():
    try:
        data = request.get_json(force=True)
        emp_id = str(data.get("employee_id", "")).strip()

        if not emp_id:
            return jsonify({"error": "Missing employee_id"}), 400

        result = extract_strengths_gaps(emp_id)
        return jsonify(result), 200

    except Exception as e:
        return jsonify({"error": str(e)}), 500


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=8000, debug=True)

