import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  CheckCircle2,
  Circle,
  Calendar,
  Loader2,
  Youtube,
} from "lucide-react";
import axios from "axios";
import "../css/PlanGeneratorScreen.css";
import { useGlobal } from "../contexts/GlobalContext.jsx";

const YouTubePlayer = ({ url }) => {
  if (!url) return null;

  const extractVideoId = (link) => {
    try {
      const regExp =
        /(?:youtube\.com\/(?:[^/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?/ ]{11})/;
      const match = link.match(regExp);
      return match ? match[1] : null;
    } catch {
      return null;
    }
  };

  const videoId = extractVideoId(url);
  if (!videoId) return null;

  return (
    <div className="youtube-container">
      <iframe
        src={`https://www.youtube.com/embed/${videoId}`}
        title="YouTube Video"
        allowFullScreen
      ></iframe>
    </div>
  );
};

// 📘 Courses List Page
const CoursesPage = ({ courses, onSelectCourse, loading }) => (
  <div className="plan-container">
    <div className="plan-header">
      <h1 className="plan-title">Courses</h1>
      <p className="plan-subtitle">
        Click on a course to view the detailed roadmap
      </p>
    </div>

    {loading ? (
      <div className="loading-container">
        <Loader2 className="spinner" /> Loading your learning plan...
      </div>
    ) : (
      <div className="plan-grid">
        {courses.length === 0 ? (
          <p className="no-data">
            No courses found. Please check your data source.
          </p>
        ) : (
          courses.map((course) => (
            <motion.div
              key={course.id}
              className="plan-card"
              onClick={() => onSelectCourse(course)}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
            >
              <h3 className="card-course">
                Course on: {course.course || ""}
              </h3>
              <p className="card-duration">
                Duration: {course.duration || ""} months
              </p>
              <p className="card-click-hint">
                Goal: {course.goal || ""}
              </p>
            </motion.div>
          ))
        )}
      </div>
    )}
  </div>
);

// 📖 Course Details Page
const CourseDetailPage = ({ course, onBack }) => {
  const [completedTopics, setCompletedTopics] = useState(new Set());

  const toggleTopicCompletion = (monthIndex, topicIndex) => {
    const key = `${monthIndex}-${topicIndex}`;
    setCompletedTopics((prev) => {
      const newSet = new Set(prev);
      newSet.has(key) ? newSet.delete(key) : newSet.add(key);
      return newSet;
    });
  };

  return (
    <div className="course-page-container">
      <motion.button
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        whileHover={{ x: -4 }}
        whileTap={{ scale: 0.95 }}
        onClick={onBack}
        className="back-btn"
      >
        <ArrowLeft /> Back to Courses
      </motion.button>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="course-header"
      >
        <h1 className="course-title">{course.course || ""}</h1>
        <div className="course-duration">
          <Calendar /> {course.duration || ""} months
        </div>
        <p className="course-goal">{course.goal || ""}</p>
      </motion.div>

      <div className="learning-plan">
        {(course.milestones || []).map((month, monthIndex) => (
          <motion.div
            key={monthIndex}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: monthIndex * 0.1 }}
            className="month-section"
          >
            <div className="month-header">
              <span className="month-number">
                Month: {month?.month || ""}
              </span>
              <h2 className="month-focus">{month?.focus_area || ""}</h2>
            </div>

            {/* Topics */}
            <div className="topics-section">
              <h3>Topics to Master</h3>
              {(month?.topics || []).map((topic, topicIndex) => {
                const key = `${monthIndex}-${topicIndex}`;
                const isCompleted = completedTopics.has(key);
                return (
                  <div
                    key={topicIndex}
                    className={`topic-item ${isCompleted ? "completed" : ""}`}
                    onClick={() => toggleTopicCompletion(monthIndex, topicIndex)}
                  >
                    {isCompleted ? (
                      <CheckCircle2 className="icon" />
                    ) : (
                      <Circle className="icon" />
                    )}
                    <span>{topic || ""}</span>
                  </div>
                );
              })}
            </div>

            {/* Resources */}
            <div className="resources-section">
              <h3>Learning Resources</h3>
              {(month?.resources || []).map((res, idx) => (
                <div key={idx} className="resource-card">
                  <span className="resource-title">
                    {res?.title || ""}
                  </span>
                  <span className="resource-creator">
                    {res?.creator ? ` by ${res.creator}` : ""}
                  </span>

                  {(res?.title?.includes("youtube.com") ||
                    res?.title?.includes("youtu.be") ||
                    res?.creator?.includes("youtube.com") ||
                    res?.creator?.includes("youtu.be")) && (
                    <YouTubePlayer url={res?.title || res?.creator || ""} />
                  )}
                </div>
              ))}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

// 🌱 Main Screen
const PlanGeneratorScreen = () => {
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(false);
  const { backendUrl, employeeNumber, selectedRole } = useGlobal();

  useEffect(() => {
    const fetchGrowthPlan = async () => {
      setLoading(true);
      try {
        const response = await axios.post(`${backendUrl}/growth_plan`, {
          employee_id: employeeNumber,
          role: selectedRole,
        });

        const data = response.data || {};
        console.log(data);
        
        const mappedCourses = Object.keys(data)
          .filter(
            (key) =>
              !["EmployeeName", "EmployeeNumber", "Role"].includes(key)
          )
          .map((key, idx) => ({
            id: idx + 1,
            course: data[key]?.course || key || "",
            duration: data[key]?.duration || "",
            goal: data[key]?.goal || "",
            milestones: data[key]?.learning_path || [],
          }));

        localStorage.setItem("growthPlanData", JSON.stringify(data));
        setCourses(mappedCourses);
      } catch (err) {
        console.error("Error fetching growth plan:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchGrowthPlan();
  }, [employeeNumber, selectedRole, backendUrl]);

  return (
    <AnimatePresence mode="wait">
      {!selectedCourse ? (
        <CoursesPage
          courses={courses}
          onSelectCourse={setSelectedCourse}
          loading={loading}
        />
      ) : (
        <CourseDetailPage
          course={selectedCourse}
          onBack={() => setSelectedCourse(null)}
        />
      )}
    </AnimatePresence>
  );
};

export default PlanGeneratorScreen;
