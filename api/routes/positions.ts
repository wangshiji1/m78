import express from 'express';
import { db } from '../db';

const router = express.Router();

router.get('/', (req, res) => {
  try {
    const status = req.query.status as string;
    const positions = db.getPositions(status);
    
    res.json({
      success: true,
      data: positions
    });
  } catch (error) {
    console.error('Get positions error:', error);
    res.status(500).json({
      success: false,
      message: '获取岗位列表失败'
    });
  }
});

router.get('/:id', (req, res) => {
  try {
    const position = db.getPositionById(req.params.id);
    
    if (!position) {
      return res.status(404).json({
        success: false,
        message: '岗位不存在'
      });
    }

    res.json({
      success: true,
      data: position
    });
  } catch (error) {
    console.error('Get position error:', error);
    res.status(500).json({
      success: false,
      message: '获取岗位详情失败'
    });
  }
});

router.post('/', (req, res) => {
  try {
    const position = db.createPosition(req.body);
    
    res.json({
      success: true,
      data: position,
      message: '岗位创建成功'
    });
  } catch (error) {
    console.error('Create position error:', error);
    res.status(500).json({
      success: false,
      message: '创建岗位失败'
    });
  }
});

router.put('/:id', (req, res) => {
  try {
    const updated = db.updatePosition(req.params.id, req.body);
    
    if (!updated) {
      return res.status(404).json({
        success: false,
        message: '岗位不存在'
      });
    }

    res.json({
      success: true,
      data: updated
    });
  } catch (error) {
    console.error('Update position error:', error);
    res.status(500).json({
      success: false,
      message: '更新岗位失败'
    });
  }
});

router.delete('/:id', (req, res) => {
  try {
    const deleted = db.deletePosition(req.params.id);
    
    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: '岗位不存在'
      });
    }

    res.json({
      success: true,
      message: '删除成功'
    });
  } catch (error) {
    console.error('Delete position error:', error);
    res.status(500).json({
      success: false,
      message: '删除失败'
    });
  }
});

export default router;
