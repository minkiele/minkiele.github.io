'use client';

import { FC, useEffect } from 'react';

const AppSW: FC = () => {
  useEffect(() => {
    if (process.env.NODE_ENV === 'production') {
      (async () => {
        const sw = await navigator.serviceWorker.register('/service-worker.js');
        if (Notification.permission === 'default') {
          await Notification.requestPermission();
        }
        let ps = await sw.pushManager.getSubscription();
        if (Notification.permission === 'granted') {
          if (ps == null) {
            ps = await sw.pushManager.subscribe({
              applicationServerKey: process.env.NEXT_PUBLIC_VAPID_PUBKEY,
              userVisibleOnly: true,
            });
          }
        }
      })();
    }
  }, []);
  return null;
};

export default AppSW;
