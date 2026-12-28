self.addEventListener('install', function (event) {
    self.skipWaiting();
});

self.addEventListener('activate', function (event) {
    event.waitUntil(self.clients.claim());
});

self.addEventListener('notificationclick', function (event) {
    event.notification.close();
    var data = event.notification.data || {};
    var action = event.action || 'open';
    event.waitUntil(
        self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (clients) {
            clients.forEach(function (client) {
                client.postMessage({
                    type: 'BLOCK_ACTION',
                    blockId: data.blockId,
                    dayCode: data.dayCode,
                    action: action
                });
            });
            if (clients.length > 0 && 'focus' in clients[0]) {
                return clients[0].focus();
            }
            if (self.clients.openWindow) {
                return self.clients.openWindow('./');
            }
        })
    );
});
