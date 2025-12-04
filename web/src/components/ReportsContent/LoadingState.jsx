export function LoadingState() {
  return (
    <div className="flex-1 bg-gray-50 dark:bg-gray-900 h-full flex items-center justify-center">
      <div className="text-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
        <p className="mt-4 text-gray-600 dark:text-gray-400">
          Generating report...
        </p>
      </div>
    </div>
  );
}
