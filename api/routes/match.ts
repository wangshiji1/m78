import express from 'express';
import { db } from '../db';

const router = express.Router();

router.post('/:positionId', async (req, res) => {
  try {
    const results = await db.runMatch(req.params.positionId);
    
    res.json({
      success: true,
      data: results,
      message: `匹配完成，共 ${results.length} 份简历`
    });
  } catch (error) {
    console.error('Match error:', error);
    res.status(500).json({
      success: false,
      message: '匹配失败'
    });
  }
});

router.get('/:positionId/results', (req, res) => {
  try {
    const results = db.getMatchResults(req.params.positionId);
    
    res.json({
      success: true,
      data: {
        list: results,
        total: results.length
      }
    });
  } catch (error) {
    console.error('Get match results error:', error);
    res.status(500).json({
      success: false,
      message: '获取匹配结果失败'
    });
  }
});

export default router;
