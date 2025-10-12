import { motion } from "framer-motion";

const ProfileScreen = () => {
  // Static dummy data
  const profile = {
    name: "Himanshu Golani",
    employeeNumber: "12345",
    manager_name: "Priya Sharma",
    tech_stack: "Java, Spring Boot, React, AWS",
    business_domain: "FinTech and Compliance",
  };

  const fadeInUp = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0 },
  };

  return (
    <div className="profile-container">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="profile-header"
      >
        <h1 className="profile-title">Employee Profile</h1>
        <p className="profile-subtitle">View your personal and professional details</p>
      </motion.div>

      {/* Profile Card */}
      <motion.div
        className="profile-card"
        initial="hidden"
        animate="visible"
        variants={{ visible: { transition: { staggerChildren: 0.15 } } }}
      >
        {[
          { label: "Name", value: profile.name },
          { label: "Employee Number", value: profile.employeeNumber },
          { label: "Manager Name", value: profile.manager_name },
          { label: "Tech Stack", value: profile.tech_stack },
          { label: "Business Domain", value: profile.business_domain },
        ].map((item) => (
          <motion.div key={item.label} variants={fadeInUp} className="profile-item">
            <span className="label">{item.label}</span>
            <span className="value">{item.value}</span>
          </motion.div>
        ))}
      </motion.div>

      {/* --- Styles --- */}
      <style>{`
        .profile-container {
          padding: 32px;
          max-width: 800px;
          margin: 0 auto;
          font-family: 'Inter', system-ui, sans-serif;
        }
        .profile-header { text-align: center; margin-bottom: 32px; }
        .profile-title { font-size: 2rem; font-weight: 700; color: #1e293b; }
        .profile-subtitle { color: #64748b; font-size: 1.05rem; }
        .profile-card {
          background: white;
          border-radius: 16px;
          box-shadow: 0 6px 16px rgba(0,0,0,0.08);
          padding: 28px;
          display: flex;
          flex-direction: column;
          gap: 20px;
        }
        .profile-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          border-bottom: 1px dashed #e2e8f0;
          padding-bottom: 10px;
        }
        .label { font-weight: 600; color: #475569; font-size: 1rem; }
        .value { color: #1e293b; font-weight: 500; font-size: 1.05rem; }
        @media (max-width: 600px) {
          .profile-item { flex-direction: column; align-items: flex-start; gap: 6px; }
        }
      `}</style>
    </div>
  );
};

export default ProfileScreen;
