import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const dummyPlans = [
  {
    id: 1,
    goal: 'Improve technical leadership skills and lead 2 major projects',
    timeline: '6 months',
    resources: [
      'LinkedIn Learning: Technical Leadership Course',
      'Book: "The Manager\'s Path" by Camille Fournier',
      'Internal mentorship program',
    ],
    actions: [
      'Complete leadership training by Month 2',
      'Shadow senior technical lead for 1 month',
      'Lead first project kickoff by Month 3',
      'Present project outcomes to stakeholders',
    ],
  },
  {
    id: 2,
    goal: 'Enhance communication skills to achieve 95% stakeholder satisfaction',
    timeline: '4 months',
    resources: [
      'Toastmasters International membership',
      'Communication workshop series',
      'Executive presentation coaching',
    ],
    actions: [
      'Join weekly Toastmasters sessions',
      'Deliver 3 major presentations',
      'Conduct stakeholder feedback surveys',
      'Implement feedback improvements',
    ],
  },
  {
    id: 3,
    goal: 'Master advanced data analytics and achieve certification',
    timeline: '8 months',
    resources: [
      'Coursera: Google Data Analytics Certificate',
      'Kaggle practice datasets',
      'Internal data team mentorship',
    ],
    actions: [
      'Complete online certification by Month 4',
      'Work on 5 real-world analysis projects',
      'Present insights to data team monthly',
      'Obtain Google Data Analytics certificate',
    ],
  },
];

