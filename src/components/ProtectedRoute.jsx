import { Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="protected-loading">
        <div className="loading-content">
          <div className="loading-icon">⚙️</div>
          <p className="loading-text">Loading...</p>
        </div>

        <style>{`
          .protected-loading {
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
            background-color: #f8fafc;
          }
          .loading-content {
            text-align: center;
          }
          .loading-icon {
            font-size: 3rem;
            margin-bottom: 16px;
            animation: spin 1.5s linear infinite;
          }
          .loading-text {
            font-size: 1rem;
            color: #64748b;
          }

          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return children;
};

export default ProtectedRoute;
