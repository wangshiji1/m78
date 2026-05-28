import express from 'express';
import { db } from '../db';

const router = express.Router();

router.get('/', (req, res) => {
  try {
    const keyword = (req.query.keyword as string) || '';
    const skills = req.query.skills ? (req.query.skills as string).split(',') : undefined;
    const education = req.query.education as string | undefined;
    const experienceMin = req.query.experienceMin ? parseInt(req.query.experienceMin as string) : undefined;

    const result = db.search(keyword, { skills, education, experienceMin });
    
    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    console.error('Search error:', error);
    res.status(500).json({
      success: false,
      message: '搜索失败'
    });
  }
});

export default router;
