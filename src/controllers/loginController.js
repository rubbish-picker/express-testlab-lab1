import tencentcloud from "tencentcloud-sdk-nodejs";
import dotenv from "dotenv";
import { TelCode } from "../models/telCodeModel.js";
dotenv.config();

const telCodeSendInterval = 60 * 0; // 1 minute

const telCodeClient = tencentcloud.sms.v20210111.Client;
const telCodeClientConfig = {
  credential: {
    secretId: process.env.TENCENT_SECRET_ID,
    secretKey: process.env.TENCENT_SECRET_KEY,
  },
  region: "ap-guangzhou",
  profile: {
    httpProfile: {
      endpoint: "sms.tencentcloudapi.com",
    },
  },
};

async function sendTelCodeByTencent(tel, code) {
  const client = new telCodeClient(telCodeClientConfig);
  const params = {
    PhoneNumberSet: [`+86${tel}`],
    SmsSdkAppId: "1400917162",
    SignName: "陵水鸿知源",
    TemplateId: "2181893",
    TemplateParamSet: [code],
  };
  try {
    const data = await client.SendSms(params);
    console.log("sendTelCodeByTencent success:", data);
    return data;
  } catch (err) {
    console.error("sendTelCodeByTencent error:", err);
    throw err;
  }
}

export async function sendTelCodeRequest(req, res) {
  console.log('Request body:', req.body); // Log the request body to see its contents
  const { tel } = req.body;
  if (!tel) {
    return res.status(400).send({ message: "Telephone number is required" });
  }

  let lastCodeEntry = await TelCode.findOne({ tel });

  // Limit to one code request per minute
  if (lastCodeEntry&& (Date.now() - lastCodeEntry.updateAt) < telCodeSendInterval) {
    return res.status(429).send({ message: "Please wait before requesting a new code" });
  }

  const code = Math.floor(100000 + Math.random() * 900000).toString();

  try{
    await sendTelCodeByTencent(tel, code);
    await TelCode.findOneAndUpdate(
      { tel },
      { code, updateAt: Date.now() },
      { upsert: true, new: true }
    );
    res.send({ message: "Verification code sent successfully" });
  } catch (error) {
    res.status(500).send({ message: "Failed to send verification code" , error: error.message });
  }
}

export function verifyTelCodeRequest(req, res) {
  res.send('Verify telephone code');
}