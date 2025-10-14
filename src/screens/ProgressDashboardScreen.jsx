import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const initialGoals = [
  { id: 1, name: 'Technical Leadership', progress: 45, target: 100 },
  { id: 2, name: 'Communication Skills', progress: 72, target: 100 },
  { id: 3, name: 'Data Analytics Certification', progress: 38, target: 100 },
  { id: 4, name: 'Project Management', progress: 61, target: 100 },
];

const initialEngagementData = [
  { week: 'Week 1', engagement: 65 },
  { week: 'Week 2', engagement: 72 },
  { week: 'Week 3', engagement: 68 },
  { week: 'Week 4', engagement: 78 },
  { week: 'Week 5', engagement: 82 },
  { week: 'Week 6', engagement: 85 },
];

const getProgressColor = (progress) => {
  if (progress >= 75) return { background: 'linear-gradient(to right, #22c55e, #16a34a)' };
  if (progress >= 50) return { background: 'linear-gradient(to right, #3b82f6, #2563eb)' };
  if (progress >= 25) return { background: 'linear-gradient(to right, #f59e0b, #d97706)' };
  return { background: 'linear-gradient(to right, #ef4444, #b91c1c)' };
};

const getProgressLabel = (progress) => {
  if (progress >= 75) return 'On Track';
  if (progress >= 50) return 'Progressing';
  if (progress >= 25) return 'Needs Attention';
  return 'Behind';
};

