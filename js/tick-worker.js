// Timers inside a worker are not slowed down the way page timers are in a
// background tab, so the end-of-session chime arrives on time.
setInterval(() => postMessage(0), 250);
