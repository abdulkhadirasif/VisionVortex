import { useState } from 'react';
import { motion } from 'framer-motion';
import ReactFlow, {
  MiniMap,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
} from 'reactflow';
import 'reactflow/dist/style.css';

const initialNodes = [
  {
    id: '1',
    type: 'input',
    data: { label: '🎯 Your Current Role\nSoftware Engineer II' },
    position: { x: 250, y: 0 },
    style: {
      background: '#3b82f6',
      color: 'white',
      border: '2px solid #2563eb',
      borderRadius: '12px',
      padding: '10px',
      fontWeight: 'bold',
    },
  },
  {
    id: '2',
    data: { label: '👔 Mentor: Sarah Chen\nSenior Engineer\nMatch: 94%' },
    position: { x: 100, y: 150 },
    style: {
      background: '#10b981',
      color: 'white',
      border: '2px solid #059669',
      borderRadius: '12px',
      padding: '10px',
    },
  },
  {
    id: '3',
    data: { label: '👔 Mentor: James Wilson\nTech Lead\nMatch: 89%' },
    position: { x: 400, y: 150 },
    style: {
      background: '#10b981',
      color: 'white',
      border: '2px solid #059669',
      borderRadius: '12px',
      padding: '10px',
    },
  },
  {
    id: '4',
    data: { label: '📈 Senior Engineer\n(2-3 years)' },
    position: { x: 100, y: 300 },
    style: {
      background: '#8b5cf6',
      color: 'white',
      border: '2px solid #7c3aed',
      borderRadius: '12px',
      padding: '10px',
    },
  },
  {
    id: '5',
    data: { label: '📈 Tech Lead\n(3-4 years)' },
    position: { x: 400, y: 300 },
    style: {
      background: '#8b5cf6',
      color: 'white',
      border: '2px solid #7c3aed',
      borderRadius: '12px',
      padding: '10px',
    },
  },
  {
    id: '6',
    data: { label: '🎖️ Engineering Manager\n(4-5 years)' },
    position: { x: 250, y: 450 },
    style: {
      background: '#f59e0b',
      color: 'white',
      border: '2px solid #d97706',
      borderRadius: '12px',
      padding: '10px',
      fontWeight: 'bold',
    },
  },
];

const initialEdges = [
  { id: 'e1-2', source: '1', target: '2', animated: true, style: { stroke: '#10b981', strokeWidth: 2 } },
  { id: 'e1-3', source: '1', target: '3', animated: true, style: { stroke: '#10b981', strokeWidth: 2 } },
  { id: 'e2-4', source: '2', target: '4', animated: true, style: { stroke: '#8b5cf6', strokeWidth: 2 } },
  { id: 'e3-5', source: '3', target: '5', animated: true, style: { stroke: '#8b5cf6', strokeWidth: 2 } },
  { id: 'e4-6', source: '4', target: '6', animated: true, style: { stroke: '#f59e0b', strokeWidth: 2 } },
  { id: 'e5-6', source: '5', target: '6', animated: true, style: { stroke: '#f59e0b', strokeWidth: 2 } },
];

const mentorDetails = [
  {
    name: 'Sarah Chen',
    role: 'Senior Engineer',
    match: 94,
    skills: ['System Design', 'Cloud Architecture', 'Team Leadership'],
    availability: 'Available',
    experience: '8 years',
  },
  {
    name: 'James Wilson',
    role: 'Tech Lead',
    match: 89,
    skills: ['Product Strategy', 'Agile Management', 'Technical Mentoring'],
    availability: 'Available',
    experience: '10 years',
  },
  {
    name: 'Maria Rodriguez',
    role: 'Principal Engineer',
    match: 87,
    skills: ['Architecture', 'Scalability', 'DevOps'],
    availability: 'Limited',
    experience: '12 years',
  },
];

