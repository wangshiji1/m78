import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Save,
  Briefcase,
  BookOpen,
  Clock,
  Star,
  Plus,
  X,
  Trash2
} from 'lucide-react';
import { positionsAPI } from '../services/api';
import { useStore } from '../store/useStore';
import Loading from '../components/Loading';
import WeightConfig from '../components/WeightConfig';
import type { Position, PositionRequirements, MatchWeights } from '../../shared/types';

export default function PositionDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { showNotification, setLoading } = useStore();
  const [loading, setLocalLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isNew, setIsNew] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
    department: '',
    jobDescription: '',
    requirements: {
      minEducation: '本科',
      minExperience: 3,
      requiredSkills: [] as string[],
      preferredSkills: [] as string[],
      preferredMajors: [] as string[],
      salaryRange: '',
      preferredLocation: '',
      customWeights: {
        education: 0.3,
        experience: 0.3,
        skills: 0.25,
        major: 0.05,
        salary: 0.05,
        location: 0.05
      } as MatchWeights
    }
  });

  const [newRequiredSkill, setNewRequiredSkill] = useState('');
  const [newPreferredSkill, setNewPreferredSkill] = useState('');
  const [newMajor, setNewMajor] = useState('');

  useEffect(() => {
    if (id === 'new') {
      setIsNew(true);
      setLocalLoading(false);
    } else if (id) {
      loadPosition(id);
    }
  }, [id]);

  const loadPosition = async (positionId: string) => {
    setLocalLoading(true);
    try {
      const position = await positionsAPI.getById(positionId);
      setFormData({
        title: position.title,
        department: position.department,
        jobDescription: position.jobDescription,
        requirements: {
          minEducation: position.requirements.minEducation,
          minExperience: position.requirements.minExperience,
          requiredSkills: [...position.requirements.requiredSkills],
          preferredSkills: [...position.requirements.preferredSkills],
          preferredMajors: [...(position.requirements.preferredMajors || [])],
          salaryRange: position.requirements.salaryRange || '',
          preferredLocation: position.requirements.preferredLocation || '',
          customWeights: position.requirements.customWeights || {
            education: 0.3,
            experience: 0.3,
            skills: 0.25,
            major: 0.05,
            salary: 0.05,
            location: 0.05
          }
        }
      });
    } catch (error) {
      showNotification('error', '加载岗位信息失败');
    } finally {
      setLocalLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.title.trim()) {
      showNotification('error', '请输入岗位名称');
      return;
    }
    if (!formData.department.trim()) {
      showNotification('error', '请输入所属部门');
      return;
    }
    if (!formData.jobDescription.trim()) {
      showNotification('error', '请输入岗位职责');
      return;
    }

    setSaving(true);
    try {
      if (isNew) {
        await positionsAPI.create({
          title: formData.title,
          department: formData.department,
          jobDescription: formData.jobDescription,
          requirements: formData.requirements
        });
        showNotification('success', '岗位创建成功');
      } else if (id) {
        await positionsAPI.update(id, {
          title: formData.title,
          department: formData.department,
          jobDescription: formData.jobDescription,
          requirements: formData.requirements
        });
        showNotification('success', '岗位更新成功');
      }
      navigate('/positions');
    } catch (error) {
      showNotification('error', isNew ? '创建失败' : '更新失败');
    } finally {
      setSaving(false);
    }
  };

  const addSkill = (type: 'required' | 'preferred') => {
    const skill = type === 'required' ? newRequiredSkill : newPreferredSkill;
    if (!skill.trim()) return;
    
    setFormData(prev => ({
      ...prev,
      requirements: {
        ...prev.requirements,
        [type === 'required' ? 'requiredSkills' : 'preferredSkills']: 
          [...prev.requirements[type === 'required' ? 'requiredSkills' : 'preferredSkills'], skill.trim()]
      }
    }));
    
    if (type === 'required') setNewRequiredSkill('');
    else setNewPreferredSkill('');
  };

  const removeSkill = (type: 'required' | 'preferred', index: number) => {
    setFormData(prev => ({
      ...prev,
      requirements: {
        ...prev.requirements,
        [type === 'required' ? 'requiredSkills' : 'preferredSkills']: 
          prev.requirements[type === 'required' ? 'requiredSkills' : 'preferredSkills'].filter((_, i) => i !== index)
      }
    }));
  };

  const addMajor = () => {
    if (!newMajor.trim()) return;
    setFormData(prev => ({
      ...prev,
      requirements: {
        ...prev.requirements,
        preferredMajors: [...(prev.requirements.preferredMajors || []), newMajor.trim()]
      }
    }));
    setNewMajor('');
  };

  const removeMajor = (index: number) => {
    setFormData(prev => ({
      ...prev,
      requirements: {
        ...prev.requirements,
        preferredMajors: (prev.requirements.preferredMajors || []).filter((_, i) => i !== index)
      }
    }));
  };

  if (loading) return <Loading fullPage />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-gray-600 hover:text-primary-900 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>返回列表</span>
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-white rounded-xl border border-gray-100 p-6">
          <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
            <Briefcase className="w-6 h-6 text-primary-900" />
            {isNew ? '新建岗位' : '编辑岗位'}
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                岗位名称 <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                placeholder="例如：高级前端开发工程师"
                className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-900/20 focus:border-primary-900"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                所属部门 <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.department}
                onChange={(e) => setFormData(prev => ({ ...prev, department: e.target.value }))}
                placeholder="例如：技术部"
                className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-900/20 focus:border-primary-900"
              />
            </div>
          </div>

          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              岗位职责 <span className="text-red-500">*</span>
            </label>
            <textarea
              value={formData.jobDescription}
              onChange={(e) => setFormData(prev => ({ ...prev, jobDescription: e.target.value }))}
              placeholder="请详细描述岗位职责..."
              rows={5}
              className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-900/20 focus:border-primary-900 resize-none"
            />
          </div>
        </div>

        <div className="bg-white rounded-xl border border-gray-100 p-6">
          <h2 className="text-xl font-bold text-gray-800 mb-6 flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-accent-500" />
            任职要求
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                最低学历要求
              </label>
              <select
                value={formData.requirements.minEducation}
                onChange={(e) => setFormData(prev => ({
                  ...prev,
                  requirements: { ...prev.requirements, minEducation: e.target.value }
                }))}
                className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-900/20 focus:border-primary-900 bg-white"
              >
                <option value="高中">高中</option>
                <option value="大专">大专</option>
                <option value="本科">本科</option>
                <option value="硕士">硕士</option>
                <option value="博士">博士</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                最低工作经验 (年)
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="range"
                  min="0"
                  max="15"
                  value={formData.requirements.minExperience}
                  onChange={(e) => setFormData(prev => ({
                    ...prev,
                    requirements: { ...prev.requirements, minExperience: parseInt(e.target.value) }
                  }))}
                  className="flex-1"
                />
                <span className="w-16 text-center font-semibold text-primary-900">
                  {formData.requirements.minExperience} 年
                </span>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                薪资范围
              </label>
              <input
                type="text"
                value={formData.requirements.salaryRange}
                onChange={(e) => setFormData(prev => ({
                  ...prev,
                  requirements: { ...prev.requirements, salaryRange: e.target.value }
                }))}
                placeholder="例如：25k-40k"
                className="w-full px-4 py-2.5 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-900/20 focus:border-primary-900"
              />
            </div>
          </div>

          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
              <Star className="w-4 h-4 text-accent-500" />
              必备技能
            </label>
            <div className="flex flex-wrap gap-2 mb-3">
              {formData.requirements.requiredSkills.map((skill, index) => (
                <span
                  key={index}
                  className="inline-flex items-center gap-1 px-3 py-1.5 bg-primary-50 text-primary-900 rounded-full text-sm font-medium"
                >
                  {skill}
                  <button
                    type="button"
                    onClick={() => removeSkill('required', index)}
                    className="hover:text-red-500 transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={newRequiredSkill}
                onChange={(e) => setNewRequiredSkill(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill('required'))}
                placeholder="输入技能名称，按回车添加"
                className="flex-1 px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-900/20 focus:border-primary-900"
              />
              <button
                type="button"
                onClick={() => addSkill('required')}
                className="btn-secondary px-4 py-2 flex items-center gap-2"
              >
                <Plus className="w-4 h-4" />
                添加
              </button>
            </div>
          </div>

          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              加分技能
            </label>
            <div className="flex flex-wrap gap-2 mb-3">
              {formData.requirements.preferredSkills.map((skill, index) => (
                <span
                  key={index}
                  className="inline-flex items-center gap-1 px-3 py-1.5 bg-green-50 text-green-700 rounded-full text-sm font-medium"
                >
                  {skill}
                  <button
                    type="button"
                    onClick={() => removeSkill('preferred', index)}
                    className="hover:text-red-500 transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={newPreferredSkill}
                onChange={(e) => setNewPreferredSkill(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill('preferred'))}
                placeholder="输入技能名称，按回车添加"
                className="flex-1 px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-900/20 focus:border-primary-900"
              />
              <button
                type="button"
                onClick={() => addSkill('preferred')}
                className="btn-secondary px-4 py-2 flex items-center gap-2"
              >
                <Plus className="w-4 h-4" />
                添加
              </button>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              优先专业
            </label>
            <div className="flex flex-wrap gap-2 mb-3">
              {formData.requirements.preferredMajors?.map((major, index) => (
                <span
                  key={index}
                  className="inline-flex items-center gap-1 px-3 py-1.5 bg-purple-50 text-purple-700 rounded-full text-sm font-medium"
                >
                  {major}
                  <button
                    type="button"
                    onClick={() => removeMajor(index)}
                    className="hover:text-red-500 transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={newMajor}
                onChange={(e) => setNewMajor(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addMajor())}
                placeholder="输入专业名称，按回车添加"
                className="flex-1 px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-900/20 focus:border-primary-900"
              />
              <button
                type="button"
                onClick={addMajor}
                className="btn-secondary px-4 py-2 flex items-center gap-2"
              >
                <Plus className="w-4 h-4" />
                添加
              </button>
            </div>
          </div>
        </div>

        <WeightConfig
          weights={formData.requirements.customWeights}
          onChange={(weights) => setFormData(prev => ({
            ...prev,
            requirements: { ...prev.requirements, customWeights: weights }
          }))}
        />

        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="btn-secondary px-6 py-2.5"
          >
            取消
          </button>
          <button
            type="submit"
            disabled={saving}
            className="btn-primary px-6 py-2.5 flex items-center gap-2"
          >
            <Save className="w-4 h-4" />
            {saving ? '保存中...' : '保存'}
          </button>
        </div>
      </form>
    </div>
  );
}
