# utils/create_sample_data.py
import pandas as pd
from pathlib import Path

BASE = Path(__file__).resolve().parent.parent
DATA_DIR = BASE / "data"
DATA_DIR.mkdir(exist_ok=True)

employees = [
    {"employee_id":"E1001","name":"Asha Rao","role":"Data Analyst","dept":"Analytics","manager":"Priya Sharma","hire_date":"2019-06-12","current_skills":"SQL;Excel;Power BI","aspirations":"Senior Data Analyst","overall_rating":4},
    {"employee_id":"E1002","name":"Manish Kumar","role":"Software Engineer","dept":"Platform","manager":"Rajiv Iyer","hire_date":"2021-03-01","current_skills":"C#;SQL;Azure","aspirations":"Data Engineer","overall_rating":3},
    {"employee_id":"E1003","name":"Kavita Nair","role":"Data Scientist","dept":"Data Science","manager":"Priya Sharma","hire_date":"2018-11-05","current_skills":"Python;ML;Pandas","aspirations":"Lead Data Scientist","overall_rating":4},
    {"employee_id":"E1004","name":"Devansh Patel","role":"BI Analyst","dept":"BI","manager":"Sneha Gupta","hire_date":"2020-09-20","current_skills":"Excel;Power BI;DAX","aspirations":"Senior BI Analyst","overall_rating":3},
    {"employee_id":"E1005","name":"Neha Singh","role":"Product Manager","dept":"Product","manager":"Amrita Das","hire_date":"2017-02-14","current_skills":"Roadmaps;Stakeholder Mgmt","aspirations":"Group PM","overall_rating":4},
]

feedback = [
    {"feedback_id":"F0001","employee_id":"E1001","source":"manager","feedback_text":"Asha produces clear dashboards, great SQL skills. Needs to automate data prep in Python.","date":"2024-06-01","rating":4},
    {"feedback_id":"F0002","employee_id":"E1001","source":"peer","feedback_text":"Solid visualization sense; could improve storytelling of insights for leadership.","date":"2024-06-10","rating":4},
    {"feedback_id":"F0003","employee_id":"E1002","source":"manager","feedback_text":"Manish writes stable services. He lacks experience with data pipelines and Python.","date":"2024-07-05","rating":3},
    {"feedback_id":"F0004","employee_id":"E1002","source":"self","feedback_text":"Want to move to data engineering; learning Spark in evenings.","date":"2024-08-01","rating":3},
    {"feedback_id":"F0005","employee_id":"E1003","source":"manager","feedback_text":"Kavita has strong ML intuition but sometimes skips documenting experiments.","date":"2024-05-15","rating":4},
    {"feedback_id":"F0006","employee_id":"E1003","source":"peer","feedback_text":"Excellent modelling; could mentor juniors more proactively.","date":"2024-06-20","rating":4},
    {"feedback_id":"F0007","employee_id":"E1004","source":"manager","feedback_text":"Devansh is great with DAX but needs to improve SQL query performance.","date":"2024-04-11","rating":3},
    {"feedback_id":"F0008","employee_id":"E1005","source":"manager","feedback_text":"Neha drives product strategy well; could improve stakeholder communication.","date":"2024-03-02","rating":4},
    {"feedback_id":"F0009","employee_id":"E1001","source":"peer","feedback_text":"Asha is always on time and helpful; small improvements in Python scripting will help.","date":"2024-07-02","rating":4},
    {"feedback_id":"F0010","employee_id":"E1004","source":"peer","feedback_text":"Devansh needs to be more proactive sharing insights during sprint demos.","date":"2024-06-18","rating":3},
]

emp_df = pd.DataFrame(employees)
fb_df = pd.DataFrame(feedback)

out_path = DATA_DIR / "employee_data.xlsx"
with pd.ExcelWriter(out_path, engine="openpyxl") as writer:
    emp_df.to_excel(writer, sheet_name="employees", index=False)
    fb_df.to_excel(writer, sheet_name="feedback", index=False)

print(f"Created sample file at: {out_path}")
