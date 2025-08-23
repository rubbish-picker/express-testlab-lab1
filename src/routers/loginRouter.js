import express from 'express';
import { sendTelCodeRequest, verifyTelCodeRequest } from '../controllers/loginController.js';

export const router = express.Router();

router.post('/sendTelCode', sendTelCodeRequest);
router.post('/verifyTelCode', verifyTelCodeRequest);