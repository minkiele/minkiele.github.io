importScripts('/service-worker-SW_NEXT_BUILD_TIMESTAMP.js');

self.addEventListener('push', (evt) => {
  const data = evt.data.json();
  evt.waitUntil(
    self.registration.showNotification(data.title, {
      body: data.body,
      icon: '/icon-192.png',
      tag: data.tag || 'general',
      data: { url: data.url || '/' },
    })
  );
});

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
