import express from 'express';
import { db } from '../db';

const router = express.Router();

router.get('/stats', (req, res) => {
  try {
    const stats = db.getDashboardStats();
    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json({
      success: false,
      message: '获取统计数据失败'
    });
  }
});

export default router;
