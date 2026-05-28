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
  Star,
  RefreshCw,
  Edit,
  Save,
  X,
  TrendingUp
} from 'lucide-react';
import { RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, ResponsiveContainer } from 'recharts';
import { resumesAPI, matchAPI, complianceAPI } from '../services/api';
import ComplianceChecker from '../components/ComplianceChecker';
import { useStore } from '../store/useStore';
import { formatDate, getStatusColor, getStatusText, calculateWorkYears, getScoreColor, getScoreBgColor } from '../utils/format';
import Loading from '../components/Loading';
import SkillTag from '../components/SkillTag';
import type { Resume, MatchResult } from '../../shared/types';

export default function ResumeDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [resume, setResume] = useState<Resume | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [editData, setEditData] = useState<any>({});
  const [matchResults, setMatchResults] = useState<MatchResult[]>([]);
  const { showNotification, setLoading: setGlobalLoading } = useStore();

  useEffect(() => {
    if (id) loadResume();
  }, [id]);

  const loadResume = async () => {
    setLoading(true);
    try {
      const data = await resumesAPI.getById(id!);
      setResume(data);
      if (data.extractedData) {
        setEditData({
          name: data.extractedData.name,
          phone: data.extractedData.phone,
          email: data.extractedData.email,
          expectedSalary: data.extractedData.expectedSalary || '',
          currentCity: data.extractedData.currentCity || '',
          summary: data.extractedData.summary || ''
        });
      }
      loadMatchResults();
    } catch (error) {
      showNotification('error', '加载简历详情失败');
    } finally {
      setLoading(false);
    }
  };

  const loadMatchResults = async () => {
    try {
      const allResults: MatchResult[] = [];
      const positions = ['position-1', 'position-2', 'position-3'];
      for (const posId of positions) {
        try {
          const result = await matchAPI.getResults(posId);
          const match = result.list.find(r => r.resumeId === id);
          if (match) allResults.push(match);
        } catch (e) {
          // ignore
        }
      }
      setMatchResults(allResults);
    } catch (error) {
      console.error('Load match results error:', error);
    }
  };

  const handleExtract = async () => {
    if (!resume) return;
    setGlobalLoading(true);
    try {
      await resumesAPI.extract(resume.id);
      showNotification('success', '信息抽取完成');
      loadResume();
    } catch (error) {
      showNotification('error', '信息抽取失败');
    } finally {
      setGlobalLoading(false);
    }
  };

  const handleSave = async () => {
    if (!resume || !resume.extractedData) return;
    setGlobalLoading(true);
    try {
      const updated = await resumesAPI.update(resume.id, {
        ...resume,
        extractedData: {
          ...resume.extractedData,
          ...editData
        }
      });
      setResume(updated);
      setEditing(false);
      showNotification('success', '保存成功');
    } catch (error) {
      showNotification('error', '保存失败');
    } finally {
      setGlobalLoading(false);
    }
  };

  if (loading) return <Loading text="加载中..." fullPage />;
  if (!resume) return <div className="text-center py-12 text-gray-500">简历不存在</div>;

  const extracted = resume.extractedData;

  const radarData = extracted ? [
    { subject: '学历', A: matchResults[0]?.dimensionScores.education || 75, fullMark: 100 },
    { subject: '经验', A: matchResults[0]?.dimensionScores.experience || 80, fullMark: 100 },
    { subject: '技能', A: matchResults[0]?.dimensionScores.skills || 85, fullMark: 100 },
    { subject: '专业', A: 70, fullMark: 100 },
    { subject: '稳定性', A: 75, fullMark: 100 },
  ] : [];

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <button
          onClick={() => navigate(-1)}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <ArrowLeft className="w-5 h-5 text-gray-600" />
        </button>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-gray-800">
              {extracted?.name || resume.fileName}
            </h1>
            <span className={`status-badge ${getStatusColor(resume.status)}`}>
              {getStatusText(resume.status)}
            </span>
          </div>
          <p className="text-gray-500 mt-1">
            上传于 {formatDate(resume.createdAt)}
          </p>
        </div>
        <div className="flex gap-2">
          {resume.status === 'uploaded' && (
            <button
              onClick={handleExtract}
              className="btn-accent flex items-center gap-2"
            >
              <RefreshCw className="w-4 h-4" />
              开始抽取
            </button>
          )}
          {extracted && (
            <>
              {editing ? (
                <>
                  <button onClick={handleSave} className="btn-primary flex items-center gap-2">
                    <Save className="w-4 h-4" />
                    保存
                  </button>
                  <button onClick={() => setEditing(false)} className="btn-secondary flex items-center gap-2">
                    <X className="w-4 h-4" />
                    取消
                  </button>
                </>
              ) : (
                <button onClick={() => setEditing(true)} className="btn-secondary flex items-center gap-2">
                  <Edit className="w-4 h-4" />
                  编辑
                </button>
              )}
            </>
          )}
          <button
            onClick={() => navigate(`/talents/${resume.id}`)}
            className="btn-primary flex items-center gap-2"
          >
            <User className="w-4 h-4" />
            人才档案
          </button>
        </div>
      </div>

      {extracted && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="card">
              <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <User className="w-5 h-5 text-primary-600" />
                基本信息
              </h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">姓名</label>
                  {editing ? (
                    <input
                      value={editData.name}
                      onChange={(e) => setEditData({ ...editData, name: e.target.value })}
                      className="input-field"
                    />
                  ) : (
                    <p className="text-gray-800">{extracted.name}</p>
                  )}
                </div>
                <div>
                  <label className="label">联系电话</label>
                  {editing ? (
                    <input
                      value={editData.phone}
                      onChange={(e) => setEditData({ ...editData, phone: e.target.value })}
                      className="input-field"
                    />
                  ) : (
                    <p className="text-gray-800 flex items-center gap-1">
                      <Phone className="w-4 h-4 text-gray-400" />
                      {extracted.phone}
                    </p>
                  )}
                </div>
                <div>
                  <label className="label">电子邮箱</label>
                  {editing ? (
                    <input
                      value={editData.email}
                      onChange={(e) => setEditData({ ...editData, email: e.target.value })}
                      className="input-field"
                    />
                  ) : (
                    <p className="text-gray-800 flex items-center gap-1">
                      <Mail className="w-4 h-4 text-gray-400" />
                      {extracted.email}
                    </p>
                  )}
                </div>
                <div>
                  <label className="label">期望薪资</label>
                  {editing ? (
                    <input
                      value={editData.expectedSalary}
                      onChange={(e) => setEditData({ ...editData, expectedSalary: e.target.value })}
                      className="input-field"
                    />
                  ) : (
                    <p className="text-gray-800">{extracted.expectedSalary || '-'}</p>
                  )}
                </div>
                <div>
                  <label className="label">所在城市</label>
                  {editing ? (
                    <input
                      value={editData.currentCity}
                      onChange={(e) => setEditData({ ...editData, currentCity: e.target.value })}
                      className="input-field"
                    />
                  ) : (
                    <p className="text-gray-800 flex items-center gap-1">
                      <MapPin className="w-4 h-4 text-gray-400" />
                      {extracted.currentCity || '-'}
                    </p>
                  )}
                </div>
                <div>
                  <label className="label">年龄/性别</label>
                  <p className="text-gray-800">
                    {extracted.age || '-'} 岁 / {extracted.gender || '-'}
                  </p>
                </div>
              </div>
              {!editing && extracted.summary && (
                <div className="mt-4 pt-4 border-t border-gray-100">
                  <label className="label">个人简介</label>
                  <p className="text-gray-600">{extracted.summary}</p>
                </div>
              )}
              {editing && (
                <div className="mt-4">
                  <label className="label">个人简介</label>
                  <textarea
                    value={editData.summary}
                    onChange={(e) => setEditData({ ...editData, summary: e.target.value })}
                    className="input-field h-24 resize-none"
                  />
                </div>
              )}
            </div>

            <div className="card">
              <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <Briefcase className="w-5 h-5 text-accent-600" />
                工作经历
              </h3>
              <div className="space-y-6">
                {extracted.workExperience.map((exp, index) => (
                  <div key={index} className="relative pl-8 border-l-2 border-primary-100 pb-6 last:pb-0">
                    <div className="absolute left-0 top-0 w-4 h-4 -translate-x-1/2 rounded-full bg-primary-500" />
                    <div className="flex items-start justify-between">
                      <div>
                        <h4 className="font-medium text-gray-800">{exp.position}</h4>
                        <p className="text-primary-600 font-medium">{exp.company}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-gray-500 flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {exp.startDate} - {exp.endDate}
                        </p>
                        <p className="text-xs text-gray-400 mt-1">
                          {calculateWorkYears(exp.startDate, exp.endDate)}
                        </p>
                      </div>
                    </div>
                    <p className="text-gray-600 mt-2 text-sm">{exp.description}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="card">
              <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <GraduationCap className="w-5 h-5 text-success-600" />
                教育背景
              </h3>
              <div className="space-y-4">
                {extracted.education.map((edu, index) => (
                  <div key={index} className="flex items-start justify-between p-4 bg-gray-50 rounded-lg">
                    <div>
                      <h4 className="font-medium text-gray-800">{edu.school}</h4>
                      <p className="text-gray-600">{edu.major} · {edu.degree}</p>
                    </div>
                    <p className="text-sm text-gray-500">
                      {edu.startDate} - {edu.endDate}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="card">
              <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <Star className="w-5 h-5 text-accent-500" />
                技能标签
              </h3>
              <div className="flex flex-wrap gap-2">
                {extracted.skills.map((skill, index) => (
                  <SkillTag key={index} skill={skill} />
                ))}
              </div>
            </div>

            <div className="card">
              <h3 className="font-semibold text-gray-800 mb-4">简历原文</h3>
              <div className="bg-gray-50 p-4 rounded-lg max-h-96 overflow-y-auto">
                <pre className="whitespace-pre-wrap text-sm text-gray-600 font-sans">
                  {resume.originalText || '暂无原文内容'}
                </pre>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            {matchResults.length > 0 && (
              <div className="card">
                <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-success-600" />
                  匹配记录
                </h3>
                <div className="space-y-4">
                  {matchResults.slice(0, 3).map((match, index) => (
                    <div key={index} className="p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium text-gray-700">
                          岗位 {index + 1}
                        </span>
                        <span className={`font-bold ${getScoreColor(match.totalScore)}`}>
                          {match.totalScore} 分
                        </span>
                      </div>
                      <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div
                          className={`h-full ${getScoreBgColor(match.totalScore)} rounded-full transition-all duration-500`}
                          style={{ width: `${match.totalScore}%` }}
                        />
                      </div>
                      <div className="flex gap-2 mt-2 flex-wrap">
                        {match.dimensionScores.skillsMatch.slice(0, 3).map((skill, i) => (
                          <span key={i} className="text-xs px-2 py-0.5 bg-success-50 text-success-700 rounded">
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {radarData.length > 0 && (
              <div className="card">
                <h3 className="font-semibold text-gray-800 mb-4">能力雷达图</h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart data={radarData}>
                      <PolarGrid stroke="#e5e7eb" />
                      <PolarAngleAxis dataKey="subject" tick={{ fontSize: 12 }} />
                      <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fontSize: 10 }} />
                      <Radar
                        name="得分"
                        dataKey="A"
                        stroke="#0F3460"
                        fill="#0F3460"
                        fillOpacity={0.3}
                      />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}

            <ComplianceChecker resumeId={resumeId} />

            <div className="card bg-gradient-to-br from-primary-50 to-primary-100">
              <h3 className="font-semibold text-primary-900 mb-3">文件信息</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-primary-700">文件名</span>
                  <span className="text-primary-900 font-medium">{resume.fileName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-primary-700">文件类型</span>
                  <span className="text-primary-900 font-medium uppercase">{resume.fileType}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-primary-700">文件大小</span>
                  <span className="text-primary-900 font-medium">
                    {(resume.fileSize / 1024 / 1024).toFixed(2)} MB
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {!extracted && (
        <div className="card text-center py-12">
          <div className="text-6xl mb-4">📄</div>
          <h3 className="text-xl font-semibold text-gray-800 mb-2">简历信息尚未抽取</h3>
          <p className="text-gray-500 mb-6">点击下方按钮，使用AI技术自动抽取简历核心信息</p>
          <button
            onClick={handleExtract}
            className="btn-accent flex items-center gap-2 mx-auto"
          >
            <RefreshCw className="w-4 h-4" />
            开始AI抽取
          </button>
        </div>
      )}
    </div>
  );
}
