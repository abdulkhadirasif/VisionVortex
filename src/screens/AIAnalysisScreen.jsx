import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from 'recharts';

const dummySkillsData = [
  { skill: 'Leadership', strength: 85, gap: 15 },
  { skill: 'Communication', strength: 92, gap: 8 },
  { skill: 'Technical', strength: 78, gap: 22 },
  { skill: 'Problem Solving', strength: 88, gap: 12 },
  { skill: 'Teamwork', strength: 90, gap: 10 },
  { skill: 'Time Management', strength: 75, gap: 25 },
];

const AIAnalysisScreen = () => {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [skillsData, setSkillsData] = useState([]);
  const [displayedText, setDisplayedText] = useState('');
  const [showResults, setShowResults] = useState(false);

  const analysisText = 'Analyzing performance data and extracting key competencies...';

  useEffect(() => {
    if (isAnalyzing) {
      let index = 0;
      const interval = setInterval(() => {
        setDisplayedText(analysisText.slice(0, index));
        index++;
        if (index > analysisText.length) {
          clearInterval(interval);
          setTimeout(() => {
            setSkillsData(dummySkillsData);
            setShowResults(true);
            setIsAnalyzing(false);
          }, 500);
        }
      }, 50);
      return () => clearInterval(interval);
    }
  }, [isAnalyzing]);

  const handleAnalyze = () => {
    setIsAnalyzing(true);
    setShowResults(false);
    setDisplayedText('');
  };

  const radarData = skillsData.map((item) => ({
    subject: item.skill,
    value: item.strength,
    fullMark: 100,
  }));

  return (
    <div className="ai-container">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="ai-header">
        <h1 className="ai-title">AI Skills Analysis</h1>
        <p className="ai-subtitle">Extract skills and identify competency gaps</p>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="ai-action">
        <button onClick={handleAnalyze} disabled={isAnalyzing} className="analyze-button">
          <span>🤖</span>
          {isAnalyzing ? 'Analyzing...' : 'Run AI Analysis'}
        </button>
      </motion.div>

      {isAnalyzing && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="analyzing-box">
          <div className="analyzing-content">
            <motion.div animate={{ rotate: 360 }} transition={{ duration: 2, repeat: Infinity, ease: 'linear' }} className="gear-icon">
              ⚙️
            </motion.div>
            <p className="analyzing-text">
              {displayedText}
              <motion.span animate={{ opacity: [1, 0] }} transition={{ duration: 0.5, repeat: Infinity }}>
                |
              </motion.span>
            </p>
          </div>
        </motion.div>
      )}

      {showResults && (
        <div className="results-grid">
          <motion.div initial={{ opacity: 0, x: -50 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }} className="results-card">
            <h2 className="results-title">Skill Strength Profile</h2>
            <ResponsiveContainer width="100%" height={400}>
              <RadarChart data={radarData}>
                <PolarGrid stroke="#cbd5e1" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: '#475569', fontSize: 12 }} />
                <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fill: '#64748b' }} />
                <Radar name="Strength" dataKey="value" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.6} />
              </RadarChart>
            </ResponsiveContainer>
          </motion.div>

          <motion.div initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }} className="results-card">
            <h2 className="results-title">Competency Breakdown</h2>
            <div className="competency-list">
              {skillsData.map((skill, index) => (
                <motion.div
                  key={skill.skill}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 + index * 0.1 }}
                  className="competency-item"
                >
                  <div className="competency-header">
                    <span className="competency-name">{skill.skill}</span>
                    <span className="competency-value">{skill.strength}%</span>
                  </div>
                  <div className="competency-bar-bg">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${skill.strength}%` }}
                      transition={{ duration: 1, delay: 0.5 + index * 0.1 }}
                      className={`competency-bar ${skill.strength >= 85 ? 'green' : skill.strength >= 75 ? 'blue' : 'amber'}`}
                    />
                  </div>
                  {skill.gap > 15 && (
                    <div className="gap-warning">
                      <span>⚠️</span>
                      <span>Improvement opportunity: {skill.gap}% gap</span>
                    </div>
                  )}
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      )}

      {!showResults && !isAnalyzing && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="ai-placeholder">
          <div className="placeholder-icon">🧠</div>
          <p className="placeholder-text">Run AI analysis to extract skills and identify gaps</p>
        </motion.div>
      )}

      {/* CSS in the same file */}
      <style>{`
        .ai-container {
          padding: 32px;
          max-width: 1200px;
          margin: 0 auto;
          font-family: 'Inter', system-ui, sans-serif;
        }
        .ai-header {
          margin-bottom: 32px;
        }
        .ai-title {
          font-size: 2rem;
          font-weight: 700;
          color: #1e293b;
          margin-bottom: 8px;
        }
        .ai-subtitle {
          color: #64748b;
        }
        .ai-action {
          margin-bottom: 32px;
        }
        .analyze-button {
          background: #3b82f6;
          color: white;
          padding: 12px 24px;
          border-radius: 12px;
          font-weight: 600;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 8px;
          border: none;
          transition: background 0.2s;
        }
        .analyze-button:hover {
          background: #2563eb;
        }
        .analyze-button:disabled {
          background: #94a3b8;
          cursor: not-allowed;
        }
        .analyzing-box {
          background: #eff6ff;
          border: 1px solid #bfdbfe;
          border-radius: 12px;
          padding: 32px;
          margin-bottom: 32px;
        }
        .analyzing-content {
          display: flex;
          align-items: center;
          gap: 16px;
        }
        .gear-icon {
          font-size: 2.5rem;
        }
        .analyzing-text {
          font-family: monospace;
          font-size: 1.125rem;
          color: #1e3a8a;
        }
        .results-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 32px;
        }
        @media(min-width: 1024px) {
          .results-grid {
            grid-template-columns: 1fr 1fr;
          }
        }
        .results-card {
          background: white;
          border-radius: 16px;
          box-shadow: 0 10px 20px rgba(0,0,0,0.1);
          padding: 24px;
        }
        .results-title {
          font-size: 1.25rem;
          font-weight: 700;
          color: #1e293b;
          margin-bottom: 16px;
        }
        .competency-list {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }
        .competency-item {
          border-bottom: 1px solid #f1f5f9;
          padding-bottom: 16px;
        }
        .competency-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 8px;
        }
        .competency-name {
          font-weight: 600;
          color: #334155;
        }
        .competency-value {
          font-weight: 500;
          color: #3b82f6;
        }
        .competency-bar-bg {
          width: 100%;
          height: 8px;
          background: #e2e8f0;
          border-radius: 8px;
          overflow: hidden;
          margin-bottom: 8px;
        }
        .competency-bar {
          height: 100%;
          border-radius: 8px;
        }
        .competency-bar.green { background: #22c55e; }
        .competency-bar.blue { background: #3b82f6; }
        .competency-bar.amber { background: #f59e0b; }
        .gap-warning {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 0.875rem;
          color: #b45309;
          background: #fef3c7;
          padding: 4px 12px;
          border-radius: 8px;
          margin-top: 8px;
        }
        .ai-placeholder {
          text-align: center;
          padding: 64px 0;
          background: #f8fafc;
          border-radius: 16px;
        }
        .placeholder-icon {
          font-size: 4rem;
          margin-bottom: 16px;
        }
        .placeholder-text {
          color: #64748b;
          font-size: 1.125rem;
        }
      `}</style>
    </div>
  );
};

export default AIAnalysisScreen;
