import { MongoClient } from 'mongodb';

export async function connectToDatabase() {
  const url = process.env.MONGODB_URI
  const client = await MongoClient.connect(url)

  return client;
}

