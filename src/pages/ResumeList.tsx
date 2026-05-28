import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Plus,
  Search,
  Filter,
  Eye,
  Trash2,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  User,
  Mail,
  Phone,
  Download
} from 'lucide-react';
import { resumesAPI } from '../services/api';
import { useStore } from '../store/useStore';
import {
  formatFileSize,
  formatDate,
  getStatusColor,
  getStatusText,
  getFileTypeIcon
} from '../utils/format';
import Loading from '../components/Loading';
import SkillTag from '../components/SkillTag';
import ExportModal from '../components/ExportModal';
import type { Resume } from '../../shared/types';

export default function ResumeList() {
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [pageSize] = useState(10);
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchKeyword, setSearchKeyword] = useState('');
  const [showExportModal, setShowExportModal] = useState(false);
  const navigate = useNavigate();
  const { showNotification, setLoading: setGlobalLoading } = useStore();

  useEffect(() => {
    loadResumes();
  }, [page, statusFilter]);

  const loadResumes = async () => {
    setLoading(true);
    try {
      const result = await resumesAPI.getList(page, pageSize, statusFilter);
      setResumes(result.list);
      setTotal(result.total);
    } catch (error) {
      showNotification('error', '加载简历列表失败');
    } finally {
      setLoading(false);
    }
  };

  const handleExtract = async (id: string) => {
    setGlobalLoading(true);
    try {
      await resumesAPI.extract(id);
      showNotification('success', '信息抽取完成');
      loadResumes();
    } catch (error) {
      showNotification('error', '信息抽取失败');
    } finally {
      setGlobalLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('确定要删除这份简历吗？')) return;
    
    try {
      await resumesAPI.delete(id);
      showNotification('success', '删除成功');
      loadResumes();
    } catch (error) {
      showNotification('error', '删除失败');
    }
  };

  const totalPages = Math.ceil(total / pageSize);
  const filteredResumes = searchKeyword
    ? resumes.filter(r =>
        r.extractedData?.name?.includes(searchKeyword) ||
        r.extractedData?.email?.includes(searchKeyword) ||
        r.fileName.includes(searchKeyword)
      )
    : resumes;

  if (loading) return <Loading text="加载中..." />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">简历列表</h1>
          <p className="text-gray-500 mt-1">共 {total} 份简历</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setShowExportModal(true)}
            className="btn-secondary flex items-center gap-2"
          >
            <Download className="w-4 h-4" />
            导出
          </button>
          <button
            onClick={() => navigate('/resumes/upload')}
            className="btn-primary flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            上传简历
          </button>
        </div>
      </div>

      <div className="card p-4">
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
          <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
            <div className="relative flex-1 sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="搜索姓名、邮箱..."
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
                className="input-field pl-9"
              />
            </div>
            <div className="flex gap-2">
              <Filter className="w-5 h-5 text-gray-400 mt-2" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="input-field"
              >
                <option value="all">全部状态</option>
                <option value="uploaded">待处理</option>
                <option value="parsing">解析中</option>
                <option value="extracted">已完成</option>
                <option value="error">处理失败</option>
              </select>
            </div>
          </div>
          <button
            onClick={loadResumes}
            className="btn-secondary flex items-center gap-2"
          >
            <RefreshCw className="w-4 h-4" />
            刷新
          </button>
        </div>
      </div>

      <div className="space-y-4">
        {filteredResumes.length === 0 ? (
          <div className="card text-center py-12">
            <div className="text-gray-400 mb-2">📄</div>
            <p className="text-gray-500">暂无简历数据</p>
          </div>
        ) : (
          filteredResumes.map((resume, index) => (
            <div
              key={resume.id}
              className="card animate-slide-up cursor-pointer hover:shadow-lg transition-all"
              style={{ animationDelay: `${index * 0.05}s` }}
              onClick={() => navigate(`/resumes/${resume.id}`)}
            >
              <div className="flex flex-col lg:flex-row lg:items-center gap-4">
                <div className="flex items-center gap-4 flex-1">
                  <div className="w-12 h-12 bg-primary-50 rounded-full flex items-center justify-center text-2xl">
                    {getFileTypeIcon(resume.fileType)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3">
                      <h3 className="font-semibold text-gray-800 truncate">
                        {resume.extractedData?.name || resume.fileName}
                      </h3>
                      <span className={`status-badge ${getStatusColor(resume.status)}`}>
                        {getStatusText(resume.status)}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-4 mt-1 text-sm text-gray-500">
                      <span className="flex items-center gap-1">
                        <Mail className="w-3 h-3" />
                        {resume.extractedData?.email || '-'}
                      </span>
                      <span className="flex items-center gap-1">
                        <Phone className="w-3 h-3" />
                        {resume.extractedData?.phone || '-'}
                      </span>
                    </div>
                    {resume.extractedData?.skills && resume.extractedData.skills.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-2">
                        {resume.extractedData.skills.slice(0, 5).map((skill, i) => (
                          <SkillTag key={i} skill={skill} />
                        ))}
                        {resume.extractedData.skills.length > 5 && (
                          <span className="text-xs text-gray-400">
                            +{resume.extractedData.skills.length - 5}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 lg:gap-4 text-sm">
                  <div className="text-gray-500">
                    {formatFileSize(resume.fileSize)}
                  </div>
                  <div className="text-gray-400">
                    {formatDate(resume.createdAt)}
                  </div>
                  <div className="flex gap-2" onClick={(e) => e.stopPropagation()}>
                    {resume.status === 'uploaded' && (
                      <button
                        onClick={() => handleExtract(resume.id)}
                        className="p-2 text-accent-600 hover:bg-accent-50 rounded-lg transition-colors"
                        title="开始抽取"
                      >
                        <RefreshCw className="w-4 h-4" />
                      </button>
                    )}
                    <button
                      onClick={() => navigate(`/resumes/${resume.id}`)}
                      className="p-2 text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                      title="查看详情"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(resume.id)}
                      className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                      title="删除"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <button
            onClick={() => setPage(p => Math.max(1, p - 1))}
            disabled={page === 1}
            className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <span className="text-sm text-gray-600">
            第 {page} / {totalPages} 页
          </span>
          <button
            onClick={() => setPage(p => Math.min(totalPages, p + 1))}
            disabled={page === totalPages}
            className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      )}

      <ExportModal
        isOpen={showExportModal}
        onClose={() => setShowExportModal(false)}
      />
    </div>
  );
}
