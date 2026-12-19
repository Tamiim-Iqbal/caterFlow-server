import app from './app.ts';
import { connectToMongoDB } from './modules/config/db.ts';

app.listen(8000, () => {
  connectToMongoDB()
});