import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import axios from 'axios';
import { useEffect } from 'react';

const features = [
  {
    title: 'Performance Data',
    description: 'Import and review HR performance data with sortable tables.',
    icon: '📈',
    path: '/performance',
    color: 'blue',
  },
  {
    title: 'AI Analysis',
    description: 'Extract skills and identify competency gaps using AI insights.',
    icon: '🧠',
    path: '/analysis',
    color: 'purple',
  },
  {
    title: 'Feedback Sentiment',
    description: 'Analyze sentiment and normalize feedback for consistency.',
    icon: '💬',
    path: '/feedback',
    color: 'green',
  },
  {
    title: 'Development Plans',
    description: 'Generate personalized SMART goals and learning paths.',
    icon: '📋',
    path: '/plans',
    color: 'amber',
  },
  {
    title: 'Mentorship',
    description: 'Connect with mentors and visualize career growth paths.',
    icon: '🤝',
    path: '/mentorship',
    color: 'pink',
  },
  {
    title: 'Progress Tracking',
    description: 'Monitor progress and continuous learning milestones.',
    icon: '🎯',
    path: '/progress',
    color: 'cyan',
  },
];

const DashboardScreen = () => {
  const { user } = useAuth();

  useEffect(() => {
    testFunction();
  });

  const testFunction = async () => {
    const response = await axios.get("http://192.168.29.20:8001");
    console.log(response.data.message);
  }

  const gradientColors = {
    blue: 'linear-gradient(to right, #3b82f6, #2563eb)',
    purple: 'linear-gradient(to right, #8b5cf6, #7c3aed)',
    green: 'linear-gradient(to right, #10b981, #059669)',
    amber: 'linear-gradient(to right, #f59e0b, #d97706)',
    pink: 'linear-gradient(to right, #ec4899, #db2777)',
    cyan: 'linear-gradient(to right, #06b6d4, #0e7490)',
  };

  return (
    <div className="dashboard-container">
      {/* Header Section */}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="dashboard-header">
        <h1 className="dashboard-title">
          Welcome back!
        </h1>
        <p className="dashboard-subtitle">
          Your comprehensive performance and growth management dashboard
        </p>
      </motion.div>

      {/* Features Grid */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2, duration: 0.6 }} className="features-grid">
        {features.map((feature, index) => (
          <motion.div
            key={feature.path}
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 + index * 0.1, duration: 0.5 }}
            whileHover={{ scale: 1.03, y: -5 }}
          >
            <Link to={feature.path}>
              <div className="feature-card">
                <div className="feature-header" style={{ background: gradientColors[feature.color] }}>
                  <div className="feature-icon">{feature.icon}</div>
                  <h3 className="feature-title">{feature.title}</h3>
                </div>
                <div className="feature-body">
                  <p className="feature-desc">{feature.description}</p>
                  <div className="feature-link">
                    <span>Explore</span>
                    <span>→</span>
                  </div>
                </div>
              </div>
            </Link>
          </motion.div>
        ))}
      </motion.div>

      {/* Quick Tips Section */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.9, duration: 0.5 }} className="quick-tips">
        <h2 className="tips-title">Quick Tips 💡</h2>
        <ul className="tips-list">
          <li className="tip-item"><span className="tip-icon">✨</span>Start by importing performance data to unlock AI-powered insights.</li>
          <li className="tip-item"><span className="tip-icon">🚀</span>Use the AI analysis to identify skill gaps and improvement areas.</li>
          <li className="tip-item"><span className="tip-icon">🎯</span>Generate personalized SMART development plans based on results.</li>
        </ul>
      </motion.div>

      {/* CSS in same file */}
      <style>{`
        .dashboard-container {
          min-height: 100vh;
          background: linear-gradient(to bottom, #f8fafc, #ffffff);
          padding: 40px 24px;
          font-family: 'Inter', system-ui, sans-serif;
        }
        .dashboard-header {
          max-width: 1120px;
          margin: 0 auto 40px;
          text-align: center;
        }
          .dashboard-container a {
  text-decoration: none; /* removes underline */
  color: inherit; /* keeps text color the same */
}

        @media(min-width: 768px) {
          .dashboard-header { text-align: left; }
        }
        .dashboard-title {
          font-size: 2.5rem;
          font-weight: 800;
          color: #1e293b;
        }
        @media(min-width: 768px) {
          .dashboard-title { font-size: 3rem; }
        }
        .user-name {
          color: #3b82f6;
        }
        .dashboard-subtitle {
          color: #64748b;
          font-size: 1.125rem;
          margin-top: 8px;
        }

        .features-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 32px;
          max-width: 1120px;
          margin: 0 auto;
        }
        @media(min-width: 640px) { .features-grid { grid-template-columns: repeat(2, 1fr); } }
        @media(min-width: 1024px) { .features-grid { grid-template-columns: repeat(3, 1fr); } }

        .feature-card {
          background: white;
          border-radius: 24px;
          box-shadow: 0 10px 25px rgba(0,0,0,0.05);
          border: 1px solid #e2e8f0;
          overflow: hidden;
          transition: all 0.2s;
          cursor: pointer;
        }
        .feature-card:hover { box-shadow: 0 15px 35px rgba(0,0,0,0.1); }

        .feature-header {
          padding: 24px;
          color: white;
        }
        .feature-icon {
          font-size: 2.5rem;
          margin-bottom: 12px;
          transition: transform 0.2s;
        }
        .feature-card:hover .feature-icon { transform: scale(1.1); }
        .feature-title {
          font-size: 1.5rem;
          font-weight: 700;
        }
        .feature-body { padding: 24px; }
        .feature-desc { color: #64748b; margin-bottom: 16px; line-height: 1.5; }
        .feature-link {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          color: #3b82f6;
          font-weight: 600;
          font-size: 0.875rem;
          transition: transform 0.2s;
        }
        .feature-card:hover .feature-link { transform: translateX(4px); }

        .quick-tips {
          max-width: 960px;
          margin: 48px auto 0;
          background: linear-gradient(to right, #eff6ff, #e0f2fe);
          border-radius: 24px;
          padding: 32px;
          border: 1px solid #bfdbfe;
          box-shadow: 0 5px 15px rgba(0,0,0,0.05);
        }
        .tips-title {
          font-size: 1.75rem;
          font-weight: 700;
          color: #1e293b;
          margin-bottom: 20px;
        }
        .tips-list { list-style: none; padding: 0; margin: 0; display: flex; flex-direction: column; gap: 12px; font-size: 1.125rem; color: #334155; }
        .tip-item { display: flex; align-items: start; gap: 8px; }
        .tip-icon { color: #3b82f6; margin-top: 2px; }
      `}</style>
    </div>
  );
};

export default DashboardScreen;
