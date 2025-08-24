import dotenv from "dotenv";
import jwt from "jsonwebtoken"; 
import { User } from "../models/userModel.js";
import { jwtExpirationTime } from "../config.js";
dotenv.config();

export async function generateToken(user) {
    const payload = {
        userId: user._id,
        tel: user.tel,
    };
  return jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: jwtExpirationTime }); 
}

export async function verifyToken(token) {
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const {tel, userId, exp} = payload;
    const user = await User.findById(userId);
    if (!user || user.tel !== tel) {
        throw new Error("Invalid token: user not found or tel changed");
    }

    // Check if token is expired due to another login
    //plus 1 second because lastlogin time uses miliseconds while exp in seconds
    if((exp+1) * 1000 < user.lastLogin.getTime()) {
        throw new Error("Token expired due to anotherLogin");
    }
    
    return payload;

  } catch (err) {
    console.error("Token verification failed:", err);
    return null;
  }
}

