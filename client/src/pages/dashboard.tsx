import { useAuth } from "@/hooks/use-auth";
import { StudentDashboard } from "@/components/student-dashboard";
import { WriterDashboard } from "@/components/writer-dashboard";

export default function Dashboard() {
  const { user } = useAuth();

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">
            Loading...
          </h2>
          <p className="text-slate-600 dark:text-slate-400">
            Please wait while we load your dashboard
          </p>
        </div>
      </div>
    );
  }

  // Route to appropriate dashboard based on user role
  if (user.role === 'student') {
    return <StudentDashboard />;
  } else if (user.role === 'writer') {
    return <WriterDashboard />;
  } else {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">
            Invalid Role
          </h2>
          <p className="text-slate-600 dark:text-slate-400">
            Please contact support to assign a valid role to your account.
          </p>
        </div>
      </div>
    );
  }
}