/**
 * SSE Client Manager
 *
 * Maintains the set of active Server-Sent Events connections and provides
 * a broadcast function to push events to all connected clients.
 */

/** @type {Set<import('express').Response>} */
const clients = new Set();

/**
 * Register a new SSE client response object.
 * @param {import('express').Response} res
 */
export function addClient(res) {
  clients.add(res);
}

/**
 * Remove an SSE client (called when the connection closes).
 * @param {import('express').Response} res
 */
export function removeClient(res) {
  clients.delete(res);
}

/**
 * Return the number of currently connected SSE clients.
 */
export function clientCount() {
  return clients.size;
}

/**
 * Broadcast an event to all connected SSE clients.
 *
 * @param {string} eventName - SSE event name (e.g. "signal")
 * @param {object} data - JSON-serialisable payload
 */
export function broadcast(eventName, data) {
  if (clients.size === 0) return;

  const payload = `event: ${eventName}\ndata: ${JSON.stringify(data)}\n\n`;
  for (const client of clients) {
    try {
      client.write(payload);
    } catch {
      // Client disconnected between the check and the write; clean up silently
      clients.delete(client);
    }
  }
}
