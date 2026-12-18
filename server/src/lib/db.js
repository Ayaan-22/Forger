import mongoose from "mongoose";

export const connectDB = async () => {
  const uri = process.env.MONGO_URI;

  if (!uri) {
    throw new Error("MONGO_URI is not defined in the environment variables");
  }

  mongoose.set("bufferCommands", false);
  const attempts = 5;
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      const conn = await mongoose.connect(uri, {
        serverSelectionTimeoutMS: 10_000,
        connectTimeoutMS: 10_000,
        socketTimeoutMS: 45_000,
        heartbeatFrequencyMS: 10_000,
      });
      console.log(`MongoDB connected (${conn.connection.host})`);
      mongoose.connection.on("disconnected", () => console.error("MongoDB disconnected; driver will attempt reconnection"));
      mongoose.connection.on("reconnected", () => console.info("MongoDB reconnected"));
      mongoose.connection.on("error", (error) => console.error("MongoDB connection error:", error.message));
      return;
    } catch (error) {
      console.error(`MongoDB connection attempt ${attempt}/${attempts} failed (${error.name || "DatabaseError"}): ${error.message}`);
      if (attempt === attempts) throw new Error("MongoDB startup connection retries exhausted", { cause: error });
      await new Promise((resolve) => setTimeout(resolve, Math.min(1000 * 2 ** (attempt - 1), 8000)));
    }
  }
};
