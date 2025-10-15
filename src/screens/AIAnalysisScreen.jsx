import { useState } from "react";
import { motion } from "framer-motion";
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
} from "recharts";
import axios from "axios";
import { useGlobal } from "../contexts/GlobalContext.jsx";


const AIAnalysisScreen = () => {
  const { backendUrl, employeeNumber, selectedRole } = useGlobal();
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [displayedText, setDisplayedText] = useState("");
  const [analysisData, setAnalysisData] = useState({
    technical: [],
    behavioral: [],
    domain: [],
  });
  const [summaries, setSummaries] = useState({
    technical: "",
    behavioral: "",
    domain: "",
  });
  const [employeeName, setEmployeeName] = useState("");
  const [role, setRole] = useState("");

  const analysisText = "Analyzing performance data and extracting key competencies...";

  // Transform metrics_raw into array of {skill, strength, gap}
  const transformMetrics = (metricsRaw) => {
    if (!metricsRaw) return [];
    const result = [];

    // Check if it's JSON-like (has braces or quotes)
    const isJsonLike = metricsRaw.trim().startsWith("{") || metricsRaw.includes("'");

    if (isJsonLike) {
      // Replace single quotes with double quotes for valid JSON
      const jsonString = metricsRaw
        .replace(/'/g, '"')
        .replace(/,\s*}/g, "}") // remove trailing commas
        .replace(/,\s*$/g, ""); // remove trailing comma at end

      try {
        const obj = JSON.parse(jsonString);
        for (const key in obj) {
          if (!obj.hasOwnProperty(key)) continue;
          const value = parseInt(obj[key].toString().replace("%", "").trim());
          result.push({ skill: key, strength: value, gap: 100 - value });
        }
      } catch (err) {
        console.warn("Failed to parse JSON metrics:", metricsRaw, err);
      }
    } else {
      // Semicolon-separated key: value pairs
      const parts = metricsRaw.split(";").map((p) => p.trim()).filter(Boolean);
      parts.forEach((part) => {
        const colonIndex = part.indexOf(":");
        if (colonIndex === -1) return;
        const key = part.slice(0, colonIndex).trim();
        const value = part.slice(colonIndex + 1).replace("%", "").trim();
        const strength = parseInt(value);
        result.push({ skill: key, strength, gap: 100 - strength });
      });
    }

    return result;
  };



  const fetchAnalysis = async () => {
    setIsAnalyzing(true);
    setShowResults(false);
    setDisplayedText(analysisText);

    try {
      const response = await axios.post(`${backendUrl}/analyze`, {
        employee_id: employeeNumber,
        role: (selectedRole || "").toLowerCase(),
      });

      const apiData = response.data;

      setEmployeeName(apiData.EmployeeName || "");
      setRole(apiData.Role || "");

      setAnalysisData({
        technical: transformMetrics(apiData.Technical?.metrics_raw),
        behavioral: transformMetrics(apiData.Behavioral?.metrics_raw),
        domain: transformMetrics(apiData.Domain?.metrics_raw),
      });

      setSummaries({
        technical: apiData.Technical?.Summary || "",
        behavioral: apiData.Behavioral?.Summary || "",
        domain: apiData.Domain?.Summary || "",
      });

      setTimeout(() => {
        setIsAnalyzing(false);
        setShowResults(true);
      }, 1000);
    } catch (error) {
      console.error("Error fetching AI analysis:", error);
      setIsAnalyzing(false);
    }
  };

  const handleAnalyze = () => {
    fetchAnalysis();
  };

  // Radar chart formatter
  const radarData = (segment) =>
    segment.map((item) => ({
      subject: item.skill,
      value: item.strength,
      fullMark: 100,
    }));

  return (
    <div className="ai-container">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="ai-header">
        <h1 className="ai-title">AI Skills Analysis</h1>
        <p className="ai-subtitle">
          Breakdown of competencies across Technical, Behavioral, and Domain skills
        </p>
        <p className="ai-role">
          <strong>Name:</strong> {employeeName || "Employee"} |{" "}
          <strong>Role:</strong> {role || "Employee"} |{" "}
          <strong>ID:</strong> {employeeNumber || "N/A"}
        </p>
      </motion.div>

      {/* Analyze Button */}
      <div className="ai-action">
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.97 }}
          onClick={handleAnalyze}
          disabled={isAnalyzing}
          className="analyze-button"
        >
          <span>🤖</span>
          {isAnalyzing ? "Analyzing..." : "Run AI Analysis"}
        </motion.button>
      </div>

      {/* Loading Page */}
      {isAnalyzing && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="analyzing-box">
          <motion.div animate={{ rotate: 360 }} transition={{ duration: 2, repeat: Infinity, ease: "linear" }} className="gear-icon">
            ⚙️
          </motion.div>
          <p className="analyzing-text">
            {displayedText}
            <motion.span animate={{ opacity: [1, 0] }} transition={{ duration: 0.5, repeat: Infinity }}>
              |
            </motion.span>
          </p>
        </motion.div>
      )}

      {/* Results Section */}
      {showResults && (
        <div className="results-column">
          {["technical", "behavioral", "domain"].map((category, index) => {
            const data = analysisData[category];
            const summary = summaries[category];
            if (!data || data.length === 0) return null;
            return (
              <motion.div key={category} initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 + index * 0.2 }} className="results-card">
                <h2 className="results-title">{category.charAt(0).toUpperCase() + category.slice(1)} Skills</h2>
                <ResponsiveContainer width="100%" height={350}>
                  <RadarChart data={radarData(data)}>
                    <PolarGrid stroke="#e2e8f0" />
                    <PolarAngleAxis dataKey="subject" tick={{ fill: "#475569", fontSize: 12 }} />
                    <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fill: "#94a3b8", fontSize: 11 }} />
                    <Radar name="Strength" dataKey="value" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.6} />
                  </RadarChart>
                </ResponsiveContainer>

                <div className="competency-breakdown">
                  {data.map((skill, idx) => (
                    <div key={`${skill.skill}-${idx}`} className="competency-item">
                      <div className="competency-header">
                        <span className="competency-name">{skill.skill}</span>
                        <span className="competency-value">{skill.strength}%</span>
                      </div>
                      <div className="competency-bar-bg">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${skill.strength}%` }}
                          transition={{ duration: 0.8 }}
                          className={`competency-bar ${skill.strength >= 85 ? "green" : skill.strength >= 75 ? "blue" : "amber"
                            }`}
                        />
                      </div>
                      {skill.gap > 15 && <div className="gap-warning">⚠️ Improvement opportunity: {skill.gap}% gap</div>}
                    </div>
                  ))}
                </div>

                {summary && <div className="recommendation-box"><strong>Recommendation:</strong> {summary}</div>}
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Placeholder */}
      {!showResults && !isAnalyzing && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="ai-placeholder">
          <div className="placeholder-icon">🧠</div>
          <p className="placeholder-text">Run the AI analysis to view your detailed competency breakdown</p>
        </motion.div>
      )}

      {/* Styles */}
      <style>{`
        .ai-container { padding: 32px; max-width: 900px; margin: 0 auto; font-family: 'Inter', sans-serif; }
        .ai-header { text-align: center; margin-bottom: 32px; }
        .ai-title { font-size: 2rem; font-weight: 700; color: #1e293b; }
        .ai-subtitle, .ai-role { color: #64748b; }
        .ai-action { display: flex; justify-content: center; margin: 24px 0; }
        .analyze-button { background: #3b82f6; color: white; padding: 12px 28px; border-radius: 12px; font-weight: 600; border: none; cursor: pointer; display: flex; align-items: center; gap: 10px; }
        .analyze-button:disabled { background: #94a3b8; cursor: not-allowed; }
        .analyzing-box { display: flex; justify-content: center; align-items: center; gap: 16px; background: #eff6ff; border: 1px solid #bfdbfe; border-radius: 12px; padding: 24px; margin-bottom: 32px; }
        .gear-icon { font-size: 2rem; }
        .results-column { display: flex; flex-direction: column; gap: 40px; }
        .results-card { background: white; border-radius: 16px; box-shadow: 0 6px 16px rgba(0,0,0,0.08); padding: 24px; }
        .competency-header { display: flex; justify-content: space-between; margin-bottom: 6px; }
        .competency-bar-bg { width: 100%; height: 8px; background: #e2e8f0; border-radius: 8px; overflow: hidden; }
        .competency-bar { height: 8px; border-radius: 8px; }
        .green { background: #22c55e; } .blue { background: #3b82f6; } .amber { background: #f59e0b; }
        .gap-warning { font-size: 0.85rem; color: #b45309; background: #fef3c7; padding: 4px 10px; border-radius: 8px; margin-top: 6px; }
        .recommendation-box { background: #f8fafc; border: 1px solid #e2e8f0; padding: 12px; border-radius: 8px; margin-top: 16px; font-size: 0.95rem; color: #334155; }
        .ai-placeholder { text-align: center; padding: 60px 0; background: #f9fafb; border-radius: 12px; }
        .placeholder-icon { font-size: 4rem; margin-bottom: 16px; }
        .placeholder-text { color: #64748b; font-size: 1.1rem; }
      `}</style>
    </div>
  );
};

export default AIAnalysisScreen;
