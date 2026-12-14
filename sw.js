






const CACHE = 'momcal-v8';   
const ASSETS = [
  '/momcal-badge.png',
  '/momcal-appicon.png',
  '/manifest.json'
];

self.addEventListener('install', function(e){
  self.skipWaiting();
  e.waitUntil(
    caches.open(CACHE).then(function(c){ return c.addAll(ASSETS).catch(function(){}); })
  );
});

self.addEventListener('activate', function(e){
  e.waitUntil(
    caches.keys().then(function(keys){
      return Promise.all(keys.filter(function(k){ return k !== CACHE; }).map(function(k){ return caches.delete(k); }));
    }).then(function(){ return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function(e){
  const url = e.request.url;
  
  if (ASSETS.some(function(a){ return url.indexOf(a) !== -1; })) {
    e.respondWith(
      caches.match(e.request).then(function(r){ return r || fetch(e.request); })
    );
    return;
  }

  
  
  
  
  
  if (e.request.mode === 'navigate') {
    e.respondWith(
      fetch(e.request, { cache: 'no-cache' }).catch(function(){ return fetch(e.request); })
    );
    return;
  }
  
});


// ══════════════════════════════════════════════════════════








// ══════════════════════════════════════════════════════════

self.addEventListener('push', function(e){
  var d = {};
  try { d = e.data ? e.data.json() : {}; } catch(_) {
    try { d = { body: e.data.text() }; } catch(__) { d = {}; }
  }

  var title = d.title || '맘캘린더';
  var opts = {
    body:  d.body  || '찜한 공구 소식이 있어요',
    icon:  d.icon  || '/momcal-appicon.png',
    badge: '/momcal-badge.png',   
    tag:   d.tag   || 'momcal',       
    renotify: true,
    data:  { url: d.url || '/' },
    requireInteraction: false
  };

  e.waitUntil(self.registration.showNotification(title, opts));
});

self.addEventListener('notificationclick', function(e){
  e.notification.close();
  var target = (e.notification.data && e.notification.data.url) || '/';
  
  if (/^https?:\/\//i.test(target) && target.indexOf(self.location.origin) !== 0) { e.waitUntil(clients.openWindow ? clients.openWindow(target) : Promise.resolve()); return; }

  e.waitUntil(
    clients.matchAll({ type:'window', includeUncontrolled:true }).then(function(list){
      
      for (var i=0; i<list.length; i++){
        var c = list[i];
        if (c.url.indexOf(self.location.origin) === 0 && 'focus' in c){
          if ('navigate' in c && target !== '/') { try { c.navigate(target); } catch(_){} }
          return c.focus();
        }
      }
      if (clients.openWindow) return clients.openWindow(target);
    })
  );
});


self.addEventListener('pushsubscriptionchange', function(e){
  e.waitUntil(
    self.registration.showNotification('맘캘린더 알림 설정', {
      body: '알림 설정을 다시 확인해 주세요',
      icon: '/momcal-appicon.png',
      tag: 'momcal-resub',
      data: { url: '/' }
    })
  );
});
