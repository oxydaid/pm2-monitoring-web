import { MongoClient } from 'mongodb';

const MONGO_URL = process.env.MONGO_URL || 'mongodb://127.0.0.1:27017';
const DB_NAME = process.env.DB_NAME || 'pm2_gui';

type SettingsDoc = {
  _id: string;
  [key: string]: unknown;
};

async function readSettings() {
  const client = new MongoClient(MONGO_URL, {
    serverSelectionTimeoutMS: 5000,
    connectTimeoutMS: 5000,
  });

  try {
    await client.connect();
    const db = client.db(DB_NAME);
    return (await db.collection<SettingsDoc>('settings').findOne({ _id: 'gui_settings' })) || {};
  } finally {
    await client.close().catch(() => {});
  }
}

async function writeSettings(data: Record<string, unknown>) {
  const client = new MongoClient(MONGO_URL, {
    serverSelectionTimeoutMS: 5000,
    connectTimeoutMS: 5000,
  });

  try {
    await client.connect();
    const db = client.db(DB_NAME);
    await db.collection<SettingsDoc>('settings').updateOne({ _id: 'gui_settings' }, { $set: data }, { upsert: true });
  } finally {
    await client.close().catch(() => {});
  }
}

export async function GET() {
  try {
    const settings = await readSettings();
    return new Response(JSON.stringify(settings), { headers: { 'Content-Type': 'application/json' } });
  } catch (e: any) {
    return new Response(JSON.stringify({ error: e.message }), { status: 500, headers: { 'Content-Type': 'application/json' } });
  }
}

export async function POST({ request }: { request: Request }) {
  try {
    const data = await request.json();
    await writeSettings(data);
    return new Response(JSON.stringify({ success: true, saved: data }), { headers: { 'Content-Type': 'application/json' } });
  } catch (e: any) {
    return new Response(JSON.stringify({ error: e.message || 'Invalid JSON' }), { status: 400, headers: { 'Content-Type': 'application/json' } });
  }
}
