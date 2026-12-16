'use client';
import { useState } from 'react';
import { saveAs } from 'file-saver';
import { useSearchParams } from 'next/navigation';

export { default as ReadmeMd } from './README.md';

function ps2Sub(ps: PushSubscription) {
  const json = ps.toJSON();
  return {
    endpoint: ps.endpoint,
    expirationTime: ps.expirationTime,
    auth: json.keys!.auth,
    p256dh: json.keys!.p256dh,
  };
}

export default function Push() {
  const [sub, setSub] = useState<string>();
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<string>();
  const params = useSearchParams();

  const handleLoadSubscription = async () => {
    setLoading(true);
    const sw = await navigator.serviceWorker.register('/service-worker.js');

    if (Notification.permission === 'default') {
      await Notification.requestPermission();
    }

    let ps = await sw.pushManager.getSubscription();
    if (Notification.permission === 'granted' && ps == null) {
      ps = await sw.pushManager.subscribe({
        applicationServerKey: process.env.NEXT_PUBLIC_VAPID_PUBKEY,
        userVisibleOnly: true,
      });
    }

    if (ps) {
      setSub(JSON.stringify(ps2Sub(ps), null, '  '));
    } else {
      setSub(undefined);
    }

    setLoading(false);
  };

  const handleDownloadSubscription = () => {
    if (sub) {
      const data = new Blob([sub], {
        type: 'application/json',
      });
      saveAs(data, 'push-subscription.json');
    }
  };

  return (
    <>
      {params.get('success') === 'true' && (
        <p>Yes! we can set back parameters after logging in!</p>
      )}
      {sub && (
        <>
          <pre>{sub}</pre>
          <button onClick={handleDownloadSubscription}>Download</button>
        </>
      )}
      <button onClick={handleLoadSubscription} disabled={loading}>
        {sub ? 'Reload' : 'Load'} subscription
      </button>
    </>
  );
}
