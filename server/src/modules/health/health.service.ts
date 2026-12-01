import {
  getReplicaSetName,
  isDatabaseConnected,
} from '../../config/database.js';

export async function getHealth() {
  const connected = isDatabaseConnected();

  const replicaSet = connected ? await getReplicaSetName() : null;

  return {
    status: connected ? 'ok' : 'degraded',
    database: connected ? 'connected' : 'disconnected',
    replicaSet,
    uptimeSeconds: Math.floor(process.uptime()),
    timestamp: new Date().toISOString(),
  };
}

export function getLiveness() {
  return {
    status: 'ok',
    uptimeSeconds: Math.floor(process.uptime()),
    timestamp: new Date().toISOString(),
  };
}
