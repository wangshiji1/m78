import express from 'express';
import { db } from '../db';
import type { ExportOptions } from '../../shared/types';

const router = express.Router();

router.get('/fields', (req, res) => {
  try {
    const fields = db.getExportFields();
    
    res.json({
      success: true,
      data: fields
    });
  } catch (error) {
    console.error('Get export fields error:', error);
    res.status(500).json({
      success: false,
      message: '获取导出字段失败'
    });
  }
});

router.post('/resumes', (req, res) => {
  try {
    const options: ExportOptions = req.body;
    const result = db.exportResumes(options);

    if (options.format === 'csv') {
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', `attachment; filename="${result.filename}"`);
      res.send('\ufeff' + result.content);
    } else {
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.setHeader('Content-Disposition', `attachment; filename="${result.filename}"`);
      res.send(result.content);
    }
  } catch (error) {
    console.error('Export error:', error);
    res.status(500).json({
      success: false,
      message: '导出失败'
    });
  }
});

export default router;
