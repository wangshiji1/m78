import express from 'express';
import { db } from '../db';

const router = express.Router();

router.post('/:resumeId/check', (req, res) => {
  try {
    const result = db.checkCompliance(req.params.resumeId);
    
    if (!result) {
      return res.status(404).json({
        success: false,
        message: '简历不存在'
      });
    }

    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    console.error('Compliance check error:', error);
    res.status(500).json({
      success: false,
      message: '合规校验失败'
    });
  }
});

router.get('/:resumeId', (req, res) => {
  try {
    const result = db.getComplianceResult(req.params.resumeId);
    
    if (!result) {
      return res.status(404).json({
        success: false,
        message: '暂无合规校验结果'
      });
    }

    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    console.error('Get compliance result error:', error);
    res.status(500).json({
      success: false,
      message: '获取校验结果失败'
    });
  }
});

router.post('/batch', (req, res) => {
  try {
    const { resumeIds } = req.body;
    const results = db.batchCheckCompliance(resumeIds);

    res.json({
      success: true,
      data: {
        results,
        total: results.length
      }
    });
  } catch (error) {
    console.error('Batch compliance check error:', error);
    res.status(500).json({
      success: false,
      message: '批量校验失败'
    });
  }
});

export default router;
