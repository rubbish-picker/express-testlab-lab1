import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import { router as loginRouter } from './routers/loginRouter.js';

const app = express();
dotenv.config();
const PORT = process.env.PORT;

app.use(cors());
app.use(express.json());

app.use('/api/login', loginRouter);

app.get('/', (req, res) => {
  res.send('Hello World!');
});

app.listen(PORT, () => {
  console.log(`Server is running on ${PORT}`);
});