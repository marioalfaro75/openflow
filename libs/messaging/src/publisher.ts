import { StringCodec } from 'nats';
import { getJetStream } from './client.js';

const sc = StringCodec();

export async function publish<T>(subject: string, data: T): Promise<void> {
  const js = await getJetStream();
  await js.publish(subject, sc.encode(JSON.stringify(data)));
}
