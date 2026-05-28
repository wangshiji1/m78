import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Upload,
  FileText,
  X,
  CheckCircle,
  AlertCircle,
  Loader2,
  ArrowLeft
} from 'lucide-react';
import { resumesAPI } from '../services/api';
import { useStore } from '../store/useStore';
import { formatFileSize, getFileTypeIcon } from '../utils/format';
import type { Resume } from '../../shared/types';

interface UploadingFile {
  file: File;
  progress: number;
  status: 'pending' | 'uploading' | 'success' | 'error';
  error?: string;
  resume?: Resume;
}

export default function ResumeUpload() {
  const [uploadingFiles, setUploadingFiles] = useState<UploadingFile[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const navigate = useNavigate();
  const { showNotification } = useStore();

  const validateFile = (file: File): boolean => {
    const allowedTypes = ['.pdf', '.docx', '.doc', '.jpg', '.jpeg', '.png', '.gif'];
    const maxSize = 10 * 1024 * 1024;
    const ext = file.name.substring(file.name.lastIndexOf('.')).toLowerCase();

    if (!allowedTypes.includes(ext)) {
      showNotification('error', `不支持的文件格式: ${file.name}`);
      return false;
    }
    if (file.size > maxSize) {
      showNotification('error', `文件过大: ${file.name} (最大10MB)`);
      return false;
    }
    return true;
  };

  const handleFiles = useCallback((files: FileList | null) => {
    if (!files || files.length === 0) return;

    const validFiles: UploadingFile[] = [];
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      if (validateFile(file)) {
        validFiles.push({
          file,
          progress: 0,
          status: 'pending'
        });
      }
    }

    if (validFiles.length > 0) {
      setUploadingFiles(prev => [...prev, ...validFiles]);
    }
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    handleFiles(e.dataTransfer.files);
  }, [handleFiles]);

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    handleFiles(e.target.files);
    e.target.value = '';
  };

  const removeFile = (index: number) => {
    setUploadingFiles(prev => prev.filter((_, i) => i !== index));
  };

  const uploadFile = async (item: UploadingFile, index: number): Promise<void> => {
    return new Promise((resolve) => {
      setUploadingFiles(prev => {
        const updated = [...prev];
        updated[index] = { ...item, status: 'uploading', progress: 0 };
        return updated;
      });

      const interval = setInterval(() => {
        setUploadingFiles(prev => {
          const updated = [...prev];
          if (updated[index].progress >= 90) {
            clearInterval(interval);
          } else {
            updated[index] = {
              ...updated[index],
              progress: Math.min(90, updated[index].progress + Math.random() * 20)
            };
          }
          return updated;
        });
      }, 200);

      resumesAPI.upload([item.file])
        .then((resumes) => {
          clearInterval(interval);
          setUploadingFiles(prev => {
            const updated = [...prev];
            updated[index] = {
              ...item,
              status: 'success',
              progress: 100,
              resume: resumes[0]
            };
            return updated;
          });
          resolve();
        })
        .catch((error) => {
          clearInterval(interval);
          setUploadingFiles(prev => {
            const updated = [...prev];
            updated[index] = {
              ...item,
              status: 'error',
              progress: 0,
              error: error.message || '上传失败'
            };
            return updated;
          });
          resolve();
        });
    });
  };

  const handleUploadAll = async () => {
    const pendingFiles = uploadingFiles.filter(f => f.status === 'pending');
    for (let i = 0; i < pendingFiles.length; i++) {
      const originalIndex = uploadingFiles.findIndex(f => f === pendingFiles[i]);
      await uploadFile(pendingFiles[i], originalIndex);
    }
    
    const successCount = uploadingFiles.filter(f => f.status === 'success').length;
    if (successCount > 0) {
      showNotification('success', `成功上传 ${successCount} 份简历`);
    }
  };

  const startExtraction = async () => {
    const successFiles = uploadingFiles.filter(f => f.status === 'success' && f.resume);
    if (successFiles.length === 0) {
      showNotification('info', '没有可处理的简历');
      return;
    }

    showNotification('info', '开始信息抽取，请稍候...');
    
    for (const item of successFiles) {
      if (item.resume) {
        try {
          await resumesAPI.extract(item.resume.id);
        } catch (error) {
          console.error('Extract error:', error);
        }
      }
    }

    showNotification('success', '信息抽取完成');
    navigate('/resumes');
  };

  const pendingCount = uploadingFiles.filter(f => f.status === 'pending').length;
  const uploadingCount = uploadingFiles.filter(f => f.status === 'uploading').length;
  const successCount = uploadingFiles.filter(f => f.status === 'success').length;
  const errorCount = uploadingFiles.filter(f => f.status === 'error').length;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <button
          onClick={() => navigate(-1)}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <ArrowLeft className="w-5 h-5 text-gray-600" />
        </button>
        <div>
          <h1 className="text-2xl font-bold text-gray-800">上传简历</h1>
          <p className="text-gray-500 mt-1">支持 PDF、Word、图片格式批量上传</p>
        </div>
      </div>

      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`relative border-2 border-dashed rounded-2xl p-12 text-center transition-all cursor-pointer ${
          isDragging
            ? 'border-primary-500 bg-primary-50'
            : 'border-gray-300 hover:border-primary-400 hover:bg-gray-50'
        }`}
      >
        <input
          type="file"
          multiple
          accept=".pdf,.docx,.doc,.jpg,.jpeg,.png,.gif"
          onChange={handleFileInput}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        />
        <div className="flex flex-col items-center">
          <div className={`w-16 h-16 rounded-full flex items-center justify-center mb-4 ${
            isDragging ? 'bg-primary-100' : 'bg-gray-100'
          }`}>
            <Upload className={`w-8 h-8 ${isDragging ? 'text-primary-600' : 'text-gray-400'}`} />
          </div>
          <p className="text-lg font-medium text-gray-800 mb-1">
            {isDragging ? '释放以上传文件' : '拖拽文件到此处'}
          </p>
          <p className="text-sm text-gray-500 mb-4">
            或点击选择文件，支持批量上传
          </p>
          <div className="flex flex-wrap justify-center gap-2 text-xs text-gray-400">
            <span className="px-2 py-1 bg-gray-100 rounded">📄 PDF</span>
            <span className="px-2 py-1 bg-gray-100 rounded">📝 Word</span>
            <span className="px-2 py-1 bg-gray-100 rounded">🖼️ 图片</span>
          </div>
        </div>
      </div>

      {uploadingFiles.length > 0 && (
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-800">
              待上传文件 ({uploadingFiles.length})
            </h3>
            <div className="flex items-center gap-4 text-sm">
              <span className="text-gray-500">
                待上传: {pendingCount}
              </span>
              <span className="text-blue-500">
                上传中: {uploadingCount}
              </span>
              <span className="text-success-600">
                成功: {successCount}
              </span>
              <span className="text-red-500">
                失败: {errorCount}
              </span>
            </div>
          </div>

          <div className="space-y-3 max-h-96 overflow-y-auto">
            {uploadingFiles.map((item, index) => (
              <div
                key={index}
                className="flex items-center gap-4 p-3 bg-gray-50 rounded-lg"
              >
                <div className="text-2xl">
                  {getFileTypeIcon(item.file.name.substring(item.file.name.lastIndexOf('.') + 1))}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-gray-800 truncate">{item.file.name}</p>
                  <p className="text-sm text-gray-500">{formatFileSize(item.file.size)}</p>
                  {item.status === 'uploading' && (
                    <div className="mt-2 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-primary-500 rounded-full transition-all duration-300"
                        style={{ width: `${item.progress}%` }}
                      />
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  {item.status === 'pending' && (
                    <button
                      onClick={() => removeFile(index)}
                      className="p-1 hover:bg-gray-200 rounded transition-colors"
                    >
                      <X className="w-4 h-4 text-gray-400" />
                    </button>
                  )}
                  {item.status === 'uploading' && (
                    <Loader2 className="w-5 h-5 text-primary-500 animate-spin" />
                  )}
                  {item.status === 'success' && (
                    <CheckCircle className="w-5 h-5 text-success-500" />
                  )}
                  {item.status === 'error' && (
                    <div className="flex items-center gap-1 text-red-500">
                      <AlertCircle className="w-5 h-5" />
                      <span className="text-xs">{item.error}</span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="flex gap-3 mt-6 pt-4 border-t border-gray-100">
            {pendingCount > 0 && (
              <button
                onClick={handleUploadAll}
                disabled={uploadingCount > 0}
                className="btn-primary flex items-center gap-2 disabled:opacity-50"
              >
                <Upload className="w-4 h-4" />
                {uploadingCount > 0 ? '上传中...' : '开始上传'}
              </button>
            )}
            {successCount > 0 && (
              <button
                onClick={startExtraction}
                className="btn-accent flex items-center gap-2"
              >
                <FileText className="w-4 h-4" />
                开始AI抽取
              </button>
            )}
            <button
              onClick={() => navigate('/resumes')}
              className="btn-secondary"
            >
              返回列表
            </button>
          </div>
        </div>
      )}

      <div className="card bg-blue-50 border-blue-100">
        <h4 className="font-medium text-blue-800 mb-2">💡 上传提示</h4>
        <ul className="text-sm text-blue-700 space-y-1">
          <li>• 支持 PDF (.pdf)、Word (.doc/.docx)、图片 (.jpg/.jpeg/.png/.gif) 格式</li>
          <li>• 单个文件最大 10MB，支持批量上传</li>
          <li>• 上传完成后系统将自动调用AI进行信息抽取</li>
          <li>• 图片格式简历将先进行OCR识别再抽取信息</li>
        </ul>
      </div>
    </div>
  );
}
