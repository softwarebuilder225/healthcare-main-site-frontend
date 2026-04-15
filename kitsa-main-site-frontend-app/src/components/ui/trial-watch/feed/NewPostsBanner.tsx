"use client";

import Button from "@/components/ui/Button";

interface NewPostsBannerProps {
  count: number;
  onClick: () => void;
}

export default function NewPostsBanner({ count, onClick }: NewPostsBannerProps) {
  if (count === 0) return null;
  return (
    <div className="sticky top-4 z-10 flex justify-center">
      <Button
        onClick={onClick}
        title={`${count} new post${count !== 1 ? "s" : ""}`}
        className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-full shadow-lg border-none"
      />
    </div>
  );
}
