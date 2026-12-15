import { AnimatePresence, motion } from "motion/react";
import type { ReactNode } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { AwardsPage } from "@/pages/awards";
import { CalendarDetailPage, CalendarPage } from "@/pages/calendar";
import { CertificationsPage } from "@/pages/certifications";
import { HomePage } from "@/pages/home";
import { ProjectDetailPage, ProjectsPage } from "@/pages/projects";
import { SkillsPage } from "@/pages/skills";
import { ProfileHeader, ProfileTabs } from "@/widgets/profile-header";

function PageTransition({ children }: { children: ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

function App() {
  const location = useLocation();

  return (
    <div className="mx-auto max-w-2xl px-4 py-6 sm:p-10">
      <ProfileHeader />
      <ProfileTabs />
      <AnimatePresence mode="wait" initial={false}>
        <Routes location={location} key={location.pathname}>
          <Route
            path="/"
            element={
              <PageTransition>
                <HomePage />
              </PageTransition>
            }
          />
          <Route
            path="/projects"
            element={
              <PageTransition>
                <ProjectsPage />
              </PageTransition>
            }
          />
          <Route
            path="/skills"
            element={
              <PageTransition>
                <SkillsPage />
              </PageTransition>
            }
          />
          <Route
            path="/awards"
            element={
              <PageTransition>
                <AwardsPage />
              </PageTransition>
            }
          />
          <Route
            path="/certifications"
            element={
              <PageTransition>
                <CertificationsPage />
              </PageTransition>
            }
          />
          <Route
            path="/projects/:slug"
            element={
              <PageTransition>
                <ProjectDetailPage />
              </PageTransition>
            }
          />
          <Route
            path="/calendar"
            element={
              <PageTransition>
                <CalendarPage />
              </PageTransition>
            }
          />
          <Route
            path="/calendar/:id"
            element={
              <PageTransition>
                <CalendarDetailPage />
              </PageTransition>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AnimatePresence>
    </div>
  );
}

export default App;
