if (PHASE_PRODUCTION_BUILD) {
  importScripts('/service-worker-SW_NEXT_BUILD_TIMESTAMP.js');
}

self.addEventListener('push', (evt) => {
  const data = evt.data.json();
  evt.waitUntil(
    self.registration.showNotification(data.title, {
      body: data.body,
      icon: '/logo192.png',
      tag: data.tag || 'general',
      data: { url: data.url || '/' },
    })
  );
});

self.addEventListener('notificationclick', (evt) => {
  evt.notification.close();
  const url = evt.notification.data?.url ?? '/';
  evt.waitUntil(
    clients
      .matchAll({
        includeUncontrolled: true,
      })
      .then((allClients) => {
        for (const client of allClients) {
          const clientUrl = new URL(client.url);
          if (clientUrl.pathname === url) {
            client.focus();
            return client;
          }
        }
        return clients.openWindow(url);
      })
  );
});
