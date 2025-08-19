import React from "react";

export default function WritingAnimation() {
  return (
    <div className="flex items-center space-x-2 animate-pulse mt-2">
      <div className="w-2 h-2 bg-gray-400 rounded-full" />
      <div className="w-2 h-2 bg-gray-400 rounded-full" />
      <div className="w-2 h-2 bg-gray-400 rounded-full" />
    </div>
  );
}
