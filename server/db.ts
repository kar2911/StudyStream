import { MongoClient, Db } from 'mongodb';

if (!process.env.MONGODB_PASSWORD) {
  throw new Error(
    "MONGODB_PASSWORD must be set. Did you forget to add the database password?",
  );
}

const connectionString = `mongodb+srv://karthikjangam75:${process.env.MONGODB_PASSWORD}@cluster0.nhrdzqj.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0`;

let client: MongoClient;
let db: Db;

export async function connectToDatabase(): Promise<Db> {
  if (db) {
    return db;
  }

  try {
    client = new MongoClient(connectionString);
    await client.connect();
    db = client.db('record_writer_hub');
    console.log('Connected to MongoDB Atlas');
    return db;
  } catch (error) {
    console.error('Failed to connect to MongoDB:', error);
    throw error;
  }
}

export async function closeDatabase(): Promise<void> {
  if (client) {
    await client.close();
  }
}