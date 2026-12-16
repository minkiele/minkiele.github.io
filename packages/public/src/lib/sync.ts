import { thunkify } from 'ramda';
import { useCallback, useSyncExternalStore } from 'react';

const subscriptions: Array<(() => void) | undefined> = [];
const freed: Array<number> = [];
const free = thunkify((index: number) => {
  subscriptions[index] = undefined;
  freed.push(index);
});

const handleSubscription = (onStoreChange: () => void) => {
  const index = freed.shift() ?? subscriptions.length;
  subscriptions[index] = onStoreChange;
  return free(index);
};

const notifyStoreChange = () => {
  subscriptions.forEach((subscription) => {
    subscription?.();
  });
};

let snapshot = Notification.permission;

export const useNotificationPermission = () => {
  const requestPermission = useCallback(async () => {
    const newPermission = await Notification.requestPermission();
    if (newPermission !== snapshot) {
      snapshot = newPermission;
    }
    notifyStoreChange();
  }, []);

  return [
    requestPermission,
    useSyncExternalStore(
      handleSubscription,
      () => snapshot,
      () => null
    ),
  ];
};
