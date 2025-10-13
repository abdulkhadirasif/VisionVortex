"""
plans.py
----------------------------------------
Generates AI-based personalized growth plans for employees using local Ollama model.
"""

import os
import re
import json
import pandas as pd
import requests
from pathlib import Path
from typing import Dict
from utils.config import SAVE_TO_FILE


# ===============================
# CONFIGURATION
# ===============================
BASE = Path(__file__).resolve().parent.parent
DATA_PATH = BASE / "data" / "zenSkillSphere_Sample_Data.xlsx"
OLLAMA_URL = "http://localhost:11434/api/generate"
OLLAMA_MODEL = "deepseek-r1:1.5b"

_df_cache = None  # Cache DataFrame in memory


# ===============================
# LOAD EMPLOYEE DATA
# ===============================
def load_data() -> pd.DataFrame:
    global _df_cache
    if _df_cache is not None:
        return _df_cache

    if not os.path.exists(DATA_PATH):
        raise FileNotFoundError(f"Excel file not found: {DATA_PATH}")

    df = pd.read_excel(DATA_PATH)
    df.columns = df.columns.str.strip()
    df["Emp Number"] = (
        df["Emp Number"]
        .astype(str)
        .str.replace(r"\.0$", "", regex=True)
        .str.strip()
        .str.replace(r"[^0-9]", "", regex=True)
    )

    _df_cache = df
    return df


# ---------------------
# Build Prompt
# ---------------------
def build_prompt(emp: dict) -> str:
    return f"""   
You are an AI Learning and Development Advisor creating a detailed upskilling plan for an employee.

Your task is to create a **strictly valid JSON object** representing a 6-month personalized growth plan for the given employee.
DO NOT include markdown code fences, explanations, commentary, or any text before or after the JSON.

Use the data provided to create a personalized 6-month structured growth plan in JSON format.
Include ONLY the following sections: technical, behavioral, and domain.

For each section:
1. Provide a short "goal" — what the employee should focus on improving.
2. Provide a realistic "duration" (max 6 months).
3. Under "learning_path", create 2–3 monthly milestones.
   Each milestone must include:
   - "month": specify which months
   - "focus_area": the central skill or topic for that phase
   - "topics": a list of subtopics or concepts to learn
   - "resources": a list of at least 2 resources with title, creator with ONLY YouTube links.

Additional Rules:
- Use only curly braces {{}} for objects, never square brackets `[]` around key-value pairs.
- All keys and string values must be wrapped in double quotes.
- No markdown code fences, no explanation text.
- resources should only be youtuble links with title and creator,No data from elsewhere

These indicate weak areas that require focused improvement and learning interventions.

#Employee Information:
Name: {emp.get('Emp Name', '')}
Role: {emp.get('Role', '')}
KRAs: {emp.get('KRAs', '')}

### PERFORMANCE AREAS
Technical Skills: {emp.get('Technical', '')}
Behavioral Skills: {emp.get('Behavioral', '')}
Domain Expertise: {emp.get('Domain', '')}

Respond with COMPLETE and VALID JSON only.

Ensure to Provide topics along with valid Youtube links with its title and creator
"""


# ---------------------
# Ollama Inference Call
# ---------------------
def call_ollama_inference(prompt: str) -> str:
    payload = {
        "model": OLLAMA_MODEL,
        "prompt": prompt,
        "options": {"temperature": 0.5, "num_predict": 5000},
    }

    try:
        response = requests.post(OLLAMA_URL, json=payload, stream=True, timeout=180)
        response.raise_for_status()
    except Exception as e:
        raise RuntimeError(f"Failed to connect to Ollama: {e}")

    full_output = ""
    print("==== RAW OLLAMA RESPONSE ====")
    for line in response.iter_lines():
        if line:
            try:
                chunk = json.loads(line)
                if "response" in chunk:
                    print(chunk["response"], end="", flush=True)
                    full_output += chunk["response"]
            except json.JSONDecodeError:
                continue
    print("\n==== END RAW OLLAMA RESPONSE ====\n")
    return full_output.strip()



def parse_growth_plan(text: str) -> Dict[str, Dict]:
    """
    Extract structured sections (technical, behavioral, domain)
    regardless of how keys are formatted in the model output.
    """
    text = text.strip().replace("```json", "").replace("```", "").strip()

    # Attempt to find the main JSON body
    start = text.find("{")
    end = text.rfind("}") + 1
    if start == -1 or end == -1:
        return {"technical": {}, "behavioral": {}, "domain": {}}

    candidate = text[start:end]
    candidate = re.sub(r",\s*}", "}", candidate)
    candidate = re.sub(r",\s*]", "]", candidate)

    try:
        parsed = json.loads(candidate)
    except json.JSONDecodeError:
        print("[WARN] JSON malformed — fallback to empty sections.")
        return {"technical": {}, "behavioral": {}, "domain": {}}

    # 🔍 Normalize keys more intelligently (handles underscores, spaces, plurals, etc.)
    normalized = {"technical": {}, "behavioral": {}, "domain": {}}
    for k, v in parsed.items():
        clean_k = k.lower().strip().replace("_", " ").replace("-", " ")

        if any(word in clean_k for word in ["tech", "technical"]):
            normalized["technical"] = v
        elif any(word in clean_k for word in ["behav", "behavior", "behaviour"]):
            normalized["behavioral"] = v
        elif any(word in clean_k for word in ["domain", "expertise", "business knowledge"]):
            normalized["domain"] = v

    return normalized


# ===============================
# SAVE RESPONSE TO FILE
# ===============================
def save_response_to_file(employee_id: str, response: Dict):
    """Save generated growth plan JSON to outputs folder."""
    output_dir = BASE / "outputs"
    output_dir.mkdir(exist_ok=True)

    file_path = output_dir / f"{employee_id}_growth_plan.json"
    with open(file_path, "w", encoding="utf-8") as f:
        json.dump(response, f, indent=2, ensure_ascii=False)

    print(f"✅ Saved growth plan to: {file_path}")
# ---------------------
# Build Plan
# ---------------------
def build_dev_plan(employee_id: str) -> Dict:
    df = load_data()

    emp_id_clean = re.sub(r"[^0-9]", "", str(employee_id)).strip()
    row = df[df["Emp Number"] == emp_id_clean]

    if row.empty:
        raise ValueError(f"No employee found with ID {employee_id}")

    emp = row.iloc[0].to_dict()

    # Call Ollama model
    prompt = build_prompt(emp)
    raw = call_ollama_inference(prompt)
    sections = parse_growth_plan(raw)

    role_val = emp.get("Role") if "Role" in emp and not pd.isna(emp.get("Role")) else emp.get("Band", "")

    # Final structured output
    result = {
        "EmployeeNumber": emp_id_clean,
        "EmployeeName": emp.get("Emp Name", ""),
        "Role": role_val if role_val is not None else "",
        "Technical": sections.get("technical", {}),
        "Behavioral": sections.get("behavioral", {}),
        "Domain": sections.get("domain", {}),
    }

    if SAVE_TO_FILE:
        save_response_to_file(emp_id_clean, result)

    return result


# ===============================
# CLI
# ===============================
if __name__ == "__main__":
    import argparse

    parser = argparse.ArgumentParser(description="Generate AI-based employee development plan.")
    parser.add_argument("--id", "-i", required=True, help="Employee ID to analyze")
    args = parser.parse_args()

    out = build_growth_plan(args.id)
    print(json.dumps(out, indent=2, ensure_ascii=False))
