// Starts MSW in the browser. Called before the app renders.
export async function enableMocking() {
  const { worker } = await import('@/shared/mocks/browser');
  return worker.start({
    onUnhandledRequest: 'bypass',
    serviceWorker: { url: '/mockServiceWorker.js' },
  });
}
