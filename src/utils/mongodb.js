import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

/**
 * 数据库连接模块
 * 
 * 该模块用于连接到 MongoDB 数据库。
 * 使用 mongoose 进行连接，并从环境变量中读取 MongoDB URI。
 */

/**
 * 连接到 MongoDB 数据库
 * @returns {Promise<void>}
 * @throws {Error} 如果连接失败则抛出错误
 */
const connect = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Successfully connected to MongoDB');
  } catch (error) {
    console.error('Error connecting to MongoDB', error);
    throw error; 
  }
};

export default { connect };