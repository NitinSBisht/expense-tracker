import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User } from '../models';
import { AppError } from '../utils/AppError';
import { config } from '../config/env.config';

export const registerUser = async (data: any) => {
  const { name, email, password } = data;

  const userExists = await User.findOne({ where: { email } });
  if (userExists) {
    throw new AppError('Email already in use', 400);
  }

  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(password, salt);

  const user = await User.create({
    name,
    email,
    password: hashedPassword,
  });

  return _generateAuthResponse(user);
};

export const loginUser = async (data: any) => {
  const { email, password } = data;

  const user = await User.findOne({ where: { email } });
  if (!user) {
    throw new AppError('Invalid credentials', 401);
  }

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) {
    throw new AppError('Invalid credentials', 401);
  }

  return _generateAuthResponse(user);
};

const _generateAuthResponse = (user: User) => {
  const token = jwt.sign({ id: user.id }, config.jwt.secret, {
    expiresIn: config.jwt.expiresIn as any,
  });

  return {
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
    },
    token,
  };
};
