"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, ReactNode } from "react";

export default function PathErrorHandler({
  children,
}: {
  children: ReactNode;
}) {
  const searchParams = useSearchParams();
  const router = useRouter();

  useEffect(() => {
    if (searchParams.get("error")) {
      // Redirect to error page or home page
      router.replace("/");
    }
  }, [router, searchParams]);

  return <>{children}</>;
}
