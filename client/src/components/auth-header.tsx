import { BookOpen } from "lucide-react";

interface AuthHeaderProps {
  title: string;
  subtitle: string;
}

export function AuthHeader({ title, subtitle }: AuthHeaderProps) {
  return (
    <div className="text-center">
      <div className="flex justify-center mb-6">
        <div className="flex items-center justify-center w-12 h-12 bg-blue-600 rounded-xl">
          <BookOpen className="h-7 w-7 text-white" />
        </div>
      </div>
      <h2 className="text-3xl font-bold tracking-tight text-slate-900">
        {title}
      </h2>
      <p className="mt-2 text-sm text-slate-600">
        {subtitle}
      </p>
    </div>
  );
}