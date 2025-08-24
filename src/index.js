import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import { router as loginRouter } from './routers/loginRouter.js';
import db from './utils/mongodb.js';

const app = express();
dotenv.config();
const PORT = process.env.PORT;

app.use(cors());
app.use(express.json());

app.use('/api/login', loginRouter);

app.get('/', (req, res) => {
  res.send('Hello World!');
});

db.connect().then(() => {
  console.log('Database connected successfully'); 
}).catch((error) => {
  console.error('Database connection failed', error);
  process.exit(1);
});

app.listen(PORT, () => {
  console.log(`Server is running on ${PORT}`);
});