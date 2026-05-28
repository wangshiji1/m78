import express from 'express';
import { db } from '../db';
import type { LoginRequest, ApiResponse } from '../../shared/types';

const router = express.Router();

router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body as LoginRequest;
    
    if (!username || !password) {
      return res.status(400).json({
        success: false,
        message: '请输入用户名和密码'
      });
    }

    const result = await db.login(username, password);
    
    if (!result) {
      return res.status(401).json({
        success: false,
        message: '用户名或密码错误'
      });
    }

    res.json({
      success: true,
      data: {
        token: result.token,
        user: result.user
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: '登录失败，请稍后重试'
    });
  }
});

export default router;
