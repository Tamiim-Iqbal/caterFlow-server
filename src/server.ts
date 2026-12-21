import app from "./app.ts";
import { connectToMongoDB } from "./modules/config/db.ts";

const PORT = 8000;

connectToMongoDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
});