// Runs in the sign-in window: hands the answer to the timer page and closes.
// A BroadcastChannel only reaches pages of this same site.
{
  const channel = new BroadcastChannel('thai-mer-sign-in');
  channel.postMessage({ search: location.search, hash: location.hash });
  history.replaceState(null, '', location.pathname); // Keep the code out of the address bar.
  setTimeout(() => window.close(), 150);
}
