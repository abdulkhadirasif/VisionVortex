import { useState } from 'react';
import { motion } from 'framer-motion';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const dummySentimentData = [
  { department: 'Engineering', positive: 65, neutral: 25, negative: 10 },
  { department: 'Product', positive: 78, neutral: 18, negative: 4 },
  { department: 'Marketing', positive: 58, neutral: 30, negative: 12 },
  { department: 'Operations', positive: 72, neutral: 20, negative: 8 },
  { department: 'Sales', positive: 60, neutral: 28, negative: 12 },
];

const feedbackExamples = [
  {
    original: 'He did okay but could be better at communicating',
    normalized: 'Employee demonstrates adequate performance with opportunities for improvement in communication skills',
    sentiment: 'neutral',
  },
  {
    original: 'Amazing work! Really exceeded expectations',
    normalized: 'Employee consistently delivers exceptional results, surpassing established performance standards',
    sentiment: 'positive',
  },
  {
    original: 'Needs to work on time management, often misses deadlines',
    normalized: 'Employee would benefit from developing time management strategies to improve deadline adherence',
    sentiment: 'negative',
  },
];

const sentimentStyles = {
  positive: { backgroundColor: '#d1fae5', color: '#065f46', borderColor: '#6ee7b7' },
  negative: { backgroundColor: '#fee2e2', color: '#991b1b', borderColor: '#fca5a5' },
  neutral: { backgroundColor: '#f1f5f9', color: '#1e293b', borderColor: '#cbd5e1' },
};

