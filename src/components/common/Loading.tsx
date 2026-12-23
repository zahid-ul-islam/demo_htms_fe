import React from "react";

interface LoadingProps {
  message?: string;
  size?: "small" | "medium" | "large";
  overlay?: boolean;
}

const Loading: React.FC<LoadingProps> = ({
  message = "Loading...",
  size = "medium",
  overlay = false,
}) => {
  const sizeClasses = {
    small: "w-6 h-6",
    medium: "w-12 h-12",
    large: "w-16 h-16",
  };

  const spinner = (
    <div className="flex flex-col items-center justify-center space-y-4 animate-fadeIn">
      <div className="relative">
        {/* Outer ring */}
        <div
          className={`${sizeClasses[size]} rounded-full border-4 border-gray-200 border-t-transparent animate-spin`}
        ></div>
        {/* Inner gradient ring */}
        <div
          className={`absolute inset-0 ${sizeClasses[size]} rounded-full border-4 border-transparent border-t-blue-600 animate-spin`}
          style={{ animationDirection: "reverse", animationDuration: "1.5s" }}
        ></div>
      </div>
      {message && (
        <p className="text-gray-700 font-semibold text-center animate-pulse">
          {message}
        </p>
      )}
    </div>
  );

  if (overlay) {
    return (
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 animate-fadeIn">
        <div className="glass-card rounded-2xl border border-white/40 p-10 shadow-2xl">
          {spinner}
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center py-12">{spinner}</div>
  );
};

export default Loading;