const ProgressDashboardScreen = () => {
  const [goals, setGoals] = useState(initialGoals);
  const [engagementData, setEngagementData] = useState(initialEngagementData);
  const [isMonitoring, setIsMonitoring] = useState(false);

  useEffect(() => {
    if (isMonitoring) {
      const interval = setInterval(() => {
        setGoals((prevGoals) =>
          prevGoals.map((goal) => ({
            ...goal,
            progress: Math.min(goal.progress + Math.random() * 2, 100),
          }))
        );

        setEngagementData((prevData) => {
          const lastWeek = parseInt(prevData[prevData.length - 1].week.split(' ')[1]);
          const newEngagement = Math.min(
            Math.max(prevData[prevData.length - 1].engagement + (Math.random() * 6 - 2), 60),
            95
          );

          return [
            ...prevData.slice(-5),
            { week: `Week ${lastWeek + 1}`, engagement: Math.round(newEngagement) },
          ];
        });
      }, 3000);

      return () => clearInterval(interval);
    }
  }, [isMonitoring]);

  const handleStartMonitoring = () => setIsMonitoring(true);

  const averageProgress = Math.round(goals.reduce((sum, g) => sum + g.progress, 0) / goals.length);

  return (
    <div style={{ padding: '2rem', maxWidth: '1280px', margin: '0 auto' }}>
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.875rem', fontWeight: '700', color: '#1e293b', marginBottom: '0.5rem' }}>
          Progress Dashboard
        </h1>
        <p style={{ color: '#475569' }}>Track continuous improvement and engagement metrics</p>

        <br />
        <br />
        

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

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', alignItems: 'center' }}
      >
        <button
          onClick={handleStartMonitoring}
          disabled={isMonitoring}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            padding: '0.75rem 1.5rem',
            borderRadius: '0.5rem',
            fontWeight: '600',
            color: '#fff',
            backgroundColor: isMonitoring ? '#94a3b8' : '#2563eb',
            cursor: isMonitoring ? 'not-allowed' : 'pointer',
            transition: 'background-color 0.2s',
          }}
        >
          <span>📊</span>
          {isMonitoring ? 'Monitoring Active' : 'Start Monitoring'}
        </button>

        {isMonitoring && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            style={{
              display: 'flex',
              gap: '0.5rem',
              alignItems: 'center',
              padding: '0.5rem 1rem',
              borderRadius: '0.5rem',
              border: '1px solid #bbf7d0',
              backgroundColor: '#dcfce7',
            }}
          >
            <motion.div
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
              style={{ width: '0.75rem', height: '0.75rem', borderRadius: '50%', backgroundColor: '#22c55e' }}
            />
            <span style={{ fontSize: '0.875rem', color: '#166534', fontWeight: 500 }}>Live Updates Active</span>
          </motion.div>
        )}
      </motion.div>

      {isMonitoring && (
        <div style={{ display: 'grid', gap: '2rem' }}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}
          >
            {[
              { title: 'Average Progress', value: `${averageProgress}%`, bg: 'linear-gradient(to bottom right,#3b82f6,#2563eb)' },
              { title: 'Goals On Track', value: `${goals.filter((g) => g.progress >= 50).length}/${goals.length}`, bg: 'linear-gradient(to bottom right,#22c55e,#16a34a)' },
              { title: 'Current Engagement', value: `${engagementData[engagementData.length - 1].engagement}%`, bg: 'linear-gradient(to bottom right,#8b5cf6,#7c3aed)' },
              { title: 'Active Plans', value: goals.length, bg: 'linear-gradient(to bottom right,#f59e0b,#d97706)' },
            ].map((card, idx) => (
              <div key={idx} style={{ borderRadius: '1rem', padding: '1.5rem', color: '#fff', background: card.bg }}>
                <div style={{ fontSize: '0.875rem', fontWeight: 500, opacity: 0.9, marginBottom: '0.25rem' }}>{card.title}</div>
                <div style={{ fontSize: '2.25rem', fontWeight: '700' }}>{card.value}</div>
              </div>
            ))}
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            style={{ backgroundColor: '#fff', borderRadius: '1rem', boxShadow: '0 4px 6px rgba(0,0,0,0.1)', padding: '1.5rem' }}
          >
            <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#1e293b', marginBottom: '1.5rem' }}>SMART Goal Progress</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              {goals.map((goal, idx) => (
                <motion.div
                  key={goal.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.4 + idx * 0.1 }}
                  style={{ border: '1px solid #e2e8f0', borderRadius: '0.5rem', padding: '1rem' }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                    <h3 style={{ fontWeight: 600, color: '#1e293b' }}>{goal.name}</h3>
                    <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                      <span
                        style={{
                          fontSize: '0.75rem',
                          fontWeight: 600,
                          padding: '0.25rem 0.75rem',
                          borderRadius: '9999px',
                          backgroundColor: goal.progress >= 75 ? '#d1fae5' : goal.progress >= 50 ? '#dbeafe' : goal.progress >= 25 ? '#fef3c7' : '#fee2e2',
                          color: goal.progress >= 75 ? '#065f46' : goal.progress >= 50 ? '#1e40af' : goal.progress >= 25 ? '#78350f' : '#991b1b',
                        }}
                      >
                        {getProgressLabel(goal.progress)}
                      </span>
                      <span style={{ fontWeight: 700, fontSize: '1rem', color: '#475569' }}>{Math.round(goal.progress)}%</span>
                    </div>
                  </div>
                  <div style={{ width: '100%', height: '0.75rem', borderRadius: '9999px', backgroundColor: '#e2e8f0', overflow: 'hidden' }}>
                    <motion.div
                      animate={{ width: `${goal.progress}%` }}
                      transition={{ duration: 0.5 }}
                      style={{ height: '100%', borderRadius: '9999px', ...getProgressColor(goal.progress) }}
                    />
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            style={{ backgroundColor: '#fff', borderRadius: '1rem', boxShadow: '0 4px 6px rgba(0,0,0,0.1)', padding: '1.5rem' }}
          >
            <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#1e293b', marginBottom: '1.5rem' }}>Engagement Trend</h2>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={engagementData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="week" tick={{ fill: '#475569' }} />
                <YAxis
                  domain={[0, 100]}
                  tick={{ fill: '#64748b' }}
                  label={{ value: 'Engagement %', angle: -90, position: 'insideLeft', fill: '#64748b' }}
                />
                <Tooltip contentStyle={{ backgroundColor: '#fff', border: '1px solid #e2e8f0', borderRadius: '8px' }} />
                <Line type="monotone" dataKey="engagement" stroke="#3b82f6" strokeWidth={3} dot={{ fill: '#3b82f6', r: 5 }} activeDot={{ r: 7 }} />
              </LineChart>
            </ResponsiveContainer>
            <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem', fontSize: '0.875rem', color: '#64748b', alignItems: 'center' }}>
              <span style={{ display: 'inline-block', width: '0.75rem', height: '0.75rem', borderRadius: '50%', backgroundColor: '#3b82f6' }}></span>
              <span>Real-time engagement updates every 3 seconds</span>
            </div>
          </motion.div>
        </div>
      )}

      {!isMonitoring && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ textAlign: 'center', padding: '4rem 0', backgroundColor: '#f1f5f9', borderRadius: '1rem' }}>
          <div style={{ fontSize: '3.75rem', marginBottom: '1rem' }}>📈</div>
          <p style={{ color: '#64748b', fontSize: '1.125rem' }}>Start monitoring to track progress and engagement in real-time</p>
        </motion.div>
      )}
    </div>
  );
};

export default ProgressDashboardScreen;
