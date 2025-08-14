import { LucideFeather } from "lucide-react";

interface AuthHeaderProps {
  title: string;
  subtitle: string;
}

export function AuthHeader({ title, subtitle }: AuthHeaderProps) {
  return (
    <div className="text-center">
      <div className="mx-auto h-16 w-16 bg-primary rounded-xl flex items-center justify-center mb-6">
        <LucideFeather className="text-white text-2xl" size={24} />
      </div>
      <h2 className="text-3xl font-bold text-slate-900">{title}</h2>
      <p className="mt-2 text-sm text-slate-600">{subtitle}</p>
    </div>
  );
}
