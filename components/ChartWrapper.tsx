'use client';

import { ReactNode, useEffect, useState } from 'react';

interface ChartWrapperProps {
  children: ReactNode;
  height?: number;
}

export default function ChartWrapper({ children, height = 400 }: ChartWrapperProps) {
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    setIsReady(true);
  }, []);

  if (!isReady) {
    return (
      <div 
        className="bg-gray-100 animate-pulse rounded" 
        style={{ height: `${height}px` }}
      />
    );
  }

  return <>{children}</>;
}