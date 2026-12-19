import { Routes, Route } from "react-router-dom";

import Home from "../pages/Home.jsx";
import LoginPage from "../pages/auth/LoginPage.jsx";
import RegisterPage from "../pages/auth/RegisterPage.jsx";
import ForgotPasswordPage from "../pages/auth/ForgotPasswordPage.jsx";
import ResetPasswordPage from "../pages/auth/ResetPasswordPage.jsx";
import SolutionsPage from "../pages/public/SolutionsPage.jsx";
import SolutionDetailsPage from "../pages/public/SolutionDetailsPage.jsx";
import { PrivacyPage, TermsPage } from "../pages/public/LegalPages.jsx";
import AdminSolutionsPage from "../pages/admin/solutions/AdminSolutionsPage.jsx";
import AdminTracksPage from "../pages/admin/tracks/AdminTracksPage.jsx";
import AdminActivityPage from "../pages/admin/activity/AdminActivityPage.jsx";
import SkillTestPage from "../pages/freelancer/SkillTestPage.jsx";

import ProtectedRoute from "./ProtectedRoute.jsx";
import AdminLayout from "../layouts/AdminLayout.jsx";
import ClientLayout from "../layouts/ClientLayout.jsx";
import FreelancerLayout from "../layouts/FreelancerLayout.jsx";

import NotificationsPage from "../pages/shared/NotificationsPage.jsx";
import SupportTicketsPage from "../pages/shared/SupportTicketsPage.jsx";

import PendingFreelancersPage from "../pages/admin/freelancers/PendingFreelancersPage.jsx";
import FreelancerDetailsPage from "../pages/admin/freelancers/FreelancerDetailsPage.jsx";
import BlockedFreelancersPage from "../pages/admin/freelancers/BlockedFreelancersPage.jsx";
import AdminUsersPage from "../pages/admin/users/AdminUsersPage.jsx";

import AdminProjectsPage from "../pages/admin/projects/AdminProjectsPage.jsx";
import AdminProjectDetailsPage from "../pages/admin/projects/AdminProjectDetailsPage.jsx";

import AdminTasksPage from "../pages/admin/tasks/AdminTasksPage.jsx";
import AdminTaskDetailsPage from "../pages/admin/tasks/AdminTaskDetailsPage.jsx";
import CreateTaskPage from "../pages/admin/tasks/CreateTaskPage.jsx";

import AdminMarketingPackagesPage from "../pages/admin/marketing/AdminMarketingPackagesPage.jsx";
import CreateAdminMarketingPackagePage from "../pages/admin/marketing/CreateAdminMarketingPackagePage.jsx";
import AdminMarketingPackageDetailsPage from "../pages/admin/marketing/AdminMarketingPackageDetailsPage.jsx";
import EditAdminMarketingPackagePage from "../pages/admin/marketing/EditAdminMarketingPackagePage.jsx";

import AdminMeetingsPage from "../pages/admin/meetings/AdminMeetingsPage.jsx";
import AdminSupportTicketsPage from "../pages/admin/support/AdminSupportTicketsPage.jsx";
import AdminServicesPage from "../pages/admin/services/AdminServicesPage.jsx";

import ClientProfilePage from "../pages/client/ClientProfilePage.jsx";
import ClientDashboard from "../pages/client/ClientDashboard.jsx";
import ClientProjectsPage from "../pages/client/ClientProjectsPage.jsx";
import CreateProjectPage from "../pages/client/CreateProjectPage.jsx";
import ProjectDetailsPage from "../pages/client/ProjectDetailsPage.jsx";
import ClientMeetingsPage from "../pages/client/ClientMeetingsPage.jsx";
import AccountSettingsPage from "../pages/client/AccountSettingsPage.jsx";

