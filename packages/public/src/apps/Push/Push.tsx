'use client';
import { useEffect, useMemo, useState } from 'react';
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

enum NotificationStatus {
  SUBSCRIPTION_A_PERMISSION_ASK,
  SUBSCRIPTION_A_PERMISSION_A,
  SUBSCRIPTION_A_PERMISSION_D,
  SUBSCRIPTION_NA_PERMISSION_ASK,
  SUBSCRIPTION_NA_PERMISSION_A,
  SUBSCRIPTION_NA_PERMISSION_D,
  SW_NA,
  ERROR,
}

export default function Push() {
  const [sub, setSub] = useState<string>();
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<NotificationStatus>();
  const params = useSearchParams();

  const handleLoadSubscription = async () => {
    setLoading(true);
    try {
      const sw = await navigator.serviceWorker.register('/service-worker.js');

      if (sw.active) {
        if (Notification.permission === 'default') {
          await Notification.requestPermission();
        }

        let ps = await sw.pushManager.getSubscription();
        if (Notification.permission === 'granted') {
          ps = await sw.pushManager.subscribe({
            applicationServerKey: process.env.NEXT_PUBLIC_VAPID_PUBKEY,
            userVisibleOnly: true,
          });

          if (ps != null) {
            setSub(JSON.stringify(ps2Sub(ps), null, '  '));
            setStatus(NotificationStatus.SUBSCRIPTION_A_PERMISSION_A);
          } else {
            setSub(undefined);
            setStatus(NotificationStatus.SUBSCRIPTION_NA_PERMISSION_A);
          }
        } else if (Notification.permission === 'denied') {
          if (ps != null) {
            setSub(undefined);
            setStatus(NotificationStatus.SUBSCRIPTION_A_PERMISSION_D);
          } else {
            setSub(undefined);
            setStatus(NotificationStatus.SUBSCRIPTION_NA_PERMISSION_D);
          }
        } else {
          if (ps != null) {
            setSub(undefined);
            setStatus(NotificationStatus.SUBSCRIPTION_A_PERMISSION_ASK);
          } else {
            setSub(undefined);
            setStatus(NotificationStatus.SUBSCRIPTION_NA_PERMISSION_ASK);
          }
        }

        if (ps) {
          setSub(JSON.stringify(ps2Sub(ps), null, '  '));
        } else {
          setSub(undefined);
        }
      } else {
        setStatus(NotificationStatus.SW_NA);
      }
    } catch {
      setStatus(NotificationStatus.ERROR);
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

  const statusDescription = useMemo(() => {
    switch (status) {
      case NotificationStatus.SUBSCRIPTION_A_PERMISSION_ASK: {
        return 'Subscription available, will ask for permission';
      }
      case NotificationStatus.SUBSCRIPTION_A_PERMISSION_A: {
        return 'Subscription and permissions available, all systems running!';
      }
      case NotificationStatus.SUBSCRIPTION_A_PERMISSION_D: {
        return 'Subscription available but permissions denied, should unsubscribe';
      }
      case NotificationStatus.SUBSCRIPTION_NA_PERMISSION_ASK: {
        return 'Will ask for permission and then create a subscription';
      }
      case NotificationStatus.SUBSCRIPTION_NA_PERMISSION_A: {
        return 'Permissions granted, just need to create a subscription';
      }
      case NotificationStatus.SUBSCRIPTION_NA_PERMISSION_D: {
        return 'Subscription unavailable and permissions denied';
      }
      case NotificationStatus.SW_NA: {
        return 'Service worker unavailable or not active';
      }
      case NotificationStatus.ERROR: {
        return 'Something very wrong just happened';
      }
    }
  }, [status]);

  const isSubscribable = useMemo(() => {
    switch (status) {
      case NotificationStatus.SUBSCRIPTION_A_PERMISSION_ASK:
      case NotificationStatus.SUBSCRIPTION_NA_PERMISSION_ASK: {
        return true;
      }
      default: {
        return false;
      }
    }
  }, [status]);

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const sw = await navigator.serviceWorker.register('/service-worker.js');

        if (sw.active) {
          const ps = await sw.pushManager.getSubscription();
          if (ps) {
            if (Notification.permission === 'denied') {
              ps.unsubscribe();
              setSub(undefined);
            } else {
              setSub(JSON.stringify(ps2Sub(ps), null, '  '));
            }
            switch (Notification.permission) {
              case 'default': {
                setStatus(NotificationStatus.SUBSCRIPTION_A_PERMISSION_ASK);
                break;
              }
              case 'granted': {
                setStatus(NotificationStatus.SUBSCRIPTION_A_PERMISSION_A);
                break;
              }
              case 'denied': {
                setStatus(NotificationStatus.SUBSCRIPTION_A_PERMISSION_D);
                break;
              }
            }
          } else {
            setSub(undefined);
            switch (Notification.permission) {
              case 'default': {
                setStatus(NotificationStatus.SUBSCRIPTION_NA_PERMISSION_ASK);
                break;
              }
              case 'granted': {
                setStatus(NotificationStatus.SUBSCRIPTION_NA_PERMISSION_ASK);
                break;
              }
              case 'denied': {
                setStatus(NotificationStatus.SUBSCRIPTION_NA_PERMISSION_D);
                break;
              }
            }
          }
        } else {
          setStatus(NotificationStatus.SW_NA);
        }
      } catch {
        setStatus(NotificationStatus.ERROR);
      }

      setLoading(false);
    })();
  }, []);

  return (
    <>
      {params.get('success') === 'true' && (
        <p>Yes! we can set back parameters after logging in!</p>
      )}
      <p>Status: {statusDescription}</p>
      {sub && (
        <>
          <pre>{sub}</pre>
          <button onClick={handleDownloadSubscription}>Download</button>
        </>
      )}
      {isSubscribable && (
        <button onClick={handleLoadSubscription} disabled={loading}>
          Create or load subscription
        </button>
      )}
    </>
  );
}
