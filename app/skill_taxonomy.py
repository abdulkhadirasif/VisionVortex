"""
taxonomy.py
----------------------------------------
Extracts skills taxonomy (strengths, gaps, enhancement areas)
from employee feedback using local Ollama model.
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

_df_cache = None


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


# ===============================
# PROMPT CREATION
# ===============================
def build_prompt(emp: dict) -> str:
    return f"""
You are an AI Learning and Development Advisor, your task is to analyze the employee’s performance feedback and map their strengths,
competency gaps, and enhancement areas to a standardized **Skills Taxonomy**.

The taxonomy includes:
- Leadership
- Communication
- Teamwork
- Technical Depth
- Problem Solving
- Innovation
- Time Management
- Customer Orientation

### INSTRUCTIONS:
1. Analyze all feedback (Manager, Peer).
2. Identify strengths, competency gaps, and enhancement areas.
3. For each item, include:
   - skill: name of the skill (from taxonomy)
   - evidence: a detailed 3-4 lines of summary explaining why
   - 

Keep evidence minimum to 4 lines in a user friendly and poistive approach

### EMPLOYEE DATA
Name: {emp.get('Emp Name', '')}
Role: {emp.get('Role', '')}
Manager Feedback: {emp.get('Performance Review Text (Manager)', '')}
Peer Feedback: {emp.get('Performance Review Text (Peers)', '')}
Goals: {emp.get('Achieved Goals', '')}
KRAs: {emp.get('KRAs', '')}

### PERFORMANCE AREAS
Technical Skills: {emp.get('Technical', '')}
Behavioral Skills: {emp.get('Behavioral', '')}
Domain Expertise: {emp.get('Domain', '')}

### OUTPUT FORMAT (STRICT JSON)
Return only valid JSON as below:
{{
  "strengths": [
    {{"skill": "Leadership", "evidence": "Guides the team effectively"}},
    {{"skill": "Problem Solving", "evidence": "Finds quick solutions to blockers"}}
  ],
  "gaps": [
    {{"skill": "Communication", "evidence": "Needs clearer updates during sprint reviews"}}
  ],
  "enhancement_areas": [
    {{"skill": "Technical Depth", "evidence": "Should focus on advanced automation tools"}}
  ]
}}
"""


# ===============================
# OLLAMA INFERENCE
# ===============================
def call_ollama_inference(prompt: str) -> str:
    payload = {
        "model": OLLAMA_MODEL,
        "prompt": prompt,
        "options": {"temperature": 0.5, "num_predict": 2000},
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


# ===============================
# CLEAN JSON OUTPUT
# ===============================
def clean_json_output(text: str) -> Dict:
    """Extracts valid JSON safely and fixes small format issues."""
    text = text.strip()
    text = re.sub(r"^```[a-zA-Z]*", "", text)
    text = re.sub(r"```$", "", text)

    start = text.find("{")
    end = text.rfind("}") + 1
    if start == -1 or end == -1:
        return {"strengths": [], "gaps": [], "enhancement_areas": []}

    candidate = text[start:end]
    candidate = re.sub(r",\s*}", "}", candidate)
    candidate = re.sub(r",\s*]", "]", candidate)

    try:
        return json.loads(candidate)
    except json.JSONDecodeError as e:
        print(f"[WARN] Failed to parse JSON: {e}")
        return {"strengths": [], "gaps": [], "enhancement_areas": []}


# ===============================
# SAVE RESPONSE TO FILE
# ===============================
def save_response_to_file(employee_id: str, response: Dict):
    """Save taxonomy output JSON to a file under /outputs/taxonomy/ folder."""
    from datetime import datetime
    output_dir = BASE / "outputs" / "taxonomy"
    output_dir.mkdir(parents=True, exist_ok=True)

    file_path = output_dir / f"{employee_id}_taxonomy_{datetime.now().strftime('%Y%m%d_%H%M%S')}.json"
    with open(file_path, "w", encoding="utf-8") as f:
        json.dump(response, f, indent=2, ensure_ascii=False)

    print(f"✅ Saved taxonomy to: {file_path}")


# ===============================
# MAIN BUILDER
# ===============================
def build_taxonomy(employee_id: str) -> Dict:
    df = load_data()
    emp_id_clean = re.sub(r"[^0-9]", "", str(employee_id)).strip()
    row = df[df["Emp Number"] == emp_id_clean]

    if row.empty:
        raise ValueError(f"No employee found with ID {employee_id}")

    emp = row.iloc[0].to_dict()
    prompt = build_prompt(emp)
    raw_output = call_ollama_inference(prompt)
    parsed = clean_json_output(raw_output)

    # 🔹 Normalize structure
    result = {
        "EmployeeNumber": emp_id_clean,
        "EmployeeName": emp.get("Emp Name", ""),
        "Role": emp.get("Role", ""),
        "Taxonomy": {
            "Strengths": parsed.get("strengths", []),
            "Gaps": parsed.get("gaps", []),
            "EnhancementAreas": parsed.get("enhancement_areas", []),
        },
    }

    if SAVE_TO_FILE:
        save_response_to_file(emp_id_clean, result)

    return result


# ===============================
# CLI
# ===============================
if __name__ == "__main__":
    import argparse
    parser = argparse.ArgumentParser(description="Extract skills taxonomy (strengths, gaps, enhancements) for an employee.")
    parser.add_argument("--id", "-i", required=True, help="Employee ID to analyze")
    args = parser.parse_args()

    out = build_taxonomy(args.id)
    print(json.dumps(out, indent=2, ensure_ascii=False))
