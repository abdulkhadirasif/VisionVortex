"""
SkillSphere REST API — Flask version
-----------------------------------
"""

from flask import Flask, request, jsonify
from app.extract import build_detailed_response
from app.plans import build_dev_plan 
from app.manager_analysis import build_manager_summary
from app.skill_taxonomy import build_taxonomy
from flask_cors import CORS

app = Flask(__name__)
CORS(app)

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
        role = str(data.get("role", "")).strip().lower()  # must be explicitly provided

        # Validate required parameters
        if not emp_id:
            return jsonify({"error": "Missing 'employee_id'"}), 400
        if not role:
            return jsonify({"error": "Missing 'role'. Must be 'employee' or 'manager'."}), 400
        if role not in ("employee", "manager"):
            return jsonify({"error": f"Invalid role '{role}'. Must be 'employee' or 'manager'."}), 400

        # Route logic based on role
        if role == "employee":
            result = build_detailed_response(emp_id)
        elif role == "manager":
            result = build_manager_summary(emp_id)

        return jsonify(result), 200

    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route("/growth_plan", methods=["POST"])
def growth_plan():
    try:
        data = request.get_json(force=True)
        emp_id = str(data.get("employee_id", "")).strip()
        role = str(data.get("role", "")).strip().lower()

        # Validation
        if not emp_id:
            return jsonify({"error": "Missing 'employee_id'"}), 400
        if not role:
            return jsonify({"error": "Missing 'role'. Must be 'employee' or 'manager'."}), 400
        if role not in ("employee", "manager"):
            return jsonify({"error": f"Invalid role '{role}'. Must be 'employee' or 'manager'."}), 400

        # Main flow
        if role == "employee":
            result = build_dev_plan(emp_id)
            return jsonify(result), 200  # ✅ Always return something
        elif role == "manager":
            result = {
                "message": "Manager growth plan feature coming soon.",
                "employee_id": emp_id,
                "role": role,
            }
            return jsonify(result), 200  # ✅ Return response for manager path too

        # If none of the above matches (edge case)
        return jsonify({"error": "Unexpected role or missing data"}), 400

    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route("/skills_taxonomy", methods=["POST"])
def skills_taxonomy():
    try:
        data = request.get_json(force=True)
        emp_id = str(data.get("employee_id", "")).strip()
        role = str(data.get("role", "")).strip().lower()

        if not emp_id:
            return jsonify({"error": "Missing employee_id"}), 400

        result = build_taxonomy(emp_id)
        return jsonify(result), 200

    except Exception as e:
        return jsonify({"error": str(e)}), 500



if __name__ == "__main__":
    app.run(host="0.0.0.0", port=8000, debug=True)

