import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  Filter,
  X,
  User,
  Briefcase,
  GraduationCap,
  Award,
  Clock,
  ChevronRight,
  FileText,
  Highlighter,
  SlidersHorizontal
} from 'lucide-react';
import { searchAPI } from '../services/api';
import { useStore } from '../store/useStore';
import { formatDateShort, getStatusColor, getStatusText } from '../utils/format';
import SkillTag from '../components/SkillTag';
import Loading from '../components/Loading';
import type { Resume, SearchFilters } from '../../shared/types';

export default function SearchPage() {
  const navigate = useNavigate();
  const { showNotification, setLoading } = useStore();
  const [loading, setLocalLoading] = useState(false);
  const [keyword, setKeyword] = useState('');
  const [searchTriggered, setSearchTriggered] = useState(false);
  const [results, setResults] = useState<Resume[]>([]);
  const [total, setTotal] = useState(0);
  const [highlights, setHighlights] = useState<Record<string, string[]>>({});
  const [showFilters, setShowFilters] = useState(false);
  
  const [filters, setFilters] = useState<SearchFilters>({
    skills: [],
    education: '',
    experienceMin: 0
  });
  
  const [newSkill, setNewSkill] = useState('');

  const popularKeywords = ['React', 'Java', 'K8s', '产品经理', 'Vue3', 'Spring Boot', 'PS', '机器学习'];
  const educationOptions = ['', '高中', '大专', '本科', '硕士', '博士'];
  const experienceOptions = [0, 1, 3, 5, 8, 10];

  const handleSearch = async (searchKeyword?: string) => {
    const kw = searchKeyword !== undefined ? searchKeyword : keyword;
    if (!kw.trim() && !filters.skills?.length && !filters.education && !filters.experienceMin) {
      showNotification('info', '请输入搜索关键词或设置筛选条件');
      return;
    }

    setLocalLoading(true);
    setSearchTriggered(true);
    try {
      const data = await searchAPI.search(kw.trim(), filters);
      setResults(data.results);
      setTotal(data.total);
      setHighlights(data.highlights);
    } catch (error) {
      showNotification('error', '搜索失败');
    } finally {
      setLocalLoading(false);
    }
  };

  const handleQuickSearch = (kw: string) => {
    setKeyword(kw);
    handleSearch(kw);
  };

  const addSkillFilter = () => {
    if (!newSkill.trim()) return;
    if (filters.skills?.includes(newSkill.trim())) {
      setNewSkill('');
      return;
    }
    setFilters(prev => ({
      ...prev,
      skills: [...(prev.skills || []), newSkill.trim()]
    }));
    setNewSkill('');
  };

  const removeSkillFilter = (skill: string) => {
    setFilters(prev => ({
      ...prev,
      skills: prev.skills?.filter(s => s !== skill)
    }));
  };

  const clearAllFilters = () => {
    setFilters({
      skills: [],
      education: '',
      experienceMin: 0
    });
    setKeyword('');
    setNewSkill('');
    setResults([]);
    setTotal(0);
    setHighlights({});
    setSearchTriggered(false);
  };

  const renderHighlight = (text: string, resumeId: string) => {
    const hl = highlights[resumeId];
    if (!hl || hl.length === 0) {
      return text.length > 200 ? text.slice(0, 200) + '...' : text;
    }
    
    let result = text;
    hl.forEach(word => {
      const regex = new RegExp(`(${word})`, 'gi');
      result = result.replace(regex, '<mark class="bg-yellow-200 px-0.5 rounded">$1</mark>');
    });
    
    return <span dangerouslySetInnerHTML={{ __html: result.length > 300 ? result.slice(0, 300) + '...' : result }} />;
  };

  const hasActiveFilters = filters.skills?.length || filters.education || filters.experienceMin;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-800">全文检索</h1>
        <p className="text-gray-500 mt-1">快速搜索简历库中的人才信息，支持关键词高亮和多维度筛选</p>
      </div>

      <div className="bg-white rounded-xl border border-gray-100 p-6">
        <div className="flex gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              placeholder="搜索姓名、技能、公司、学校、关键词..."
              className="w-full pl-12 pr-4 py-3.5 border border-gray-200 rounded-xl text-lg focus:outline-none focus:ring-2 focus:ring-primary-900/20 focus:border-primary-900"
            />
          </div>
          <button
            onClick={() => handleSearch()}
            disabled={loading}
            className="btn-primary px-8 py-3.5 text-lg flex items-center gap-2"
          >
            {loading ? (
              <span className="animate-spin">⌛</span>
            ) : (
              <Search className="w-5 h-5" />
            )}
            搜索
          </button>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`btn-secondary px-5 py-3.5 flex items-center gap-2 ${
              showFilters || hasActiveFilters ? 'bg-primary-50 border-primary-200 text-primary-900' : ''
            }`}
          >
            <SlidersHorizontal className="w-5 h-5" />
            筛选
            {hasActiveFilters && (
              <span className="w-5 h-5 bg-primary-900 text-white rounded-full text-xs flex items-center justify-center">
                {(filters.skills?.length || 0) + (filters.education ? 1 : 0) + (filters.experienceMin ? 1 : 0)}
              </span>
            )}
          </button>
        </div>

        {showFilters && (
          <div className="mt-6 pt-6 border-t border-gray-100 space-y-6 animate-fade-in">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  技能筛选 (可多选)
                </label>
                <div className="flex flex-wrap gap-2 mb-3">
                  {filters.skills?.map((skill, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center gap-1 px-3 py-1.5 bg-primary-50 text-primary-900 rounded-full text-sm font-medium"
                    >
                      {skill}
                      <button
                        onClick={() => removeSkillFilter(skill)}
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
                    value={newSkill}
                    onChange={(e) => setNewSkill(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addSkillFilter())}
                    placeholder="输入技能名称，按回车添加"
                    className="flex-1 px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-900/20 focus:border-primary-900"
                  />
                  <button
                    onClick={addSkillFilter}
                    className="btn-secondary px-4 py-2"
                  >
                    添加
                  </button>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    最低学历
                  </label>
                  <select
                    value={filters.education || ''}
                    onChange={(e) => setFilters(prev => ({ ...prev, education: e.target.value }))}
                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-900/20 focus:border-primary-900 bg-white"
                  >
                    {educationOptions.map(edu => (
                      <option key={edu} value={edu}>
                        {edu || '不限'}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    最低工作经验: {filters.experienceMin || 0} 年以上
                  </label>
                  <div className="flex items-center gap-3">
                    <input
                      type="range"
                      min="0"
                      max="15"
                      value={filters.experienceMin || 0}
                      onChange={(e) => setFilters(prev => ({ ...prev, experienceMin: parseInt(e.target.value) }))}
                      className="flex-1"
                    />
                    <select
                      value={filters.experienceMin || 0}
                      onChange={(e) => setFilters(prev => ({ ...prev, experienceMin: parseInt(e.target.value) }))}
                      className="px-3 py-1.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-900/20 focus:border-primary-900 bg-white"
                    >
                      {experienceOptions.map(exp => (
                        <option key={exp} value={exp}>
                          {exp === 0 ? '不限' : exp + '年'}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3">
              <button
                onClick={clearAllFilters}
                className="btn-secondary px-5 py-2.5"
              >
                清空所有
              </button>
              <button
                onClick={() => handleSearch()}
                className="btn-primary px-5 py-2.5"
              >
                应用筛选
              </button>
            </div>
          </div>
        )}

        <div className="mt-6">
          <p className="text-sm text-gray-500 mb-3">热门搜索：</p>
          <div className="flex flex-wrap gap-2">
            {popularKeywords.map((kw, idx) => (
              <button
                key={idx}
                onClick={() => handleQuickSearch(kw)}
                className="px-3 py-1.5 bg-gray-100 hover:bg-primary-50 hover:text-primary-900 text-gray-600 rounded-full text-sm transition-colors"
              >
                {kw}
              </button>
            ))}
          </div>
        </div>
      </div>

      {searchTriggered && (
        <>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-gray-600">
              <Highlighter className="w-5 h-5" />
              <span>找到 <strong className="text-primary-900">{total}</strong> 条结果</span>
              {keyword && (
                <span>
                  关键词「<span className="text-primary-900 font-medium">{keyword}</span>」
                </span>
              )}
            </div>
          </div>

          <div className="bg-blue-50 border border-blue-100 rounded-lg p-3 text-sm text-blue-700 flex items-start gap-2">
            <span className="text-blue-500 mt-0.5">💡</span>
            <span>智能同义词搜索已启用：搜索时会自动匹配技能的不同表述形式（如 "K8s" ↔ "Kubernetes"、"ReactJS" ↔ "React"、"PS" ↔ "Photoshop"、"SpringBoot" ↔ "Spring Boot" 等）</span>
          </div>

          {loading ? (
            <Loading />
          ) : results.length === 0 ? (
            <div className="bg-white rounded-xl border border-gray-100 p-16 text-center">
              <FileText className="w-16 h-16 mx-auto mb-4 text-gray-300" />
              <h3 className="text-lg font-medium text-gray-800 mb-2">未找到匹配的简历</h3>
              <p className="text-gray-500 mb-4">尝试调整关键词或筛选条件</p>
              <button
                onClick={clearAllFilters}
                className="btn-secondary"
              >
                清空搜索条件
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {results.map((resume) => (
                <div
                  key={resume.id}
                  className="bg-white rounded-xl border border-gray-100 p-6 hover:shadow-md transition-shadow cursor-pointer"
                  onClick={() => navigate(`/talent/${resume.id}`)}
                >
                  <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                    <div className="flex items-start gap-4 flex-1">
                      <div className="w-14 h-14 bg-primary-100 rounded-full flex items-center justify-center flex-shrink-0">
                        <User className="w-7 h-7 text-primary-900" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-3 mb-2">
                          <h3 className="text-xl font-bold text-gray-800">
                            {resume.extractedData?.name || '待识别'}
                          </h3>
                          <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${getStatusColor(resume.status)}`}>
                            {getStatusText(resume.status)}
                          </span>
                          {resume.extractedData?.currentCity && (
                            <span className="text-sm text-gray-500 flex items-center gap-1">
                              🏠 {resume.extractedData.currentCity}
                            </span>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500 mb-3">
                          {resume.extractedData?.workExperience?.[0] && (
                            <span className="flex items-center gap-1">
                              <Briefcase className="w-4 h-4" />
                              {resume.extractedData.workExperience[0].position}
                              {' · '}
                              {resume.extractedData.workExperience[0].company}
                            </span>
                          )}
                          {resume.extractedData?.education?.[0] && (
                            <span className="flex items-center gap-1">
                              <GraduationCap className="w-4 h-4" />
                              {resume.extractedData.education[0].degree}
                              {' · '}
                              {resume.extractedData.education[0].school}
                            </span>
                          )}
                          <span className="flex items-center gap-1">
                            <Clock className="w-4 h-4" />
                            {formatDateShort(resume.createdAt)}
                          </span>
                        </div>

                        {highlights[resume.id] && highlights[resume.id].length > 0 && (
                          <div className="mb-3 p-3 bg-yellow-50 rounded-lg border border-yellow-100">
                            <p className="text-sm text-gray-700">
                              <Highlighter className="w-4 h-4 inline mr-2 text-yellow-600" />
                              匹配关键词: {highlights[resume.id].join(', ')}
                            </p>
                          </div>
                        )}

                        {resume.originalText && (
                          <p className="text-sm text-gray-600 leading-relaxed">
                            {renderHighlight(resume.originalText, resume.id)}
                          </p>
                        )}

                        {resume.extractedData?.skills && resume.extractedData.skills.length > 0 && (
                          <div className="flex flex-wrap gap-2 mt-4">
                            {resume.extractedData.skills.slice(0, 8).map((skill, idx) => (
                              <SkillTag key={idx} skill={skill} />
                            ))}
                            {resume.extractedData.skills.length > 8 && (
                              <span className="px-3 py-1 text-sm text-gray-400">
                                +{resume.extractedData.skills.length - 8}
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 flex-shrink-0">
                      <span className="text-primary-900 text-sm font-medium flex items-center gap-1">
                        查看详情
                        <ChevronRight className="w-4 h-4" />
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {!searchTriggered && (
        <div className="bg-white rounded-xl border border-gray-100 p-16 text-center">
          <Search className="w-20 h-20 mx-auto mb-6 text-gray-200" />
          <h3 className="text-xl font-medium text-gray-800 mb-3">智能简历搜索</h3>
          <p className="text-gray-500 mb-6 max-w-md mx-auto">
            支持姓名、技能、公司、学校、项目经验等多维度全文检索，精准定位优秀人才
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            {['React开发工程师', '5年以上Java', '名校硕士', '产品经理'].map((kw, idx) => (
              <button
                key={idx}
                onClick={() => handleQuickSearch(kw)}
                className="px-4 py-2 bg-gray-100 hover:bg-primary-50 hover:text-primary-900 text-gray-600 rounded-lg transition-colors"
              >
                {kw}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
