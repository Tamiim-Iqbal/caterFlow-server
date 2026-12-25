import express, { type Express, type Request, type Response, type NextFunction } from 'express';
import router from './routes/index.ts';
const app: Express = express();

app.use(express.json());
app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", process.env.CLIENT_URL ?? "http://localhost:3000");
  res.header("Access-Control-Allow-Headers", "Content-Type, Authorization");
  res.header("Access-Control-Allow-Methods", "GET, POST, PUT, PATCH, DELETE, OPTIONS");
  if (req.method === "OPTIONS") return void res.sendStatus(204);
  next();
});
app.use('/api/v1', router);

app.get('/', (req: Request, res: Response) => {
  res.send('CaterFlow Server is running!');
});

app.use((error: Error & { status?: number }, _req: Request, res: Response, _next: NextFunction) => {
  const status = error.status ?? 500;
  if (status === 500) console.error(error);
  res.status(status).send({ message: status === 500 ? "Something went wrong" : error.message });
});

export default app;