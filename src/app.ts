import express, { type Express, type Request, type Response } from 'express';
import router from './routes/index.ts';
const app: Express = express();

app.use(express.json());
app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", process.env.CLIENT_URL ?? "http://localhost:3000");
  res.header("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") return void res.sendStatus(204);
  next();
});
app.use('/api/v1', router);

app.get('/', (req: Request, res: Response) => {
  res.send('CaterFlow Server is running!');
});

export default app;