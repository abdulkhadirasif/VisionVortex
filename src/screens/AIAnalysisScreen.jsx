import { useState, useEffect, useContext } from "react";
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

// Dummy fallback data
const dummyData = {
  technical: [
    { skill: "Programming", strength: 85, gap: 15 },
    { skill: "System Design", strength: 78, gap: 22 },
    { skill: "Data Structures", strength: 80, gap: 20 },
    { skill: "Problem Solving", strength: 88, gap: 12 },
  ],
  behavioral: [
    { skill: "Leadership", strength: 90, gap: 10 },
    { skill: "Communication", strength: 92, gap: 8 },
    { skill: "Teamwork", strength: 86, gap: 14 },
    { skill: "Adaptability", strength: 82, gap: 18 },
  ],
  domain: [
    { skill: "Finance Domain", strength: 84, gap: 16 },
    { skill: "Compliance", strength: 76, gap: 24 },
    { skill: "Customer Insights", strength: 88, gap: 12 },
    { skill: "Market Trends", strength: 80, gap: 20 },
  ],
};

const AIAnalysisScreen = () => {
  const { backendUrl, userRole, employeeNumber } = useGlobal();
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [displayedText, setDisplayedText] = useState("");
  const [showResults, setShowResults] = useState(false);
  const [analysisData, setAnalysisData] = useState(dummyData);

  const analysisText = "Analyzing performance data and extracting key competencies...";

  // Text animation for analysis
  useEffect(() => {
    if (isAnalyzing) {
      let index = 0;
      const interval = setInterval(() => {
        setDisplayedText(analysisText.slice(0, index));
        index++;
        if (index > analysisText.length) {
          clearInterval(interval);
          fetchAnalysis();
        }
      }, 40);
      return () => clearInterval(interval);
    }
  }, [isAnalyzing]);

  // Fetch API data
  const fetchAnalysis = async () => {
    try {
      const response = await axios.post(`${backendUrl}/analyze`, {
        employeeNumber: employeeNumber,
      });

      const apiData = response.data;
      setAnalysisData(apiData || dummyData); // fallback if empty
    } catch (error) {
      console.error("Error fetching AI analysis:", error);
      setAnalysisData(dummyData);
    } finally {
      setTimeout(() => {
        setIsAnalyzing(false);
        setShowResults(true);
      }, 800);
    }
  };

  const handleAnalyze = () => {
    setIsAnalyzing(true);
    setShowResults(false);
    setDisplayedText("");
  };

  // Chart transformation
  const radarData = (segment) =>
    segment.map((item) => ({
      subject: item.skill,
      value: item.strength,
      fullMark: 100,
    }));

  const getRecommendation = (segment) => {
    const avg = segment.reduce((sum, s) => sum + s.strength, 0) / segment.length;
    if (avg >= 85)
      return "Excellent performance — continue consistent engagement and mentorship.";
    if (avg >= 75)
      return "Strong core skills — focus on refining weaker areas through project exposure.";
    return "Improvement needed — prioritize training and skill development in this area.";
  };

  return (
    <div className="ai-container">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="ai-header"
      >
        <h1 className="ai-title">AI Skills Analysis</h1>
        <p className="ai-subtitle">
          Breakdown of competencies across Technical, Behavioral, and Domain skills
        </p>
        <p className="ai-role">
          <strong>Role:</strong> {userRole || "Employee"} | <strong>ID:</strong> {employeeNumber || "N/A"}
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

      {/* Analyzing animation */}
      {isAnalyzing && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="analyzing-box"
        >
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
            className="gear-icon"
          >
            ⚙️
          </motion.div>
          <p className="analyzing-text">
            {displayedText}
            <motion.span
              animate={{ opacity: [1, 0] }}
              transition={{ duration: 0.5, repeat: Infinity }}
            >
              |
            </motion.span>
          </p>
        </motion.div>
      )}

      {/* Results */}
      {showResults && (
        <div className="results-column">
          {Object.entries(analysisData).map(([category, data], index) => (
            <motion.div
              key={category}
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 + index * 0.2 }}
              className="results-card"
            >
              <h2 className="results-title">
                {category.charAt(0).toUpperCase() + category.slice(1)} Skills
              </h2>
              <ResponsiveContainer width="100%" height={350}>
                <RadarChart data={radarData(data)}>
                  <PolarGrid stroke="#e2e8f0" />
                  <PolarAngleAxis
                    dataKey="subject"
                    tick={{ fill: "#475569", fontSize: 12 }}
                  />
                  <PolarRadiusAxis
                    angle={90}
                    domain={[0, 100]}
                    tick={{ fill: "#94a3b8", fontSize: 11 }}
                  />
                  <Radar
                    name="Strength"
                    dataKey="value"
                    stroke="#3b82f6"
                    fill="#3b82f6"
                    fillOpacity={0.6}
                  />
                </RadarChart>
              </ResponsiveContainer>

              <div className="competency-breakdown">
                {data.map((skill) => (
                  <div key={skill.skill} className="competency-item">
                    <div className="competency-header">
                      <span className="competency-name">{skill.skill}</span>
                      <span className="competency-value">
                        {skill.strength}%
                      </span>
                    </div>
                    <div className="competency-bar-bg">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${skill.strength}%` }}
                        transition={{ duration: 0.8 }}
                        className={`competency-bar ${
                          skill.strength >= 85
                            ? "green"
                            : skill.strength >= 75
                            ? "blue"
                            : "amber"
                        }`}
                      />
                    </div>
                    {skill.gap > 15 && (
                      <div className="gap-warning">
                        ⚠️ Improvement opportunity: {skill.gap}% gap
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <div className="recommendation-box">
                <strong>Recommendation:</strong> {getRecommendation(data)}
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Placeholder */}
      {!showResults && !isAnalyzing && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="ai-placeholder"
        >
          <div className="placeholder-icon">🧠</div>
          <p className="placeholder-text">
            Run the AI analysis to view your detailed competency breakdown
          </p>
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