import CompleteFreelancerProfilePage from "../pages/freelancer/CompleteFreelancerProfilePage.jsx";
import FreelancerDashboard from "../pages/freelancer/FreelancerDashboard.jsx";
import FreelancerProfilePage from "../pages/freelancer/FreelancerProfilePage.jsx";
import AvailableTasksPage from "../pages/freelancer/AvailableTasksPage.jsx";
import TaskDetailsPage from "../pages/freelancer/TaskDetailsPage.jsx";
import MyOffersPage from "../pages/freelancer/MyOffersPage.jsx";
import MyTasksPage from "../pages/freelancer/MyTasksPage.jsx";
import MySubmissionsPage from "../pages/freelancer/MySubmissionsPage.jsx";
import PortfolioPage from "../pages/freelancer/PortfolioPage";
import FreelancerSettingsPage from "../pages/freelancer/FreelancerSettingsPage.jsx";
import MyFinancePage from "../pages/freelancer/MyFinancePage.jsx";

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />

      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />

      <Route path="/solutions" element={<SolutionsPage />} />
      <Route path="/solutions/:slug" element={<SolutionDetailsPage />} />
      <Route path="/terms" element={<TermsPage />} />
      <Route path="/privacy" element={<PrivacyPage />} />

      <Route
        path="/admin"
        element={
          <ProtectedRoute allowedRoles={["Admin"]}>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route path="users" element={<AdminUsersPage />} />
        <Route path="freelancers" element={<PendingFreelancersPage />} />
        <Route path="freelancers/:id" element={<FreelancerDetailsPage />} />

        <Route
          path="blocked-freelancers"
          element={<BlockedFreelancersPage />}
        />

        <Route path="projects" element={<AdminProjectsPage />} />
        <Route path="projects/:id" element={<AdminProjectDetailsPage />} />

        <Route path="tasks" element={<AdminTasksPage />} />
        <Route path="tasks/create" element={<CreateTaskPage />} />
        <Route path="tasks/:id" element={<AdminTaskDetailsPage />} />

        <Route path="services" element={<AdminServicesPage />} />

        <Route
          path="marketing/packages"
          element={<AdminMarketingPackagesPage />}
        />

        <Route
          path="marketing/packages/create"
          element={<CreateAdminMarketingPackagePage />}
        />

        <Route
          path="marketing/packages/:id/edit"
          element={<EditAdminMarketingPackagePage />}
        />

        <Route
          path="marketing/packages/:id"
          element={<AdminMarketingPackageDetailsPage />}
        />

        <Route path="meetings" element={<AdminMeetingsPage />} />
        <Route path="support" element={<AdminSupportTicketsPage />} />
        <Route path="solutions" element={<AdminSolutionsPage />} />
        <Route path="tracks" element={<AdminTracksPage />} />
        <Route path="activity" element={<AdminActivityPage />} />
      </Route>

      <Route
        path="/client/dashboard"
        element={
          <ProtectedRoute allowedRoles={["Client"]}>
            <ClientDashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/client/notifications"
        element={
          <ProtectedRoute allowedRoles={["Client"]}>
            <ClientLayout>
              <NotificationsPage />
            </ClientLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/client/profile"
        element={
          <ProtectedRoute allowedRoles={["Client"]}>
            <ClientProfilePage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/client/projects"
        element={
          <ProtectedRoute allowedRoles={["Client"]}>
            <ClientProjectsPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/client/projects/create"
        element={
          <ProtectedRoute allowedRoles={["Client"]}>
            <CreateProjectPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/client/projects/:id"
        element={
          <ProtectedRoute allowedRoles={["Client"]}>
            <ProjectDetailsPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/client/meetings"
        element={
          <ProtectedRoute allowedRoles={["Client"]}>
            <ClientMeetingsPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/client/settings"
        element={
          <ProtectedRoute allowedRoles={["Client"]}>
            <AccountSettingsPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/client/support"
        element={
          <ProtectedRoute allowedRoles={["Client"]}>
            <ClientLayout>
              <SupportTicketsPage />
            </ClientLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/freelancer/complete-profile"
        element={
          <ProtectedRoute allowedRoles={["Freelancer"]}>
            <CompleteFreelancerProfilePage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/freelancer/dashboard"
        element={
          <ProtectedRoute allowedRoles={["Freelancer"]}>
            <FreelancerDashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/freelancer/notifications"
        element={
          <ProtectedRoute allowedRoles={["Freelancer"]}>
            <FreelancerLayout>
              <NotificationsPage />
            </FreelancerLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/freelancer/support"
        element={
          <ProtectedRoute allowedRoles={["Freelancer"]}>
            <FreelancerLayout>
              <SupportTicketsPage />
            </FreelancerLayout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/freelancer/profile"
        element={
          <ProtectedRoute allowedRoles={["Freelancer"]}>
            <FreelancerProfilePage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/freelancer/tasks"
        element={
          <ProtectedRoute allowedRoles={["Freelancer"]}>
            <AvailableTasksPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/freelancer/tasks/:id"
        element={
          <ProtectedRoute allowedRoles={["Freelancer"]}>
            <TaskDetailsPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/freelancer/offers"
        element={
          <ProtectedRoute allowedRoles={["Freelancer"]}>
            <MyOffersPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/freelancer/my-tasks"
        element={
          <ProtectedRoute allowedRoles={["Freelancer"]}>
            <MyTasksPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/freelancer/submissions"
        element={
          <ProtectedRoute allowedRoles={["Freelancer"]}>
            <MySubmissionsPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/freelancer/portfolio"
        element={
          <ProtectedRoute allowedRoles={["Freelancer"]}>
            <PortfolioPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/freelancer/skill-test"
        element={
          <ProtectedRoute allowedRoles={["Freelancer"]}>
            <SkillTestPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/freelancer/finance"
        element={
          <ProtectedRoute allowedRoles={["Freelancer"]}>
            <MyFinancePage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/freelancer/settings"
        element={
          <ProtectedRoute allowedRoles={["Freelancer"]}>
            <FreelancerSettingsPage />
          </ProtectedRoute>
        }
      />

      <Route path="*" element={<h1>Page Not Found</h1>} />
    </Routes>
  );
}

export default AppRoutes;