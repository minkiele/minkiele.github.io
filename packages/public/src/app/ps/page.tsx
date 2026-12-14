'use client';

import { useState } from 'react';

function ps2Sub(ps: PushSubscription) {
  const json = ps.toJSON();
  return {
    endpoint: ps.endpoint,
    expirationTime: ps.expirationTime,
    auth: json.keys!.auth,
    p256dh: json.keys!.p256dh,
  };
}

export default function PS() {
  const [sub, setSub] = useState<ReturnType<typeof ps2Sub>>();
  const [loading, setLoading] = useState(false);

  const handleLoadSubscription = async () => {
    setLoading(true);
    const sw = await navigator.serviceWorker.register('/service-worker.js');
    let ps = await sw.pushManager.getSubscription();
    if (ps) {
      setSub(ps2Sub(ps));
    }
    setLoading(false);
  };

  return (
    <>
      <code>
        <pre>{JSON.stringify(sub, null, '  ')}</pre>
      </code>
      <button onClick={handleLoadSubscription} disabled={loading}>
        Load subscription
      </button>
    </>
  );
}
