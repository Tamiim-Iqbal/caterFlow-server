import { MongoClient } from "mongodb";
import "dotenv/config";

const uri = process.env.MONGODB_URI;

if (!uri) {
  throw new Error("MONGODB_URI is not defined");
}

const client = new MongoClient(uri);

let isConnected = false;
let connectionPromise: Promise<MongoClient> | null = null;

export async function connectToMongoDB() {
  if (isConnected) {
    return client;
  }

  if (!connectionPromise) {
    connectionPromise = client.connect()
      .then((connectedClient) => {
        isConnected = true;
        console.log("Successfully connected to MongoDB!");
        return connectedClient;
      })
      .catch((error) => {
        connectionPromise = null;
        throw error;
      });
  }

  return connectionPromise;
}

export const db = client.db("caterFlow");

export async function disconnectFromMongoDB() {
  await client.close();
  isConnected = false;
  connectionPromise = null;
}