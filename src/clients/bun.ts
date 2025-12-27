import type { Client } from '../../typings/interfaces';

export function loadBun(client: Client) {
  Bun.connect({
    hostname: 'canary.discord.com',
    port: 443,
    tls: { rejectUnauthorized: false },
    socket: {
      open: (socket: any) => {
        client.socket = socket;
        client.connectionStartTime = Date.now();
        socket.setNoDelay(true);
        socket.setKeepAlive(true, 1000);
        initiateKeepAliveMechanism(client);
      },
      data: (_socket: any, data: any) => processTrackedResponse(client, data.toString()),
      close: (_socket: any) => {
        client.socket = null;
        client.connectionStartTime = null;
        if (client.keepAliveInterval) clearInterval(client.keepAliveInterval);
        client.pendingRequests.clear();
        setTimeout(() => client.loadBun(), 1000);
      },
      error: (_socket: any, error: any) => console.error('❌ Erreur socket:', error.message),
    },
  });
}

function initiateKeepAliveMechanism(client: Client) {
  client.keepAliveInterval = setInterval(() => {
    if (!client.socket) return;
    const keepAliveRequest = `GET /api/v10/users/@me/settings HTTP/1.1\r\nHost: discord.com\r\nAuthorization: ${client.token}\r\nConnection: keep-alive\r\n\r\n`;
    try {
      client.socket.write(keepAliveRequest);
    } catch (error: any) {
      console.error('❌ Erreur keep-alive:', error.message);
    }
  }, 10000);
}

function processTrackedResponse(client: Client, responseData: string) {
  if (client.pendingRequests.size === 0) return;
  const [startTime, requestData] = client.pendingRequests.entries().next().value!;
  clearTimeout(requestData.timeout);
  client.pendingRequests.delete(startTime);
  setImmediate(() => requestData.handler(responseData));
}
