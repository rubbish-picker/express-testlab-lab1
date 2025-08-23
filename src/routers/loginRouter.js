import express from 'express';
import { sendTelCode, verifyTelCode } from '../controllers/loginController.js';

export const router = express.Router();

router.post('/sendTelCode', sendTelCode);
router.post('/verifyTelCode', verifyTelCode);