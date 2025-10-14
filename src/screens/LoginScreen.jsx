import { useState } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { useGlobal } from "../contexts/GlobalContext.jsx";

const LoginScreen = () => {
  const [employeeNumber, setSEnteredEmployeeNumber] = useState('');
  const [selectedRole, setSelectedRole] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const { updateRole , setEmployeeNumber , setRole } = useGlobal();


  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!employeeNumber || !selectedRole) {
      setError('Please enter your employee number and select a role.');
      return;
    }

    // try {
    //   setLoading(true);
    //   const response = await axios.post(`${backendUrl}`, {
    //     employee_id: employeeNumber,
    //   });

    //   const role = response.data.role;
    //   if (response.status === 200) {
    //     // Perform frontend login
    //     login(employeeNumber, selectedRole);
    //     updateRole(role);
    //     navigate('/dashboard');
    //   }
    //   else {
    //     setError('Invalid response from server.');
    //   }
    // } catch (err) {
    //   console.error(err);
    //   setError('Unable to connect to server. Please try again later.');
    // } finally {
    //   setLoading(false);
    // }

    console.log(employeeNumber,selectedRole.toLowerCase())

        setSEnteredEmployeeNumber(employeeNumber);

        setRole(selectedRole.toLowerCase());
        setEmployeeNumber(employeeNumber);
        

          login(employeeNumber,selectedRole);

        navigate("/dashboard");
  };

  const handleInputChange = (e) => {
    const value = e.target.value;
    // Only allow numbers
    if (/^\d*$/.test(value)) {
      setSEnteredEmployeeNumber(value);
    }
  };

  return (
    <div className="login-container">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="login-card"
      >
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.6 }}
        >
          <h1 className="login-title">Welcome</h1>
          <p className="login-subtitle">Sign in to your performance dashboard</p>
        </motion.div>

        <form onSubmit={handleSubmit} className="login-form">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3, duration: 0.5 }}
          >
            <label className="form-label">Employee Number</label>
            <input
              type="text"
              value={employeeNumber}
              onChange={handleInputChange}
              className="form-input"
              placeholder="Enter your employee number"
              required
              inputMode="numeric"
              pattern="\d*"
            />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4, duration: 0.5 }}
          >
            <label className="form-label">Select Your Role</label>
            <div className="role-grid">
              <button
                type="button"
                onClick={() => setSelectedRole('Manager')}
                className={`role-button ${selectedRole === 'Manager' ? 'selected' : ''}`}
              >
                <div className="role-icon">👔</div>
                <div className="role-text">Manager</div>
              </button>

              <button
                type="button"
                onClick={() => setSelectedRole('Employee')}
                className={`role-button ${selectedRole === 'Employee' ? 'selected' : ''}`}
              >
                <div className="role-icon">💼</div>
                <div className="role-text">Employee</div>
              </button>
            </div>
          </motion.div>

          {error && <p className="error-text">{error}</p>}

          <motion.button
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.5 }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            type="submit"
            disabled={!employeeNumber || !selectedRole || loading}
            className="submit-button"
          >
            {loading ? 'Signing In...' : 'Continue'}
          </motion.button>
        </form>
      </motion.div>

      <style>{`
        .login-container {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          background: linear-gradient(to bottom right, #f8fafc, #f1f5f9);
          font-family: 'Inter', system-ui, sans-serif;
        }

        .login-card {
          background: white;
          border-radius: 24px;
          box-shadow: 0 10px 25px rgba(0,0,0,0.1);
          padding: 32px;
          width: 100%;
          max-width: 400px;
        }

        .login-title {
          font-size: 2rem;
          font-weight: 700;
          color: #1e293b;
          margin-bottom: 8px;
        }

        .login-subtitle {
          color: #64748b;
          margin-bottom: 32px;
        }

        .login-form {
          display: flex;
          flex-direction: column;
          gap: 24px;
        }

        .form-label {
          font-size: 0.875rem;
          font-weight: 500;
          color: #334155;
          margin-bottom: 8px;
        }

        .form-input {
          width: 100%;
          padding: 12px 16px;
          border: 1px solid #cbd5e1;
          border-radius: 12px;
          font-size: 1rem;
          transition: all 0.2s;
        }

        .form-input:focus {
          outline: none;
          border-color: #3b82f6;
          box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.2);
        }

        .role-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 16px;
        }

        .role-button {
          padding: 16px;
          border-radius: 12px;
          border: 2px solid #e2e8f0;
          background: white;
          cursor: pointer;
          display: flex;
          flex-direction: column;
          align-items: center;
          transition: all 0.2s;
        }

        .role-button:hover {
          border-color: #cbd5e1;
        }

        .role-button.selected {
          border-color: #3b82f6;
          background: #eff6ff;
          box-shadow: 0 4px 8px rgba(59, 130, 246, 0.2);
        }

        .role-icon {
          font-size: 2rem;
          margin-bottom: 8px;
        }

        .role-text {
          font-weight: 600;
          color: #1e293b;
        }

        .submit-button {
          width: 100%;
          padding: 12px;
          border-radius: 12px;
          font-weight: 600;
          background: #3b82f6;
          color: white;
          border: none;
          cursor: pointer;
        }

        .submit-button:hover {
          background: #2563eb;
        }

        .submit-button:disabled {
          background: #cbd5e1;
          cursor: not-allowed;
        }

        .error-text {
          color: #dc2626;
          font-size: 0.875rem;
          text-align: center;
        }
      `}</style>
    </div>
  );
};

export default LoginScreen;
