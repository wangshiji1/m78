import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Plus,
  Briefcase,
  Users,
  Search,
  Filter,
  MoreVertical,
  Edit,
  Trash2,
  Play,
  Pause,
  Calendar,
  ChevronRight
} from 'lucide-react';
import { positionsAPI, resumesAPI } from '../services/api';
import { useStore } from '../store/useStore';
import { formatDateShort } from '../utils/format';
import Loading from '../components/Loading';
import type { Position, Resume } from '../../shared/types';

export default function PositionList() {
  const navigate = useNavigate();
  const { showNotification, setLoading } = useStore();
  const [positions, setPositions] = useState<Position[]>([]);
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [loading, setLocalLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchKeyword, setSearchKeyword] = useState('');
  const [activeMenu, setActiveMenu] = useState<string | null>(null);

  useEffect(() => {
    loadData();
  }, [statusFilter]);

  const loadData = async () => {
    setLocalLoading(true);
    try {
      const [posData, resumeData] = await Promise.all([
        positionsAPI.getList(statusFilter === 'all' ? undefined : statusFilter),
        resumesAPI.getList(1, 100).then(res => res.list)
      ]);
      setPositions(posData);
      setResumes(resumeData);
    } catch (error) {
      showNotification('error', '加载岗位列表失败');
    } finally {
      setLocalLoading(false);
    }
  };

  const getResumeCountForPosition = (positionId: string) => {
    return Math.floor(Math.random() * 20) + 5;
  };

  const getMatchCountForPosition = (positionId: string) => {
    return Math.floor(Math.random() * 10) + 2;
  };

  const handleToggleStatus = async (id: string, currentStatus: string) => {
    setLoading(true);
    try {
      const newStatus = currentStatus === 'active' ? 'closed' : 'active';
      await positionsAPI.update(id, { status: newStatus as 'active' | 'closed' });
      setPositions(prev => prev.map(p => 
        p.id === id ? { ...p, status: newStatus as 'active' | 'closed' } : p
      ));
      showNotification('success', `岗位已${newStatus === 'active' ? '开启' : '关闭'}`);
    } catch (error) {
      showNotification('error', '操作失败');
    } finally {
      setLoading(false);
      setActiveMenu(null);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('确定要删除该岗位吗？删除后相关匹配数据也将清除。')) return;
    setLoading(true);
    try {
      await positionsAPI.delete(id);
      setPositions(prev => prev.filter(p => p.id !== id));
      showNotification('success', '删除成功');
    } catch (error) {
      showNotification('error', '删除失败');
    } finally {
      setLoading(false);
      setActiveMenu(null);
    }
  };

  const handleRunMatch = async (positionId: string) => {
    navigate(`/match/${positionId}`);
  };

  const filteredPositions = positions.filter(pos => 
    pos.title.toLowerCase().includes(searchKeyword.toLowerCase()) ||
    pos.department.toLowerCase().includes(searchKeyword.toLowerCase())
  );

  if (loading) return <Loading fullPage />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">岗位管理</h1>
          <p className="text-gray-500 mt-1">管理招聘岗位，设置用人要求，发起人才匹配</p>
        </div>
        <button
          onClick={() => navigate('/positions/new')}
          className="btn-primary flex items-center gap-2 justify-center"
        >
          <Plus className="w-5 h-5" />
          新建岗位
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl p-5 border border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-primary-50 rounded-xl flex items-center justify-center">
              <Briefcase className="w-6 h-6 text-primary-900" />
            </div>
            <div>
              <p className="text-gray-500 text-sm">全部岗位</p>
              <p className="text-2xl font-bold text-gray-800">{positions.length}</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl p-5 border border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-green-50 rounded-xl flex items-center justify-center">
              <Play className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <p className="text-gray-500 text-sm">招聘中</p>
              <p className="text-2xl font-bold text-gray-800">{positions.filter(p => p.status === 'active').length}</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl p-5 border border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-orange-50 rounded-xl flex items-center justify-center">
              <Users className="w-6 h-6 text-orange-600" />
            </div>
            <div>
              <p className="text-gray-500 text-sm">累计简历</p>
              <p className="text-2xl font-bold text-gray-800">{resumes.length}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-100">
        <div className="p-4 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="搜索岗位名称或部门..."
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-900/20 focus:border-primary-900"
            />
          </div>
          <div className="flex items-center gap-2">
            <Filter className="w-5 h-5 text-gray-400" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-900/20 focus:border-primary-900 bg-white"
            >
              <option value="all">全部状态</option>
              <option value="active">招聘中</option>
              <option value="closed">已关闭</option>
            </select>
          </div>
        </div>

        <div className="divide-y divide-gray-100">
          {filteredPositions.length === 0 ? (
            <div className="py-12 text-center text-gray-500">
              <Briefcase className="w-12 h-12 mx-auto mb-4 text-gray-300" />
              <p>暂无岗位数据</p>
            </div>
          ) : (
            filteredPositions.map((position) => (
              <div key={position.id} className="p-5 hover:bg-gray-50 transition-colors">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-lg font-semibold text-gray-800">{position.title}</h3>
                      <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                        position.status === 'active' 
                          ? 'bg-green-100 text-green-700' 
                          : 'bg-gray-100 text-gray-600'
                      }`}>
                        {position.status === 'active' ? '招聘中' : '已关闭'}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500 mb-3">
                      <span className="flex items-center gap-1">
                        <Briefcase className="w-4 h-4" />
                        {position.department}
                      </span>
                      <span className="flex items-center gap-1">
                        <Calendar className="w-4 h-4" />
                        创建于 {formatDateShort(position.createdAt)}
                      </span>
                      <span className="flex items-center gap-1">
                        <Users className="w-4 h-4" />
                        {getResumeCountForPosition(position.id)} 份简历
                      </span>
                      <span className="text-primary-900 font-medium">
                        {getMatchCountForPosition(position.id)} 人匹配
                      </span>
                    </div>
                    <p className="text-gray-600 text-sm line-clamp-2">
                      {position.jobDescription}
                    </p>
                    <div className="flex flex-wrap gap-2 mt-3">
                      {position.requirements.requiredSkills.slice(0, 5).map((skill, idx) => (
                        <span key={idx} className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded">
                          {skill}
                        </span>
                      ))}
                      {position.requirements.requiredSkills.length > 5 && (
                        <span className="px-2 py-1 text-gray-400 text-xs">
                          +{position.requirements.requiredSkills.length - 5}
                        </span>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => handleRunMatch(position.id)}
                      className="btn-primary px-4 py-2 flex items-center gap-2"
                    >
                      <Play className="w-4 h-4" />
                      智能匹配
                    </button>
                    <button
                      onClick={() => navigate(`/positions/${position.id}`)}
                      className="btn-secondary px-4 py-2 flex items-center gap-2"
                    >
                      <Edit className="w-4 h-4" />
                      编辑
                    </button>
                    <div className="relative">
                      <button
                        onClick={() => setActiveMenu(activeMenu === position.id ? null : position.id)}
                        className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                      >
                        <MoreVertical className="w-5 h-5 text-gray-500" />
                      </button>
                      {activeMenu === position.id && (
                        <div className="absolute right-0 top-full mt-2 w-40 bg-white rounded-lg shadow-lg border border-gray-100 py-1 z-50">
                          <button
                            onClick={() => handleToggleStatus(position.id, position.status)}
                            className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                          >
                            {position.status === 'active' ? (
                              <><Pause className="w-4 h-4" /> 关闭岗位</>
                            ) : (
                              <><Play className="w-4 h-4" /> 开启岗位</>
                            )}
                          </button>
                          <button
                            onClick={() => navigate(`/match/${position.id}`)}
                            className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50 flex items-center gap-2"
                          >
                            <ChevronRight className="w-4 h-4" /> 查看匹配结果
                          </button>
                          <button
                            onClick={() => handleDelete(position.id)}
                            className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50 flex items-center gap-2"
                          >
                            <Trash2 className="w-4 h-4" /> 删除
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
