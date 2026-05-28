import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  User,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Briefcase,
  GraduationCap,
  Award,
  Star,
  Edit,
  Trash2,
  RefreshCw,
  FileText,
  Clock,
  DollarSign
} from 'lucide-react';
import { RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, ResponsiveContainer } from 'recharts';
import { resumesAPI, matchAPI } from '../services/api';
import { useStore } from '../store/useStore';
import { formatDateShort, calculateWorkYears, getScoreColor, getScoreBgColor } from '../utils/format';
import SkillTag from '../components/SkillTag';
import Loading from '../components/Loading';
import type { Resume, MatchResult } from '../../shared/types';

export default function TalentProfile() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { showNotification, setLoading } = useStore();
  const [resume, setResume] = useState<Resume | null>(null);
  const [matchResults, setMatchResults] = useState<MatchResult[]>([]);
  const [loading, setLocalLoading] = useState(true);
  const [extracting, setExtracting] = useState(false);

  useEffect(() => {
    if (id) {
      loadData();
    }
  }, [id]);

  const loadData = async () => {
    if (!id) return;
    setLocalLoading(true);
    try {
      const [resumeData, results] = await Promise.all([
        resumesAPI.getById(id),
        matchAPI.getResults(id).catch(() => ({ list: [], total: 0 }))
      ]);
      setResume(resumeData);
      setMatchResults(results.list.slice(0, 5));
    } catch (error) {
      showNotification('error', '加载人才档案失败');
    } finally {
      setLocalLoading(false);
    }
  };

  const handleExtract = async () => {
    if (!id) return;
    setExtracting(true);
    try {
      const updated = await resumesAPI.extract(id);
      setResume(updated);
      showNotification('success', '信息抽取完成');
    } catch (error) {
      showNotification('error', '信息抽取失败');
    } finally {
      setExtracting(false);
    }
  };

  const handleDelete = async () => {
    if (!id || !confirm('确定要删除该人才档案吗？')) return;
    setLoading(true);
    try {
      await resumesAPI.delete(id);
      showNotification('success', '删除成功');
      navigate('/resumes');
    } catch (error) {
      showNotification('error', '删除失败');
    } finally {
      setLoading(false);
    }
  };

  const getTotalWorkYears = () => {
    if (!resume?.extractedData?.workExperience) return '0 年';
    const totalMonths = resume.extractedData.workExperience.reduce((acc, exp) => {
      const start = new Date(exp.startDate);
      const end = exp.endDate === '至今' ? new Date() : new Date(exp.endDate);
      return acc + (end.getFullYear() - start.getFullYear()) * 12 + (end.getMonth() - start.getMonth());
    }, 0);
    return (totalMonths / 12).toFixed(1) + ' 年';
  };

  const getHighestEducation = () => {
    if (!resume?.extractedData?.education?.length) return '-';
    const degrees = ['博士', '硕士', '本科', '大专', '高中'];
    for (const deg of degrees) {
      if (resume.extractedData.education.some(e => e.degree.includes(deg))) {
        return deg;
      }
    }
    return resume.extractedData.education[0].degree;
  };

  const getLatestCompany = () => {
    if (!resume?.extractedData?.workExperience?.length) return '-';
    return resume.extractedData.workExperience[0].company;
  };

  const getLatestPosition = () => {
    if (!resume?.extractedData?.workExperience?.length) return '-';
    return resume.extractedData.workExperience[0].position;
  };

  const radarData = resume?.extractedData && matchResults.length > 0 ? [
    { subject: '学历匹配', A: matchResults[0]?.dimensionScores.education || 70 },
    { subject: '经验匹配', A: matchResults[0]?.dimensionScores.experience || 75 },
    { subject: '技能匹配', A: matchResults[0]?.dimensionScores.skills || 80 },
    { subject: '综合能力', A: Math.round((matchResults[0]?.totalScore || 75) * 0.9) },
    { subject: '发展潜力', A: Math.round((matchResults[0]?.totalScore || 75) * 0.85) },
  ] : [];

  if (loading) return <Loading fullPage />;
  if (!resume) return <div className="text-center py-12">未找到人才档案</div>;

  const extracted = resume.extractedData;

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
        <div className="flex items-center gap-2">
          {resume.status === 'uploaded' && (
            <button
              onClick={handleExtract}
              disabled={extracting}
              className="btn-primary flex items-center gap-2"
            >
              <RefreshCw className={`w-4 h-4 ${extracting ? 'animate-spin' : ''}`} />
              {extracting ? '抽取中...' : 'AI信息抽取'}
            </button>
          )}
          <button
            onClick={() => navigate(`/resumes/${id}`)}
            className="btn-secondary flex items-center gap-2"
          >
            <Edit className="w-4 h-4" />
            编辑简历
          </button>
          <button
            onClick={handleDelete}
            className="btn-danger flex items-center gap-2"
          >
            <Trash2 className="w-4 h-4" />
            删除
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="bg-gradient-to-r from-primary-900 to-primary-800 px-8 py-12">
          <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
            <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center shadow-lg">
              <User className="w-12 h-12 text-primary-900" />
            </div>
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-white mb-2">
                {extracted?.name || '待识别'}
              </h1>
              <div className="flex flex-wrap items-center gap-4 text-white/80">
                <span className="flex items-center gap-1">
                  <Briefcase className="w-4 h-4" />
                  {getLatestPosition()}
                </span>
                <span className="flex items-center gap-1">
                  <FileText className="w-4 h-4" />
                  {getLatestCompany()}
                </span>
                <span className="flex items-center gap-1">
                  <GraduationCap className="w-4 h-4" />
                  {getHighestEducation()}
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="w-4 h-4" />
                  工作 {getTotalWorkYears()}
                </span>
              </div>
            </div>
            {matchResults.length > 0 && (
              <div className="text-center bg-white/10 backdrop-blur rounded-xl px-8 py-4">
                <div className={`text-4xl font-bold ${getScoreColor(matchResults[0].totalScore)}`}>
                  {matchResults[0].totalScore}
                </div>
                <div className="text-white/70 text-sm">匹配度评分</div>
              </div>
            )}
          </div>
        </div>

        <div className="p-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <div className="bg-gray-50 rounded-xl p-5">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                  <Phone className="w-5 h-5 text-blue-600" />
                </div>
                <span className="text-gray-500 text-sm">联系电话</span>
              </div>
              <p className="text-lg font-semibold text-gray-800">{extracted?.phone || '-'}</p>
            </div>
            <div className="bg-gray-50 rounded-xl p-5">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                  <Mail className="w-5 h-5 text-green-600" />
                </div>
                <span className="text-gray-500 text-sm">电子邮箱</span>
              </div>
              <p className="text-lg font-semibold text-gray-800 truncate">{extracted?.email || '-'}</p>
            </div>
            <div className="bg-gray-50 rounded-xl p-5">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                  <MapPin className="w-5 h-5 text-purple-600" />
                </div>
                <span className="text-gray-500 text-sm">所在城市</span>
              </div>
              <p className="text-lg font-semibold text-gray-800">{extracted?.currentCity || '-'}</p>
            </div>
            <div className="bg-gray-50 rounded-xl p-5">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                  <DollarSign className="w-5 h-5 text-orange-600" />
                </div>
                <span className="text-gray-500 text-sm">期望薪资</span>
              </div>
              <p className="text-lg font-semibold text-gray-800">{extracted?.expectedSalary || '-'}</p>
            </div>
          </div>

          {extracted?.summary && (
            <div className="mb-8">
              <h3 className="text-lg font-semibold text-gray-800 mb-3 flex items-center gap-2">
                <Star className="w-5 h-5 text-accent-500" />
                个人简介
              </h3>
              <div className="bg-gray-50 rounded-xl p-5 text-gray-700 leading-relaxed">
                {extracted.summary}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              {extracted?.workExperience && extracted.workExperience.length > 0 && (
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                    <Briefcase className="w-5 h-5 text-primary-900" />
                    工作经历
                  </h3>
                  <div className="space-y-4">
                    {extracted.workExperience.map((exp, index) => (
                      <div key={exp.id} className="relative pl-8 pb-6 border-l-2 border-primary-100 last:border-l-0 last:pb-0">
                        <div className="absolute left-[-9px] top-0 w-4 h-4 bg-primary-900 rounded-full border-4 border-white"></div>
                        <div className="bg-white border border-gray-100 rounded-xl p-5 hover:shadow-md transition-shadow">
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-2">
                            <h4 className="text-lg font-semibold text-gray-800">{exp.position}</h4>
                            <span className="text-sm text-gray-500 flex items-center gap-1">
                              <Calendar className="w-4 h-4" />
                              {formatDateShort(exp.startDate)} - {exp.endDate === '至今' ? '至今' : formatDateShort(exp.endDate)}
                            </span>
                          </div>
                          <p className="text-primary-900 font-medium mb-2">{exp.company}</p>
                          <p className="text-gray-600 text-sm leading-relaxed">{exp.description}</p>
                          <div className="mt-2 text-sm text-gray-500">
                            工作时长: {calculateWorkYears(exp.startDate, exp.endDate)}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {extracted?.education && extracted.education.length > 0 && (
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                    <GraduationCap className="w-5 h-5 text-primary-900" />
                    教育背景
                  </h3>
                  <div className="grid gap-4">
                    {extracted.education.map((edu) => (
                      <div key={edu.id} className="bg-white border border-gray-100 rounded-xl p-5 hover:shadow-md transition-shadow">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-2">
                          <h4 className="text-lg font-semibold text-gray-800">{edu.school}</h4>
                          <span className="text-sm text-gray-500">
                            {formatDateShort(edu.startDate)} - {formatDateShort(edu.endDate)}
                          </span>
                        </div>
                        <div className="flex items-center gap-3 text-gray-600">
                          <span className="bg-primary-50 text-primary-900 px-3 py-1 rounded-full text-sm font-medium">
                            {edu.degree}
                          </span>
                          <span>{edu.major}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-6">
              {extracted?.skills && extracted.skills.length > 0 && (
                <div className="bg-white border border-gray-100 rounded-xl p-5">
                  <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                    <Award className="w-5 h-5 text-accent-500" />
                    技能标签
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {extracted.skills.map((skill, index) => (
                      <SkillTag key={index} skill={skill} />
                    ))}
                  </div>
                </div>
              )}

              {radarData.length > 0 && (
                <div className="bg-white border border-gray-100 rounded-xl p-5">
                  <h3 className="text-lg font-semibold text-gray-800 mb-4">能力雷达图</h3>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <RadarChart data={radarData}>
                        <PolarGrid stroke="#e5e7eb" />
                        <PolarAngleAxis dataKey="subject" tick={{ fill: '#6b7280', fontSize: 12 }} />
                        <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fill: '#9ca3af', fontSize: 10 }} />
                        <Radar
                          name="得分"
                          dataKey="A"
                          stroke="#0F3460"
                          fill="#0F3460"
                          fillOpacity={0.3}
                          strokeWidth={2}
                        />
                      </RadarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              )}

              {matchResults.length > 0 && (
                <div className="bg-white border border-gray-100 rounded-xl p-5">
                  <h3 className="text-lg font-semibold text-gray-800 mb-4">匹配记录</h3>
                  <div className="space-y-3">
                    {matchResults.map((result) => (
                      <div key={result.id} className="border border-gray-100 rounded-lg p-3 hover:bg-gray-50 transition-colors cursor-pointer">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-medium text-gray-800">岗位匹配 #{result.rank}</span>
                          <span className={`text-lg font-bold ${getScoreColor(result.totalScore)}`}>
                            {result.totalScore}分
                          </span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2 mb-2">
                          <div
                            className={`h-2 rounded-full ${getScoreBgColor(result.totalScore)}`}
                            style={{ width: `${result.totalScore}%` }}
                          ></div>
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {result.dimensionScores.skillsMatch.slice(0, 3).map((skill, idx) => (
                            <span key={idx} className="text-xs bg-green-50 text-green-700 px-2 py-0.5 rounded">
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
