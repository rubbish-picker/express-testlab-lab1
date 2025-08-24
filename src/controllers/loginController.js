import tencentcloud from "tencentcloud-sdk-nodejs";
import dotenv from "dotenv";
import { TelCode } from "../models/telCodeModel.js";
import { User } from "../models/userModel.js";
import {telCodeSendInterval, telCodeExpirationTime} from "../config.js";
import { generateToken } from "../utils/jsonWebToken.js";

dotenv.config();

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
    if (data.SendStatusSet[0].Code !== "Ok") {
      throw new Error(`Failed to send SMS: ${data.SendStatusSet[0].Message}`);
    }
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
  if (lastCodeEntry&& (Date.now() - lastCodeEntry.updatedAt) < telCodeSendInterval) {
    return res.status(429).send({ message: "Please wait before requesting a new code" });
  }

  const code = Math.floor(100000 + Math.random() * 900000).toString();

  try{
    await sendTelCodeByTencent(tel, code);
    await TelCode.findOneAndUpdate(
      { tel },
      { code, updatedAt: Date.now(), codeUsed: false },
      { upsert: true, new: true }
    );
    res.send({ message: "Verification code sent successfully" });
  } catch (error) {
    res.status(500).send({ message: "Failed to send verification code" , error: error.message });
  }
}

export async function verifyTelCodeRequest(req, res) {
  const { tel, code, name } = req.body;
  if (!tel || !code) {
    return res.status(400).send({ message: "Telephone number and code are required" });
  }

  let telCodeEntry = await TelCode.findOneAndUpdate({ tel, code, codeUsed: false, updatedAt: { $gt: Date.now() - telCodeExpirationTime } }, 
  { codeUsed: true }, { new: true }); 

  if (!telCodeEntry) {
    return res.status(400).send({ message: "Invalid or expired verification code" });
  }

  let user = await User.findOne({ tel });
  if (!user) {
    user = new User({ tel, name: name || `User${tel}`, createdAt: Date.now(), lastLogin: Date.now() });
  } else {
    user.lastLogin = Date.now();
  }
  await user.save();

  // must login user first then generate token, because lastlogin time determines token validity
  const jwtToken = await generateToken(user);
  res.send({ message: "Login successful", token: jwtToken, user: {name: user.name, tel: user.tel } }).status(200);
}