const MentorshipScreen = () => {
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  const [showMentors, setShowMentors] = useState(false);

  const handleShowMentors = () => setShowMentors(true);

  return (
    <div className="mentorship-container">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="mentorship-header">
        <h1 className="mentorship-title">Mentorship & Career Paths</h1>
        <p className="mentorship-subtitle">Connect with mentors and visualize your career progression</p>
        <br />
                <br />

         <div
    style={{
      display: 'inline-block',
      backgroundColor: '#1e293b',
      color: '#f8fafc',
      fontSize: '1rem',
      fontWeight: '200',
      padding: '0.5rem 0.5rem',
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

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="mentorship-button-wrapper">
        <button onClick={handleShowMentors} disabled={showMentors} className="mentorship-button">
          <span>🤝</span>
          {showMentors ? 'Mentors Loaded' : 'Find Mentors'}
        </button>
      </motion.div>

      {showMentors ? (
        <div className="mentorship-content">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="reactflow-wrapper">
            <h2 className="section-title">Career Path Visualization</h2>
            <div className="reactflow-container">
              <ReactFlow nodes={nodes} edges={edges} onNodesChange={onNodesChange} onEdgesChange={onEdgesChange} fitView>
                <Background color="#94a3b8" gap={16} />
                <Controls />
                <MiniMap nodeColor={(node) => (node.type === 'input' ? '#3b82f6' : '#10b981')} style={{ background: '#f1f5f9' }} />
              </ReactFlow>
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="mentor-cards-wrapper">
            <h2 className="section-title">Recommended Mentors</h2>
            <div className="mentor-grid">
              {mentorDetails.map((mentor, index) => (
                <motion.div key={mentor.name} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.5 + index * 0.1 }} className="mentor-card">
                  <div className="mentor-header">
                    <div>
                      <h3 className="mentor-name">{mentor.name}</h3>
                      <p className="mentor-role">{mentor.role}</p>
                    </div>
                    <div className="mentor-icon">👤</div>
                  </div>

                  <div className="mentor-progress">
                    <div className="progress-labels">
                      <span>Match Score</span>
                      <span>{mentor.match}%</span>
                    </div>
                    <div className="progress-bar-bg">
                      <motion.div initial={{ width: 0 }} animate={{ width: `${mentor.match}%` }} transition={{ duration: 1, delay: 0.6 + index * 0.1 }} className="progress-bar-fill" />
                    </div>
                  </div>

                  <div className="mentor-skills">
                    <p>Key Skills</p>
                    <div className="skills-list">
                      {mentor.skills.map((skill) => (
                        <span key={skill} className="skill-item">{skill}</span>
                      ))}
                    </div>
                  </div>

                  <div className="mentor-footer">
                    <span>Experience: {mentor.experience}</span>
                    <span className={`availability ${mentor.availability === 'Available' ? 'available' : 'limited'}`}>
                      {mentor.availability}
                    </span>
                  </div>

                  <button className="request-button">Request Mentorship</button>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      ) : (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mentorship-placeholder">
          <div className="placeholder-icon">🗺️</div>
          <p className="placeholder-text">Discover your career path and connect with experienced mentors</p>
        </motion.div>
      )}

      <style>{`
        .mentorship-container {
          max-width: 1120px;
          margin: 0 auto;
          padding: 32px 24px;
          font-family: 'Inter', system-ui, sans-serif;
        }
        .mentorship-header {
          margin-bottom: 32px;
        }
        .mentorship-title {
          font-size: 2rem;
          font-weight: 700;
          color: #1e293b;
          margin-bottom: 8px;
        }
        .mentorship-subtitle {
          color: #64748b;
          font-size: 1rem;
        }

        .mentorship-button-wrapper {
          margin-bottom: 24px;
        }
        .mentorship-button {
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
        .mentorship-button:hover { background: #2563eb; }
        .mentorship-button:disabled {
          background: #94a3b8;
          cursor: not-allowed;
        }

        .reactflow-wrapper, .mentor-cards-wrapper {
          background: white;
          border-radius: 16px;
          padding: 24px;
          box-shadow: 0 5px 15px rgba(0,0,0,0.05);
          margin-bottom: 32px;
        }
        .section-title {
          font-size: 1.25rem;
          font-weight: 700;
          color: #1e293b;
          margin-bottom: 16px;
        }
        .reactflow-container {
          height: 600px;
          background: #f8fafc;
          border-radius: 12px;
          overflow: hidden;
        }

        .mentor-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 24px;
        }
        @media(min-width: 768px) { .mentor-grid { grid-template-columns: repeat(3, 1fr); } }

        .mentor-card {
          border: 1px solid #e2e8f0;
          border-radius: 12px;
          padding: 16px;
          transition: all 0.2s;
        }
        .mentor-card:hover {
          box-shadow: 0 10px 25px rgba(0,0,0,0.1);
          border-color: #3b82f6;
        }

        .mentor-header {
          display: flex;
          justify-content: space-between;
          margin-bottom: 12px;
        }
        .mentor-name { font-weight: 600; color: #1e293b; font-size: 1rem; }
        .mentor-role { font-size: 0.875rem; color: #64748b; }
        .mentor-icon { font-size: 1.5rem; }

        .mentor-progress { margin-bottom: 12px; }
        .progress-labels { display: flex; justify-content: space-between; font-size: 0.875rem; font-weight: 500; color: #334155; margin-bottom: 4px; }
        .progress-bar-bg { background: #e2e8f0; height: 8px; border-radius: 8px; overflow: hidden; }
        .progress-bar-fill { height: 8px; border-radius: 8px; background: linear-gradient(to right, #3b82f6, #10b981); }

        .mentor-skills p { font-size: 0.875rem; font-weight: 500; color: #334155; margin-bottom: 4px; }
        .skills-list { display: flex; flex-wrap: wrap; gap: 4px; }
        .skill-item { background: #dbeafe; color: #1e40af; font-size: 0.75rem; padding: 2px 6px; border-radius: 9999px; font-weight: 500; }

        .mentor-footer {
          display: flex;
          justify-content: space-between;
          font-size: 0.875rem;
          border-top: 1px solid #e2e8f0;
          padding-top: 8px;
          margin-top: 8px;
        }
        .availability {
          padding: 2px 6px;
          border-radius: 9999px;
          font-weight: 600;
          font-size: 0.75rem;
        }
        .available { background: #d1fae5; color: #065f46; }
        .limited { background: #fef3c7; color: #78350f; }

        .request-button {
          width: 100%;
          margin-top: 12px;
          background: #3b82f6;
          color: white;
          padding: 8px 0;
          border: none;
          border-radius: 12px;
          font-weight: 600;
          font-size: 0.875rem;
          cursor: pointer;
          transition: background 0.2s;
        }
        .request-button:hover { background: #2563eb; }

        .mentorship-placeholder {
          text-align: center;
          padding: 64px;
          background: #f1f5f9;
          border-radius: 16px;
        }
        .placeholder-icon { font-size: 4rem; margin-bottom: 16px; }
        .placeholder-text { font-size: 1rem; color: #64748b; }
      `}</style>
    </div>
  );
};

export default MentorshipScreen;
