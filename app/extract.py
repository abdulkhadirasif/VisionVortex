
"""
Reads employee data (Excel), gives feedback for a given employee_id,
and calls the Hugging Face Inference API (Zephyr model) to extract strengths/gaps/summary.
"""

import json
import os
from pathlib import Path
from typing import Any, Dict, List
import pandas as pd

from huggingface_hub import InferenceClient
from utils.config import HF_TOKEN, HF_MODEL



# Data loading
BASE = Path(__file__).resolve().parent.parent
DATA_XLSX = BASE / "data" / "employee_data.xlsx"


def load_data():
    """Load employee and feedback data from Excel"""
    if DATA_XLSX.exists():
        xls = pd.read_excel(DATA_XLSX, sheet_name=None)
        lower = {k.lower(): k for k in xls.keys()}
        employees = xls.get(lower.get("employees", ""), pd.DataFrame())
        feedback = xls.get(lower.get("feedback", ""), pd.DataFrame())
        return employees, feedback
    else:
        emp_csv = BASE / "data" / "employees.csv"
        fb_csv = BASE / "data" / "feedback.csv"
        emp_df = pd.read_csv(emp_csv) if emp_csv.exists() else pd.DataFrame()
        fb_df = pd.read_csv(fb_csv) if fb_csv.exists() else pd.DataFrame()
        return emp_df, fb_df


# Prompt template
PROMPT_TEMPLATE = """
You are an expert growth coach. Given the employee role and the following feedback snippets, extract:

1) Top strengths (concise list)
2) Top gaps / improvement areas (concise list)
3) A 3–4 sentence human-friendly summary.

Return only VALID JSON with these exact keys: "strengths", "gaps", "summary".

Context:
Role: {role}
Employee name: {name}
Feedback:
{feedback}

"""


def build_prompt(name: str, role: str, feedback_text: str) -> str:
    return PROMPT_TEMPLATE.format(
        name=name or "Unknown",
        role=role or "Unknown",
        feedback=feedback_text or "No feedback provided."
    )


# Hugging Face Inference
def call_hf_inference(prompt: str) -> str:

    # Create client for Zephyr or any chat-style model
    client = InferenceClient(model=HF_MODEL, token=HF_TOKEN)
    response = client.chat_completion(
        messages=[
            {"role": "system", "content": "You are an expert career coach helping summarize employee feedback into strengths and gaps."},
            {"role": "user", "content": prompt},
        ],
        max_tokens=400,
        temperature=0.4,
        top_p=0.9,
    )

    # The response is a ChatCompletion object; extract text content
    try:
        if hasattr(response, "choices"):
            # huggingface_hub >= 0.23 returns .choices[0].message.content
            return response.choices[0].message["content"]
        elif isinstance(response, dict) and "generated_text" in response:
            return response["generated_text"]
        elif isinstance(response, str):
            return response
        else:
            return str(response)
    except Exception:
        return str(response)



# JSON Parsing
def extract_json_from_text(text: str) -> Dict[str, Any]:
    """Try to extract JSON from model output."""
    text = text.strip()
    try:
        start = text.index("{")
        end = text.rindex("}") + 1
        candidate = text[start:end]
        parsed = json.loads(candidate)
        if isinstance(parsed, dict):
            return parsed
    except Exception:
        pass

    # fallback simple output
    return {
        "strengths": [],
        "gaps": [],
        "summary": text[:400] + "..." if len(text) > 400 else text
    }


# Main extraction function
def extract_strengths_gaps(employee_id: str) -> Dict[str, Any]:
    """Aggregates feedback for an employee and calls the model."""
    employees, feedback = load_data()

    if employees is None or employees.empty:
        raise RuntimeError("Employee data not found or empty.")
    if feedback is None or feedback.empty:
        raise RuntimeError("Feedback data not found or empty.")

    emp_row = employees[employees["employee_id"] == employee_id]
    if emp_row.empty:
        raise ValueError(f"No employee found with ID {employee_id}")

    emp = emp_row.iloc[0].to_dict()
    name = emp.get("name", "")
    role = emp.get("role", "")

    fb_rows = feedback[feedback["employee_id"] == employee_id]
    feedback_text = "\n\n".join(fb_rows["feedback_text"].astype(str).tolist()) if not fb_rows.empty else ""

    prompt = build_prompt(name, role, feedback_text)
    model_output = call_hf_inference(prompt)
    parsed = extract_json_from_text(model_output)

    return {
        "employee_id": employee_id,
        "name": name,
        "role": role,
        "strengths": parsed.get("strengths", []),
        "gaps": parsed.get("gaps", []),
        "summary": parsed.get("summary", "")
    }


# -------------------------
# CLI quick test
# -------------------------
if __name__ == "__main__":
    import argparse
    parser = argparse.ArgumentParser()
    parser.add_argument("--id", "-i", default="E1001", help="Employee ID to analyze")
    args = parser.parse_args()

    result = extract_strengths_gaps(args.id)
    print(json.dumps(result, indent=2, ensure_ascii=False))
