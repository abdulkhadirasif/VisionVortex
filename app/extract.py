"""
SkillSphere - Employee AI Summary (Technical / Behavioral / Domain)
Uses local Ollama model (e.g., deepseek-r1:1.5b) for personalized insight generation.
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

# Cache DataFrame in memory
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
You are an AI performance coach.

Your task is to analyze the employee’s feedback and performance data to create three distinct summaries:
1. **Technical Summary** – Focus on technical strengths and improvement areas and Do NOT include any numbers, percentages, or scores.
2. **Behavioral Summary** – Focus on communication, leadership, and teamwork aspects and Do NOT include any numbers, percentages, or scores.
3. **Domain Summary** – Focus on the employee’s understanding of business or product domains and Do NOT include any numbers, percentages, or scores.

STRICT RULES:
- Do NOT include any numbers, percentages, or scores.
- Interpret all numeric data (like 86%, 32%, CX: 83%) qualitatively, e.g., "strong", "developing", "needs focus", etc.
- Use a friendly, conversational tone — write as if you are directly advising the employee.
- Highlight both strengths and development areas in each summary.
- Keep each summary concise (3–4 sentences).
- Never include “data”, “metrics”, or “percentages” in your wording.

### EMPLOYEE PROFILE
Name: {emp.get('Emp Name', '')}
Role/Band: {emp.get('Band', '')}
Project: {emp.get('Project Name', '')}

### FEEDBACK
Manager Feedback: {emp.get('Performance Review Text (Manager)', '')}

### CONTEXT
Achieved Goals: {emp.get('Achieved Goals', '')}
KRAs: {emp.get('KRAs', '')}

### PERFORMANCE AREAS
Technical: {emp.get('Technical', '')}
Behavioral: {emp.get('Behavioral', '')}
Domain: {emp.get('Domain', '')}

Now return the response clearly separated into:
**Technical Summary:** ...
**Behavioral Summary:** ...
**Domain Summary:** ...
"""



# ===============================
# OLLAMA INFERENCE
# ===============================
def call_ollama_inference(prompt: str) -> str:
    payload = {
        "model": OLLAMA_MODEL,
        "prompt": prompt,
        "options": {"temperature": 0.5, "num_predict": 700},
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
# PARSE OUTPUT (SMART)
# ===============================
def parse_three_sections(text: str) -> Dict[str, str]:
    """
    Extract the three required sections even if it's plain text/markdown.
    Looks for "Technical Summary:", "Behavioral Summary:", "Domain Summary:".
    """
    # Normalize headers (strip bold/markdown)
    cleaned = text.replace("**", "")
    # Greedy but safe splits
    tech = ""
    beh = ""
    dom = ""

    # Try regex blocks
    tech_match = re.search(r"Technical Summary:\s*(.*?)(?:Behavioral Summary:|Domain Summary:|$)", cleaned, re.I | re.S)
    beh_match = re.search(r"Behavioral Summary:\s*(.*?)(?:Domain Summary:|$)", cleaned, re.I | re.S)
    dom_match = re.search(r"Domain Summary:\s*(.*)$", cleaned, re.I | re.S)

    if tech_match:
        tech = tech_match.group(1).strip().strip("-").strip()
    if beh_match:
        beh = beh_match.group(1).strip().strip("-").strip()
    if dom_match:
        dom = dom_match.group(1).strip().strip("-").strip()

    # Final polish: collapse excessive whitespace / separators
    def _tidy(s: str) -> str:
        s = re.sub(r"\s+\n", " ", s)
        s = re.sub(r"\n+", " ", s)
        s = re.sub(r"\s{2,}", " ", s)
        return s.strip()

    return {
        "technical": _tidy(tech),
        "behavioral": _tidy(beh),
        "domain": _tidy(dom),
    }

    

# ===============================
# SAVE RESPONSE TO FILE
# ===============================
def save_response_to_file(employee_id: str, response: Dict):
    """Save AI output JSON to a file under /outputs folder (named by Employee ID)."""
    from datetime import datetime
    output_dir = BASE / "outputs"
    output_dir.mkdir(exist_ok=True)

    file_path = output_dir / f"{employee_id}_summary_{datetime.now().strftime('%Y%m%d_%H%M%S')}.json"
    with open(file_path, "w", encoding="utf-8") as f:
        json.dump(response, f, indent=2, ensure_ascii=False)

    print(f"✅ Saved response to: {file_path}")


# ===============================
# MAIN BUILDER
# ===============================
def build_detailed_response(employee_id: str) -> Dict:
    df = load_data()

    # normalize the incoming id
    emp_id_clean = re.sub(r"[^0-9]", "", str(employee_id)).strip()
    row = df[df["Emp Number"] == emp_id_clean]

    if row.empty:
        raise ValueError(f"No employee found with ID {employee_id}")

    emp = row.iloc[0].to_dict()

    # call model
    prompt = build_prompt(emp)
    raw = call_ollama_inference(prompt)
    sections = parse_three_sections(raw)

    # role: prefer "Role" if present, fallback to "Band"
    role_val = emp.get("Role") if "Role" in emp and not pd.isna(emp.get("Role")) else emp.get("Band", "")

    # Build final JSON in your requested shape
    result = {
        "EmployeeNumber": emp_id_clean,
        "EmployeeName": emp.get("Emp Name", ""),
        "Role": role_val if role_val is not None else "",
        "Technical": {
            "metrics_raw": str(emp.get("Technical", "")).strip(),
            "Summary": sections.get("technical", ""),
        },
        "Behavioral": {
            "metrics_raw": str(emp.get("Behavioral", "")).strip(),
            "Summary": sections.get("behavioral", ""),
        },
        "Domain": {
            "metrics_raw": str(emp.get("Domain", "")).strip(),
            "Summary": sections.get("domain", ""),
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
    parser = argparse.ArgumentParser(description="Build detailed JSON (metrics + summaries) for an employee.")
    parser.add_argument("--id", "-i", required=True, help="Employee ID to analyze")
    args = parser.parse_args()

    out = build_detailed_response(args.id)
    print(json.dumps(out, indent=2, ensure_ascii=False))


