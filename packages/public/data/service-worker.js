importScripts('/service-worker-SW_NEXT_BUILD_TIMESTAMP.js');

self.addEventListener('notificationclick', (evt) => {
  evt.waitUntil(async () => {
    const allClients = await clients.matchAll({
      includeUncontrolled: true,
    });
    let activeClient;
    if (allClients.length > 0) {
      activeClient = allClients[0];
      activeClient.focus();
    } else {
      activeClient = await clients.openWindow('/');
    }
  });
});
