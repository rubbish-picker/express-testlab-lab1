import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import { router as loginRouter } from './routers/loginRouter.js';
import db from './utils/mongodb.js';
import { loginCheck } from './authentication/authenticateToken.js';

const app = express();
dotenv.config();
const PORT = process.env.PORT;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use((req, res, next) => {
  if (['POST', 'PUT', 'PATCH'].indexOf(req.method) !== -1 && typeof req.body === 'undefined') {
    req.body = {};
  }
  next();
});

app.use('/api/login', loginRouter);

app.get('/', (req, res) => {
  res.send('Hello World!').status(200);
});

app.get('/testProtectedRoute', loginCheck,(req, res) => {
  res.send(req.body.user).status(200);
})

db.connect().then(() => {
  console.log('Database connected successfully'); 
}).catch((error) => {
  console.error('Database connection failed', error);
  process.exit(1);
});

app.listen(PORT, () => {
  console.log(`Server is running on ${PORT}`);
});