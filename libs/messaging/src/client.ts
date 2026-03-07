import { connect, type NatsConnection, type JetStreamManager, type JetStreamClient } from 'nats';

let nc: NatsConnection | null = null;
let jsm: JetStreamManager | null = null;
let js: JetStreamClient | null = null;

export async function connectNats(): Promise<NatsConnection> {
  if (!nc) {
    nc = await connect({
      servers: process.env.NATS_URL || 'nats://localhost:4222',
      name: 'openflow',
    });
  }
  return nc;
}

export async function getJetStream(): Promise<JetStreamClient> {
  if (!js) {
    const conn = await connectNats();
    js = conn.jetstream();
  }
  return js;
}

export async function getJetStreamManager(): Promise<JetStreamManager> {
  if (!jsm) {
    const conn = await connectNats();
    jsm = await conn.jetstreamManager();
  }
  return jsm;
}

export async function closeNats(): Promise<void> {
  if (nc) {
    await nc.drain();
    nc = null;
    jsm = null;
    js = null;
  }
}
