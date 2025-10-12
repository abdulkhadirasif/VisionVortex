import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const dummyData = [
  { id: 1, name: 'Sarah Johnson', score: 92, feedback: 'Excellent leadership and communication skills. Strong project delivery.', department: 'Engineering', date: '2025-09-15' },
  { id: 2, name: 'Michael Chen', score: 88, feedback: 'Great technical abilities, needs improvement in team collaboration.', department: 'Engineering', date: '2025-09-10' },
  { id: 3, name: 'Emily Rodriguez', score: 95, feedback: 'Outstanding performance, exceptional problem-solving skills.', department: 'Product', date: '2025-09-20' },
  { id: 4, name: 'David Park', score: 78, feedback: 'Good effort but needs to improve time management and prioritization.', department: 'Marketing', date: '2025-09-05' },
  { id: 5, name: 'Lisa Thompson', score: 91, feedback: 'Strong analytical skills and attention to detail. Great team player.', department: 'Operations', date: '2025-09-18' },
];

const scoreStyles = (score) => {
  if (score >= 90) return { backgroundColor: '#d1fae5', color: '#065f46' }; // green
  if (score >= 80) return { backgroundColor: '#dbeafe', color: '#1e40af' }; // blue
  return { backgroundColor: '#fef3c7', color: '#78350f' }; // amber
};

const PerformanceDataScreen = () => {
  const [data, setData] = useState([]);
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
  const [isImporting, setIsImporting] = useState(false);

  const handleImport = () => {
    setIsImporting(true);
    setTimeout(() => {
      setData(dummyData);
      setIsImporting(false);
    }, 2000);
  };

  const handleSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') direction = 'desc';
    setSortConfig({ key, direction });

    const sortedData = [...data].sort((a, b) => {
      if (a[key] < b[key]) return direction === 'asc' ? -1 : 1;
      if (a[key] > b[key]) return direction === 'asc' ? 1 : -1;
      return 0;
    });
    setData(sortedData);
  };

  const getSortIcon = (key) => {
    if (sortConfig.key !== key) return '↕️';
    return sortConfig.direction === 'asc' ? '↑' : '↓';
  };

  return (
    <div style={{ padding: '2rem', maxWidth: '1280px', margin: '0 auto' }}>
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} style={{ marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.875rem', fontWeight: '700', color: '#1e293b', marginBottom: '0.5rem' }}>
          Performance Data Ingestion
        </h1>
        <p style={{ color: '#475569' }}>Import and review HR performance data</p>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} style={{ marginBottom: '1.5rem' }}>
        <button
          onClick={handleImport}
          disabled={isImporting || data.length > 0}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            padding: '0.75rem 1.5rem',
            borderRadius: '0.5rem',
            fontWeight: '600',
            color: '#fff',
            backgroundColor: isImporting || data.length > 0 ? '#94a3b8' : '#2563eb',
            cursor: isImporting || data.length > 0 ? 'not-allowed' : 'pointer',
            transition: 'background-color 0.2s',
          }}
        >
          {isImporting ? (
            <>
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                style={{ width: '1.25rem', height: '1.25rem', border: '2px solid #fff', borderTop: '2px solid transparent', borderRadius: '50%' }}
              />
              Importing Data...
            </>
          ) : (
            <>
              <span>📤</span>
              Import HR Data
            </>
          )}
        </button>
      </motion.div>

      <AnimatePresence>
        {isImporting && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            style={{
              backgroundColor: '#eff6ff',
              border: '1px solid #bfdbfe',
              borderRadius: '0.75rem',
              padding: '2rem',
              marginBottom: '1.5rem',
              textAlign: 'center',
            }}
          >
            <motion.div animate={{ y: [0, -10, 0] }} transition={{ duration: 1.5, repeat: Infinity }} style={{ fontSize: '3.75rem', marginBottom: '1rem' }}>
              📊
            </motion.div>
            <p style={{ fontSize: '1.125rem', fontWeight: '500', color: '#1e40af' }}>
              Analyzing performance data...
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {data.length > 0 && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }} style={{ backgroundColor: '#fff', borderRadius: '1rem', boxShadow: '0 4px 6px rgba(0,0,0,0.1)', overflow: 'hidden' }}>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead style={{ backgroundColor: '#f1f5f9', borderBottom: '1px solid #e2e8f0' }}>
                <tr>
                  {['name', 'score', 'feedback', 'department', 'date'].map((key) => (
                    <th
                      key={key}
                      onClick={() => key !== 'feedback' && handleSort(key)}
                      style={{
                        padding: '1rem 1.5rem',
                        textAlign: 'left',
                        fontSize: '0.875rem',
                        fontWeight: '600',
                        color: '#475569',
                        cursor: key === 'feedback' ? 'default' : 'pointer',
                        transition: 'background-color 0.2s',
                      }}
                    >
                      {key.charAt(0).toUpperCase() + key.slice(1).replace(/([A-Z])/g, ' $1')} {getSortIcon(key)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data.map((row, index) => (
                  <motion.tr
                    key={row.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    style={{ borderBottom: '1px solid #f1f5f9', transition: 'background-color 0.2s', cursor: 'default' }}
                  >
                    <td style={{ padding: '1rem 1.5rem', color: '#1e293b', fontWeight: '500' }}>{row.name}</td>
                    <td style={{ padding: '1rem 1.5rem' }}>
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          padding: '0.25rem 0.75rem',
                          borderRadius: '9999px',
                          fontSize: '0.875rem',
                          fontWeight: '600',
                          ...scoreStyles(row.score),
                        }}
                      >
                        {row.score}
                      </span>
                    </td>
                    <td style={{ padding: '1rem 1.5rem', color: '#64748b', fontSize: '0.875rem', maxWidth: '24rem' }}>{row.feedback}</td>
                    <td style={{ padding: '1rem 1.5rem', color: '#475569' }}>{row.department}</td>
                    <td style={{ padding: '1rem 1.5rem', color: '#64748b' }}>{row.date}</td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}

      {data.length === 0 && !isImporting && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          style={{ textAlign: 'center', padding: '4rem 0', backgroundColor: '#f1f5f9', borderRadius: '1rem' }}
        >
          <div style={{ fontSize: '3.75rem', marginBottom: '1rem' }}>📁</div>
          <p style={{ color: '#64748b', fontSize: '1.125rem' }}>No data imported yet. Click the button above to import HR data.</p>
        </motion.div>
      )}
    </div>
  );
};

export default PerformanceDataScreen;
