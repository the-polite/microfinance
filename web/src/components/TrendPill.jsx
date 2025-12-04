import { TrendingUp, TrendingDown } from "lucide-react";

export default function TrendPill({ type, value }) {
  return (
    <div
      className={`inline-flex items-center px-1.5 py-0.5 rounded text-xs font-medium ${
        type === "up"
          ? "bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400"
          : "bg-red-100 text-red-700 dark:bg-red-900/20 dark:text-red-400"
      }`}
    >
      {type === "up" ? (
        <TrendingUp size={12} className="mr-0.5" />
      ) : (
        <TrendingDown size={12} className="mr-0.5" />
      )}
      {value}
    </div>
  );
}
