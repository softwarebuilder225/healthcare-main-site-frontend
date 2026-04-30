"use client";

export default function ManagePreScreeningsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="px-2 py-1 md:px-10 md:py-4 flex-1 font-roboto">
      {children}
    </div>
  );
}