const FeedbackSentimentScreen = () => {
  const [showAnalysis, setShowAnalysis] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const handleAnalyze = () => {
    setIsAnalyzing(true);
    setTimeout(() => {
      setShowAnalysis(true);
      setIsAnalyzing(false);
    }, 1500);
  };

  const getSentimentEmoji = (sentiment) => {
    switch (sentiment) {
      case 'positive':
        return '😊';
      case 'negative':
        return '😟';
      default:
        return '😐';
    }
  };

  return (
    <div style={{ padding: '2rem', maxWidth: '1280px', margin: '0 auto' }}>
     <motion.div
  initial={{ opacity: 0, y: -20 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ duration: 0.6 }}
  style={{
    marginBottom: '2rem',
    backgroundColor: '#f8fafc',
    padding: '1.5rem',
    borderRadius: '1rem',
    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)',
    textAlign: 'center',
  }}
>
  <h1
    style={{
      fontSize: '1.875rem',
      fontWeight: '700',
      color: '#0f172a',
      marginBottom: '0.75rem',
    }}
  >
    Feedback Quality & Sentiment
  </h1>

  <p
    style={{
      color: '#475569',
      fontSize: '1.1rem',
      marginBottom: '1.5rem',
    }}
  >
    Analyze sentiment and normalize feedback across the organization.
  </p>

  <div
    style={{
      display: 'inline-block',
      backgroundColor: '#1e293b',
      color: '#f8fafc',
      fontSize: '1rem',
      fontWeight: '600',
      padding: '0.75rem 1.25rem',
      borderRadius: '9999px',
      boxShadow: '0 2px 6px rgba(30, 41, 59, 0.3)',
      letterSpacing: '0.5px',
      animation: 'pulse 2s infinite',
    }}
  >
    🚧 This feature is under development — Coming Soon!
  </div>

  <style>
    {`
      @keyframes pulse {
        0% { transform: scale(1); opacity: 1; }
        50% { transform: scale(1.05); opacity: 0.8; }
        100% { transform: scale(1); opacity: 1; }
      }
    `}
  </style>
</motion.div>


      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} style={{ marginBottom: '2rem' }}>
        <button
          onClick={handleAnalyze}
          disabled={isAnalyzing || showAnalysis}
          style={{
            backgroundColor: isAnalyzing || showAnalysis ? '#94a3b8' : '#2563eb',
            color: '#fff',
            padding: '0.75rem 1.5rem',
            borderRadius: '0.5rem',
            fontWeight: '600',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            cursor: isAnalyzing || showAnalysis ? 'not-allowed' : 'pointer',
            transition: 'background-color 0.2s',
          }}
        >
          <span>📊</span>
          {isAnalyzing ? 'Analyzing Sentiment...' : 'Analyze Feedback'}
        </button>
      </motion.div>

      {isAnalyzing && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          style={{
            backgroundColor: '#eff6ff',
            border: '1px solid #bfdbfe',
            borderRadius: '0.75rem',
            padding: '2rem',
            marginBottom: '2rem',
            textAlign: 'center',
          }}
        >
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
            style={{ fontSize: '3.75rem', marginBottom: '1rem', display: 'inline-block' }}
          >
            🔄
          </motion.div>
          <p style={{ fontSize: '1.125rem', fontWeight: '500', color: '#1e40af' }}>
            Processing feedback sentiment...
          </p>
        </motion.div>
      )}

      {showAnalysis && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          {/* Sentiment Distribution Chart */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, type: 'spring', stiffness: 100 }}
            style={{ backgroundColor: '#fff', borderRadius: '1rem', boxShadow: '0 4px 6px rgba(0,0,0,0.1)', padding: '1.5rem' }}
          >
            <h2 style={{ fontSize: '1.25rem', fontWeight: '700', color: '#1e293b', marginBottom: '1.5rem' }}>
              Sentiment Distribution by Department
            </h2>
            <ResponsiveContainer width="100%" height={400}>
              <BarChart data={dummySentimentData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="department" tick={{ fill: '#475569' }} />
                <YAxis tick={{ fill: '#64748b' }} label={{ value: 'Percentage', angle: -90, position: 'insideLeft', fill: '#64748b' }} />
                <Tooltip contentStyle={{ backgroundColor: '#fff', border: '1px solid #e2e8f0', borderRadius: '8px' }} />
                <Legend />
                <Bar dataKey="positive" fill="#10b981" name="Positive" radius={[8, 8, 0, 0]} />
                <Bar dataKey="neutral" fill="#94a3b8" name="Neutral" radius={[8, 8, 0, 0]} />
                <Bar dataKey="negative" fill="#ef4444" name="Negative" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </motion.div>

          {/* Feedback Normalization Examples */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            style={{ backgroundColor: '#fff', borderRadius: '1rem', boxShadow: '0 4px 6px rgba(0,0,0,0.1)', padding: '1.5rem' }}
          >
            <h2 style={{ fontSize: '1.25rem', fontWeight: '700', color: '#1e293b', marginBottom: '1.5rem' }}>
              Feedback Normalization Examples
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              {feedbackExamples.map((example, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.5 + index * 0.1 }}
                  style={{
                    border: '1px solid #e2e8f0',
                    borderRadius: '0.75rem',
                    padding: '1.25rem',
                    transition: 'box-shadow 0.2s',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.75rem', fontWeight: '600', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                      Original Feedback
                    </span>
                    <span
                      style={{
                        padding: '0.25rem 0.75rem',
                        borderRadius: '9999px',
                        fontSize: '0.75rem',
                        fontWeight: '600',
                        border: `1px solid ${sentimentStyles[example.sentiment].borderColor}`,
                        backgroundColor: sentimentStyles[example.sentiment].backgroundColor,
                        color: sentimentStyles[example.sentiment].color,
                      }}
                    >
                      {getSentimentEmoji(example.sentiment)} {example.sentiment}
                    </span>
                  </div>
                  <p style={{ color: '#475569', fontStyle: 'italic', marginBottom: '1rem', backgroundColor: '#f8fafc', padding: '0.75rem', borderRadius: '0.5rem' }}>
                    "{example.original}"
                  </p>
                  <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: '0.75rem' }}>
                    <span style={{ fontSize: '0.75rem', fontWeight: '600', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'block', marginBottom: '0.5rem' }}>
                      Normalized Version
                    </span>
                    <p style={{ color: '#1e293b', backgroundColor: '#eff6ff', padding: '0.75rem', borderRadius: '0.5rem' }}>
                      {example.normalized}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Key Insights */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
            style={{
              background: 'linear-gradient(to right, #eff6ff, #e0e7ff)',
              borderRadius: '1rem',
              boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
              padding: '1.5rem',
              border: '1px solid #bfdbfe',
            }}
          >
            <h3 style={{ fontSize: '1.125rem', fontWeight: '700', color: '#1e293b', marginBottom: '0.75rem' }}>Key Insights</h3>
            <ul style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', color: '#475569' }}>
              <li style={{ display: 'flex', gap: '0.5rem', alignItems: 'flex-start' }}>
                <span style={{ color: '#16a34a', marginTop: '0.25rem' }}>✓</span>
                <span>Product department shows the highest positive sentiment (78%)</span>
              </li>
              <li style={{ display: 'flex', gap: '0.5rem', alignItems: 'flex-start' }}>
                <span style={{ color: '#2563eb', marginTop: '0.25rem' }}>✓</span>
                <span>Overall sentiment trends are positive across most departments</span>
              </li>
              <li style={{ display: 'flex', gap: '0.5rem', alignItems: 'flex-start' }}>
                <span style={{ color: '#f59e0b', marginTop: '0.25rem' }}>⚠</span>
                <span>Marketing department has the highest negative feedback rate and may need attention</span>
              </li>
            </ul>
          </motion.div>
        </div>
      )}

      {!showAnalysis && !isAnalyzing && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          style={{
            textAlign: 'center',
            padding: '4rem 0',
            backgroundColor: '#f1f5f9',
            borderRadius: '1rem',
          }}
        >
          <div style={{ fontSize: '3.75rem', marginBottom: '1rem' }}>💬</div>
          <p style={{ color: '#64748b', fontSize: '1.125rem' }}>
            Click the button above to analyze feedback sentiment
          </p>
        </motion.div>
      )}
    </div>
  );
};

export default FeedbackSentimentScreen;
