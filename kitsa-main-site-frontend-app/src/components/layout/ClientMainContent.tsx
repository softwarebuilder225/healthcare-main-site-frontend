'use client';

import { useEffect, useState } from 'react';

interface ClientMainContentProps {
  children: React.ReactNode;
}

export default function ClientMainContent({ children }: ClientMainContentProps) {
  const [headerHeight, setHeaderHeight] = useState(0);

  useEffect(() => {
    const updateHeaderHeight = () => {
      const header = document.querySelector('header');
      if (header) {
        setHeaderHeight(header.offsetHeight);
      }
    };

    updateHeaderHeight();
    window.addEventListener('resize', updateHeaderHeight);

    return () => {
      window.removeEventListener('resize', updateHeaderHeight);
    };
  }, []);

  return (
    <main 
      style={{ 
        minHeight: `calc(100vh - ${headerHeight}px)`,
        marginTop: `${headerHeight}px`
      }}
    >
      {children}
    </main>
  );
}