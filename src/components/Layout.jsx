import { motion } from 'framer-motion';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const navItems = [
  { path: '/dashboard', label: 'Dashboard', icon: '📊' },
  { path: '/performance', label: 'Performance Data', icon: '📈' },
  { path: '/analysis', label: 'AI Analysis', icon: '🧠' },
  { path: '/plans', label: 'Dev Plans', icon: '📋' },
    { path: '/feedback', label: 'Feedback', icon: '💬' },
  { path: '/mentorship', label: 'Mentorship', icon: '🤝' },
  { path: '/progress', label: 'Progress', icon: '🎯' },
  { path: '/profile', label: 'Profile', icon: '👤' },
];

const Layout = ({ children }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(to bottom right, #f8fafc, #f1f5f9)' }}>
      <header style={{ backgroundColor: '#fff', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', borderBottom: '1px solid #e2e8f0' }}>
        <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '1rem 2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: '#1e293b' }}>Performance Hub</h1>
            <p style={{ fontSize: '0.875rem', color: '#475569' }}>
              {user?.fullName} • {user?.role}
            </p>
          </div>
          <button
            onClick={handleLogout}
            style={{
              padding: '0.5rem 1rem',
              fontSize: '0.875rem',
              fontWeight: 500,
              color: '#475569',
              borderRadius: '0.5rem',
              background: 'transparent',
              border: 'none',
              cursor: 'pointer',
              transition: 'all 0.2s',
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.color = '#1e293b';
              e.currentTarget.style.backgroundColor = '#f1f5f9';
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.color = '#475569';
              e.currentTarget.style.backgroundColor = 'transparent';
            }}
          >
            Logout
          </button>
        </div>
      </header>

      <nav style={{ backgroundColor: '#fff', borderBottom: '1px solid #e2e8f0', boxShadow: '0 1px 2px rgba(0,0,0,0.05)' }}>
        <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 2rem' }}>
          <div style={{ display: 'flex', gap: '0.25rem', overflowX: 'auto' }}>
            {navItems.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <Link key={item.path} to={item.path} style={{ position: 'relative', textDecoration: 'none' }}>
                  <motion.div
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                      padding: '0.75rem 1rem',
                      fontSize: '0.875rem',
                      fontWeight: 500,
                      color: isActive ? '#2563eb' : '#475569',
                      transition: 'color 0.2s',
                      whiteSpace: 'nowrap',
                      cursor: 'pointer',
                    }}
                    onMouseOver={(e) => {
                      if (!isActive) e.currentTarget.style.color = '#1e293b';
                    }}
                    onMouseOut={(e) => {
                      if (!isActive) e.currentTarget.style.color = '#475569';
                    }}
                  >
                    <span>{item.icon}</span>
                    <span>{item.label}</span>
                  </motion.div>

                  {isActive && (
                    <motion.div
                      layoutId="activeTab"
                      style={{
                        position: 'absolute',
                        bottom: 0,
                        left: 0,
                        right: 0,
                        height: '0.25rem',
                        borderTopLeftRadius: '0.375rem',
                        borderTopRightRadius: '0.375rem',
                        backgroundColor: '#2563eb',
                      }}
                      transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                    />
                  )}
                </Link>
              );
            })}
          </div>
        </div>
      </nav>

      <main style={{ minHeight: 'calc(100vh - 140px)' }}>{children}</main>
    </div>
  );
};

export default Layout;