const PlanGeneratorScreen = () => {
  const [plans, setPlans] = useState([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [flippedCards, setFlippedCards] = useState({});

  const handleGenerate = () => {
    setIsGenerating(true);
    setTimeout(() => {
      setPlans(dummyPlans);
      setIsGenerating(false);
    }, 2000);
  };

  const toggleCard = (id) => {
    setFlippedCards((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  return (
    <div className="plan-container">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="plan-header">
        <h1 className="plan-title">Personalized Development Plan</h1>
        <p className="plan-subtitle">Generate SMART goals tailored to individual needs</p>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="plan-button-wrapper">
        <button onClick={handleGenerate} disabled={isGenerating || plans.length > 0} className="plan-button">
          <span>✨</span>
          {isGenerating ? 'Generating Plans...' : 'Generate Plan'}
        </button>
      </motion.div>

      {isGenerating && (
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="plan-loading">
          <motion.div
            animate={{ scale: [1, 1.2, 1], rotate: [0, 180, 360] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="loading-icon"
          >
            🎯
          </motion.div>
          <p className="loading-text">Creating personalized development plans...</p>
        </motion.div>
      )}

      <AnimatePresence>
        {plans.length > 0 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="plan-grid">
            {plans.map((plan, index) => (
              <motion.div
                key={plan.id}
                initial={{ opacity: 0, y: 50, rotateY: 0 }}
                animate={{ opacity: 1, y: 0, rotateY: flippedCards[plan.id] ? 180 : 0 }}
                transition={{ delay: index * 0.2, duration: 0.6, rotateY: { duration: 0.6 } }}
                style={{ transformStyle: 'preserve-3d' }}
                className="plan-card"
                onClick={() => toggleCard(plan.id)}
              >
                <div
                  className="card-front"
                  style={{
                    backfaceVisibility: 'hidden',
                    transform: flippedCards[plan.id] ? 'rotateY(180deg)' : 'rotateY(0deg)',
                  }}
                >
                  <div className="card-front-content">
                    <div className="card-front-header">
                      <div className="card-icon">🎯</div>
                      <span className="card-timeline">{plan.timeline}</span>
                    </div>
                    <h3 className="card-goal">{plan.goal}</h3>
                    <div className="card-click-hint">Click to view details</div>
                  </div>
                </div>

                <div
                  className="card-back"
                  style={{
                    backfaceVisibility: 'hidden',
                    transform: flippedCards[plan.id] ? 'rotateY(0deg)' : 'rotateY(-180deg)',
                  }}
                >
                  <div className="card-back-content">
                    <div className="resources">
                      <h4>📚 Learning Resources</h4>
                      <ul>
                        {plan.resources.map((r, idx) => (
                          <li key={idx}><span>•</span>{r}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="actions">
                      <h4>✅ Action Items</h4>
                      <ul>
                        {plan.actions.map((a, idx) => (
                          <li key={idx}><span>→</span>{a}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="flip-hint">Click to flip back</div>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {!plans.length && !isGenerating && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="plan-placeholder">
          <div className="placeholder-icon">📋</div>
          <p className="placeholder-text">Generate personalized development plans with SMART goals</p>
        </motion.div>
      )}

      <style>{`
        .plan-container {
          max-width: 1120px;
          margin: 0 auto;
          padding: 32px 24px;
          font-family: 'Inter', system-ui, sans-serif;
        }
        .plan-header { margin-bottom: 32px; }
        .plan-title { font-size: 2rem; font-weight: 700; color: #1e293b; margin-bottom: 8px; }
        .plan-subtitle { color: #64748b; font-size: 1rem; }

        .plan-button-wrapper { margin-bottom: 32px; }
        .plan-button {
          background: #3b82f6;
          color: white;
          padding: 12px 24px;
          font-weight: 600;
          border: none;
          border-radius: 12px;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 8px;
          transition: background 0.2s;
        }
        .plan-button:hover { background: #2563eb; }
        .plan-button:disabled { background: #94a3b8; cursor: not-allowed; }

        .plan-loading {
          background: #eff6ff;
          border: 1px solid #bfdbfe;
          border-radius: 12px;
          padding: 32px;
          margin-bottom: 32px;
          text-align: center;
        }
        .loading-icon { font-size: 3rem; margin-bottom: 16px; display: inline-block; }
        .loading-text { font-size: 1rem; font-weight: 500; color: #1e40af; }

        .plan-grid { display: grid; gap: 24px; grid-template-columns: 1fr; }
        @media(min-width: 768px){ .plan-grid { grid-template-columns: repeat(2,1fr); } }
        @media(min-width: 1024px){ .plan-grid { grid-template-columns: repeat(3,1fr); } }

        .plan-card {
          position: relative;
          height: 380px;
          cursor: pointer;
          perspective: 1000px;
        }
        .card-front, .card-back {
          position: absolute;
          inset: 0;
          border-radius: 16px;
          box-shadow: 0 5px 15px rgba(0,0,0,0.1);
        }

        .card-front-content {
          height: 100%;
          padding: 24px;
          display: flex;
          flex-direction: column;
          background: linear-gradient(to bottom right, #3b82f6, #1e40af);
          color: white;
        }
        .card-front-header { display: flex; justify-content: space-between; margin-bottom: 16px; }
        .card-icon { font-size: 2rem; }
        .card-timeline { background: rgba(255,255,255,0.2); padding: 4px 12px; border-radius: 9999px; font-weight: 600; font-size: 0.875rem; }
        .card-goal { font-size: 1.125rem; font-weight: 700; margin-bottom: auto; }
        .card-click-hint { font-size: 0.875rem; opacity: 0.9; text-align: center; border-top: 1px solid rgba(255,255,255,0.2); padding-top: 16px; }

        .card-back-content {
          height: 100%;
          padding: 24px;
          background: white;
          overflow-y: auto;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
        }
        .resources h4, .actions h4 { font-weight: 700; margin-bottom: 8px; }
        ul { padding-left: 16px; margin: 0; }
        li { margin-bottom: 8px; display: flex; align-items: flex-start; gap: 8px; color: #334155; font-size: 0.875rem; }
        .flip-hint { font-size: 0.75rem; text-align: center; color: #64748b; margin-top: 16px; border-top: 1px solid #e2e8f0; padding-top: 16px; }

        .plan-placeholder { text-align: center; padding: 64px; background: #f1f5f9; border-radius: 16px; }
        .placeholder-icon { font-size: 4rem; margin-bottom: 16px; }
        .placeholder-text { font-size: 1rem; color: #64748b; }
      `}</style>
    </div>
  );
};

export default PlanGeneratorScreen;
