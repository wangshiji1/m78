import express from 'express';
import multer from 'multer';
import { db } from '../db';
import path from 'path';

const router = express.Router();

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(process.cwd(), 'uploads'));
  },
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname}`);
  }
});

const upload = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['.pdf', '.docx', '.doc', '.jpg', '.jpeg', '.png', '.gif'];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowedTypes.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error('不支持的文件格式'));
    }
  }
});

router.get('/', (req, res) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const pageSize = parseInt(req.query.pageSize as string) || 10;
    const status = req.query.status as string;
    
    const result = db.getResumes(page, pageSize, status);
    
    res.json({
      success: true,
      data: {
        list: result.data,
        total: result.total,
        page,
        pageSize
      }
    });
  } catch (error) {
    console.error('Get resumes error:', error);
    res.status(500).json({
      success: false,
      message: '获取简历列表失败'
    });
  }
});

router.get('/:id', (req, res) => {
  try {
    const resume = db.getResumeById(req.params.id);
    
    if (!resume) {
      return res.status(404).json({
        success: false,
        message: '简历不存在'
      });
    }

    res.json({
      success: true,
      data: resume
    });
  } catch (error) {
    console.error('Get resume error:', error);
    res.status(500).json({
      success: false,
      message: '获取简历详情失败'
    });
  }
});

router.post('/upload', upload.array('files'), (req, res) => {
  try {
    if (!req.files || (req.files as Express.Multer.File[]).length === 0) {
      return res.status(400).json({
        success: false,
        message: '请选择要上传的文件'
      });
    }

    const files = req.files as Express.Multer.File[];
    const uploadedResumes = files.map(file => {
      const ext = path.extname(file.originalname).toLowerCase();
      let fileType: 'pdf' | 'docx' | 'image';
      if (ext === '.pdf') fileType = 'pdf';
      else if (ext === '.docx' || ext === '.doc') fileType = 'docx';
      else fileType = 'image';

      return db.createResume(file.originalname, fileType, file.size);
    });

    res.json({
      success: true,
      data: uploadedResumes,
      message: `成功上传 ${uploadedResumes.length} 份简历`
    });
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({
      success: false,
      message: error instanceof Error ? error.message : '上传失败'
    });
  }
});

router.post('/:id/extract', async (req, res) => {
  try {
    const resume = await db.extractResumeInfo(req.params.id);
    
    if (!resume) {
      return res.status(404).json({
        success: false,
        message: '简历不存在'
      });
    }

    res.json({
      success: true,
      data: resume,
      message: '信息抽取完成'
    });
  } catch (error) {
    console.error('Extract error:', error);
    res.status(500).json({
      success: false,
      message: '信息抽取失败'
    });
  }
});

router.put('/:id', (req, res) => {
  try {
    const updated = db.updateResume(req.params.id, req.body);
    
    if (!updated) {
      return res.status(404).json({
        success: false,
        message: '简历不存在'
      });
    }

    res.json({
      success: true,
      data: updated
    });
  } catch (error) {
    console.error('Update resume error:', error);
    res.status(500).json({
      success: false,
      message: '更新简历失败'
    });
  }
});

router.delete('/:id', (req, res) => {
  try {
    const deleted = db.deleteResume(req.params.id);
    
    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: '简历不存在'
      });
    }

    res.json({
      success: true,
      message: '删除成功'
    });
  } catch (error) {
    console.error('Delete resume error:', error);
    res.status(500).json({
      success: false,
      message: '删除失败'
    });
  }
});

export default router;
