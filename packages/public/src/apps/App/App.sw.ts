'use client';

import { FC, useEffect } from 'react';

const AppSW: FC = () => {
  useEffect(() => {
    navigator.serviceWorker.register('/service-worker.js');
  }, []);
  return null;
};

export default AppSW;
