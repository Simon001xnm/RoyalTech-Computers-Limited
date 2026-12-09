/**
 * Business Hub Service Worker
 * Basic PWA implementation for "Add to Home Screen" support.
 */

const CACHE_NAME = 'bh-v1';

self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(clients.claim());
});

self.addEventListener('fetch', (event) => {
  // Pass-through for all requests. 
  // Firestore handles its own persistence via IndexedDB.
  return;
});
