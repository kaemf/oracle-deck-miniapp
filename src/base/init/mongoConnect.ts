import { MongoClient } from "mongodb";
import { config } from "../config";

/**
 * Connects to MongoDB using `MONGODB_URI` from runtime configuration.
 */
export default async function connectMongodb(): Promise<MongoClient> {
  try {
    console.log("Connecting to MongoDB...");
    const client = new MongoClient(config.mongodbUri);
    await client.connect();
    console.log("Done");
    return client;
  } catch (error) {
    console.error("\n\nFatal Error to connect to MongoDB:\n", error);
    process.exit(1);
  }
}
