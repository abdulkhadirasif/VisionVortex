import { useState, useEffect } from "react";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import { useGlobal } from "../contexts/GlobalContext.jsx";

const PerformanceDataScreen = () => {
  const { selectedRole, employeeNumber, backendUrl } = useGlobal();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Function to trigger API call
  const handleAnalyze = async () => {
    setLoading(true);
    setError("");
    setData(null);

    try {
      const endpoint =
        selectedRole?.toLowerCase() === "manager"
          ? `${backendUrl}/analyze`
          : `${backendUrl}/skills_taxonomy`;

          console.log(employeeNumber,selectedRole);
          

      const response = await axios.post(endpoint, {
        employee_id: employeeNumber || "",
        role: selectedRole.toLowerCase() || "",
      });

      console.log(response.data);
      
      setData(response.data);
    } catch (err) {
      console.error(err);
      setError("Failed to fetch data. Please check your backend services.");
    } finally {
      setLoading(false);
    }
  };

  const scoreStyles = (score) => {
    if (score >= 90) return { backgroundColor: "#d1fae5", color: "#065f46" }; // green
    if (score >= 80) return { backgroundColor: "#dbeafe", color: "#1e40af" }; // blue
    return { backgroundColor: "#fef3c7", color: "#78350f" }; // amber
  };

  return (
    <div style={{ padding: "2rem", maxWidth: "1280px", margin: "0 auto" }}>
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        style={{ marginBottom: "2rem" }}
      >
        <h1
          style={{
            fontSize: "1.875rem",
            fontWeight: "700",
            color: "#1e293b",
            marginBottom: "0.5rem",
          }}
        >
          {selectedRole === "manager"
            ? "Manager Team Performance"
            : "Employee Skills Analysis"}
        </h1>
        <p style={{ color: "#475569" }}>
          View and analyze {selectedRole || "employee"} performance data
        </p>
      </motion.div>

      {/* Analyze Button */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        style={{ marginBottom: "1.5rem" }}
      >
        <button
          onClick={handleAnalyze}
          disabled={loading}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "0.5rem",
            padding: "0.75rem 1.5rem",
            borderRadius: "0.5rem",
            fontWeight: "600",
            color: "#fff",
            backgroundColor: loading ? "#94a3b8" : "#2563eb",
            cursor: loading ? "not-allowed" : "pointer",
            transition: "background-color 0.2s",
          }}
        >
          {loading ? (
            <>
              <motion.div
                animate={{ rotate: 360 }}
                transition={{
                  duration: 1,
                  repeat: Infinity,
                  ease: "linear",
                }}
                style={{
                  width: "1.25rem",
                  height: "1.25rem",
                  border: "2px solid #fff",
                  borderTop: "2px solid transparent",
                  borderRadius: "50%",
                }}
              />
              Fetching Data...
            </>
          ) : (
            <>
              <span>📡</span> Analyze Performance
            </>
          )}
        </button>
      </motion.div>

      {/* Loading Animation */}
      <AnimatePresence>
        {loading && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            style={{
              backgroundColor: "#eff6ff",
              border: "1px solid #bfdbfe",
              borderRadius: "0.75rem",
              padding: "2rem",
              marginBottom: "1.5rem",
              textAlign: "center",
            }}
          >
            <motion.div
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 1.5, repeat: Infinity }}
              style={{ fontSize: "3.75rem", marginBottom: "1rem" }}
            >
              📊
            </motion.div>
            <p
              style={{
                fontSize: "1.125rem",
                fontWeight: "500",
                color: "#1e40af",
              }}
            >
              Analyzing data... Please wait.
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Error Message */}
      {error && (
        <div
          style={{
            color: "#b91c1c",
            background: "#fee2e2",
            padding: "1rem",
            borderRadius: "0.5rem",
            marginBottom: "1rem",
          }}
        >
          ❌ {error}
        </div>
      )}

      {/* Manager View */}
      {data && selectedRole?.toLowerCase() === "manager" && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          style={{
            backgroundColor: "#fff",
            borderRadius: "1rem",
            boxShadow: "0 4px 6px rgba(0,0,0,0.1)",
            overflow: "hidden",
          }}
        >
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead
                style={{
                  backgroundColor: "#f1f5f9",
                  borderBottom: "1px solid #e2e8f0",
                }}
              >
                <tr>
                  {[
                    "Emp Name",
                    "Emp Number",
                    "Customer",
                    "CSAT Score",
                    "Performance Score",
                    "Performance Review Text (Manager)",
                  ].map((key) => (
                    <th
                      key={key}
                      style={{
                        padding: "1rem 1.5rem",
                        textAlign: "left",
                        fontSize: "0.875rem",
                        fontWeight: "600",
                        color: "#475569",
                      }}
                    >
                      {key}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {(data.Team || []).map((member, index) => (
                  <motion.tr
                    key={member["Emp Number"] || index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                    style={{
                      borderBottom: "1px solid #f1f5f9",
                      transition: "background-color 0.2s",
                    }}
                  >
                    <td style={{ padding: "1rem 1.5rem" }}>
                      {member["Emp Name"] || ""}
                    </td>
                    <td style={{ padding: "1rem 1.5rem" }}>
                      {member["Emp Number"] || ""}
                    </td>
                    <td style={{ padding: "1rem 1.5rem" }}>
                      {member["Customer"] || ""}
                    </td>
                    <td style={{ padding: "1rem 1.5rem" }}>
                      {member["CSAT Score"] ?? ""}
                    </td>
                    <td style={{ padding: "1rem 1.5rem" }}>
                      <span
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          padding: "0.25rem 0.75rem",
                          borderRadius: "9999px",
                          fontSize: "0.875rem",
                          fontWeight: "600",
                          ...scoreStyles(member["Performance Score"] ?? 0),
                        }}
                      >
                        {member["Performance Score"] ?? ""}
                      </span>
                    </td>
                    <td style={{ padding: "1rem 1.5rem", color: "#64748b" }}>
                      {member["Performance Review Text (Manager)"] || ""}
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}

      {/* Employee View */}
      {data && selectedRole?.toLowerCase() === "employee" && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          style={{
            backgroundColor: "#fff",
            borderRadius: "1rem",
            boxShadow: "0 4px 6px rgba(0,0,0,0.1)",
            padding: "2rem",
          }}
        >
          <h2 style={{ fontSize: "1.5rem", fontWeight: "700" }}>
            {data.EmployeeName || ""} ({data.Role || ""})
          </h2>
          <p style={{ color: "#475569", marginBottom: "1.5rem" }}>
            Employee Number: {data.EmployeeNumber || ""}
          </p>

          {["Strengths", "Gaps", "EnhancementAreas"].map((section) => (
            <div key={section} style={{ marginBottom: "1.5rem" }}>
              <h3
                style={{
                  fontSize: "1.25rem",
                  fontWeight: "600",
                  color: "#1e3a8a",
                  marginBottom: "0.75rem",
                }}
              >
                {section.replace(/([A-Z])/g, " $1")}
              </h3>
              <ul style={{ listStyleType: "disc", paddingLeft: "1.5rem" }}>
                {(data.Taxonomy?.[section] || []).map((item, idx) => (
                  <li key={idx} style={{ marginBottom: "0.5rem" }}>
                    <strong>{item.skill || ""}:</strong>{" "}
                    <span style={{ color: "#475569" }}>
                      {item.evidence || ""}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </motion.div>
      )}

      {!loading && !data && !error && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          style={{
            textAlign: "center",
            padding: "4rem 0",
            backgroundColor: "#f1f5f9",
            borderRadius: "1rem",
          }}
        >
          <div style={{ fontSize: "3rem", marginBottom: "1rem" }}>📁</div>
          <p style={{ color: "#64748b", fontSize: "1.125rem" }}>
            No data loaded yet. Click "Analyze Performance" to fetch details.
          </p>
        </motion.div>
      )}
    </div>
  );
};

export default PerformanceDataScreen;
