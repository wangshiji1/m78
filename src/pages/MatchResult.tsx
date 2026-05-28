import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Play,
  RefreshCw,
  Download,
  User,
  Briefcase,
  GraduationCap,
  Clock,
  Award,
  ChevronRight,
  Filter,
  Search,
  BarChart3
} from 'lucide-react';
import { RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Cell } from 'recharts';
import { matchAPI, positionsAPI } from '../services/api';
import { useStore } from '../store/useStore';
import { formatDateShort, getScoreColor, getScoreBgColor } from '../utils/format';
import SkillTag from '../components/SkillTag';
import Loading from '../components/Loading';
import type { MatchResult, Position } from '../../shared/types';

export default function MatchResultPage() {
  const { positionId } = useParams<{ positionId: string }>();
  const navigate = useNavigate();
  const { showNotification, setLoading } = useStore();
  const [loading, setLocalLoading] = useState(true);
  const [matching, setMatching] = useState(false);
  const [position, setPosition] = useState<Position | null>(null);
  const [matchResults, setMatchResults] = useState<MatchResult[]>([]);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [scoreFilter, setScoreFilter] = useState<string>('all');
  const [selectedResult, setSelectedResult] = useState<MatchResult | null>(null);

  useEffect(() => {
    if (positionId) {
      loadData();
    }
  }, [positionId]);

  const loadData = async () => {
    if (!positionId) return;
    setLocalLoading(true);
    try {
      const [posData, results] = await Promise.all([
        positionsAPI.getById(positionId),
        matchAPI.getResults(positionId).catch(() => ({ list: [], total: 0 }))
      ]);
      setPosition(posData);
      setMatchResults(results.list);
      if (results.list.length > 0) {
        setSelectedResult(results.list[0]);
      }
    } catch (error) {
      showNotification('error', '加载匹配结果失败');
    } finally {
      setLocalLoading(false);
    }
  };

  const handleRunMatch = async () => {
    if (!positionId) return;
    setMatching(true);
    try {
      const results = await matchAPI.runMatch(positionId);
      setMatchResults(results);
      if (results.length > 0) {
        setSelectedResult(results[0]);
      }
      showNotification('success', `匹配完成，共找到 ${results.length} 位候选人`);
    } catch (error) {
      showNotification('error', '匹配失败');
    } finally {
      setMatching(false);
    }
  };

  const filteredResults = matchResults.filter(result => {
    const name = result.resume?.extractedData?.name || '';
    const matchesKeyword = name.toLowerCase().includes(searchKeyword.toLowerCase());
    
    let matchesScore = true;
    if (scoreFilter === '90+') matchesScore = result.totalScore >= 90;
    else if (scoreFilter === '75-89') matchesScore = result.totalScore >= 75 && result.totalScore < 90;
    else if (scoreFilter === '60-74') matchesScore = result.totalScore >= 60 && result.totalScore < 75;
    else if (scoreFilter === '<60') matchesScore = result.totalScore < 60;
    
    return matchesKeyword && matchesScore;
  });

  const radarData = selectedResult ? [
    { subject: '学历', A: selectedResult.dimensionScores.education, fullMark: 100 },
    { subject: '经验', A: selectedResult.dimensionScores.experience, fullMark: 100 },
    { subject: '技能', A: selectedResult.dimensionScores.skills, fullMark: 100 },
  ] : [];

  const distributionData = [
    { range: '90分以上', count: matchResults.filter(r => r.totalScore >= 90).length, color: '#10B981' },
    { range: '75-89分', count: matchResults.filter(r => r.totalScore >= 75 && r.totalScore < 90).length, color: '#3B82F6' },
    { range: '60-74分', count: matchResults.filter(r => r.totalScore >= 60 && r.totalScore < 75).length, color: '#F59E0B' },
    { range: '60分以下', count: matchResults.filter(r => r.totalScore < 60).length, color: '#EF4444' },
  ];

  if (loading) return <Loading fullPage />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate(-1)}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-gray-600" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-800">人岗匹配结果</h1>
            {position && (
              <p className="text-gray-500 mt-1">
                岗位：{position.title} · {position.department}
              </p>
            )}
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={handleRunMatch}
            disabled={matching}
            className="btn-primary flex items-center gap-2"
          >
            {matching ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              <Play className="w-4 h-4" />
            )}
            {matching ? '匹配中...' : '重新匹配'}
          </button>
          <button
            onClick={() => showNotification('info', '导出功能开发中')}
            className="btn-secondary flex items-center gap-2"
          >
            <Download className="w-4 h-4" />
            导出报告
          </button>
        </div>
      </div>

      {position && (
        <div className="bg-gradient-to-r from-primary-900 to-primary-800 rounded-xl p-6 text-white">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold mb-2">{position.title}</h2>
              <p className="text-white/80 mb-3">{position.jobDescription.slice(0, 100)}...</p>
              <div className="flex flex-wrap items-center gap-4 text-sm text-white/70">
                <span className="flex items-center gap-1">
                  <GraduationCap className="w-4 h-4" />
                  学历要求：{position.requirements.minEducation}
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="w-4 h-4" />
                  经验要求：{position.requirements.minExperience}年以上
                </span>
                <span className="flex items-center gap-1">
                  <Award className="w-4 h-4" />
                  必备技能：{position.requirements.requiredSkills.length}项
                </span>
              </div>
            </div>
            <div className="flex gap-6">
              <div className="text-center">
                <div className="text-3xl font-bold">{matchResults.length}</div>
                <div className="text-white/70 text-sm">匹配人数</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold">
                  {matchResults.filter(r => r.totalScore >= 75).length}
                </div>
                <div className="text-white/70 text-sm">优秀候选人</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold">
                  {matchResults.length > 0 ? Math.round(matchResults.reduce((acc, r) => acc + r.totalScore, 0) / matchResults.length) : 0}
                </div>
                <div className="text-white/70 text-sm">平均得分</div>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-white rounded-xl border border-gray-100 p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-gray-800">候选人列表</h3>
              <span className="text-sm text-gray-500">共 {filteredResults.length} 人</span>
            </div>
            
            <div className="space-y-3 mb-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="搜索候选人姓名..."
                  value={searchKeyword}
                  onChange={(e) => setSearchKeyword(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-900/20 focus:border-primary-900"
                />
              </div>
              <div className="flex items-center gap-2">
                <Filter className="w-4 h-4 text-gray-400" />
                <select
                  value={scoreFilter}
                  onChange={(e) => setScoreFilter(e.target.value)}
                  className="flex-1 px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-900/20 focus:border-primary-900 bg-white"
                >
                  <option value="all">全部分数段</option>
                  <option value="90+">90分以上</option>
                  <option value="75-89">75-89分</option>
                  <option value="60-74">60-74分</option>
                  <option value="<60">60分以下</option>
                </select>
              </div>
            </div>

            <div className="space-y-2 max-h-[500px] overflow-y-auto">
              {filteredResults.length === 0 ? (
                <div className="py-8 text-center text-gray-500">
                  <User className="w-10 h-10 mx-auto mb-2 text-gray-300" />
                  <p className="text-sm">没有匹配的候选人</p>
                </div>
              ) : (
                filteredResults.map((result) => (
                  <div
                    key={result.id}
                    onClick={() => setSelectedResult(result)}
                    className={`p-3 rounded-lg border cursor-pointer transition-all ${
                      selectedResult?.id === result.id
                        ? 'border-primary-900 bg-primary-50'
                        : 'border-gray-100 hover:border-primary-200 hover:bg-gray-50'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
                          <span className="text-sm font-semibold text-primary-900">
                            {result.rank}
                          </span>
                        </div>
                        <div>
                          <p className="font-medium text-gray-800 text-sm">
                            {result.resume?.extractedData?.name || '待识别'}
                          </p>
                          <p className="text-xs text-gray-500">
                            {result.resume?.extractedData?.workExperience?.[0]?.position || '-'}
                          </p>
                        </div>
                      </div>
                      <span className={`text-lg font-bold ${getScoreColor(result.totalScore)}`}>
                        {result.totalScore}
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-1.5">
                      <div
                        className={`h-1.5 rounded-full ${getScoreBgColor(result.totalScore)}`}
                        style={{ width: `${result.totalScore}%` }}
                      ></div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="bg-white rounded-xl border border-gray-100 p-5">
            <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-primary-900" />
              分数分布
            </h3>
            <div className="h-48">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={distributionData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} />
                  <XAxis type="number" />
                  <YAxis type="category" dataKey="range" width={70} tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="count" radius={[0, 4, 4, 0]}>
                    {distributionData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        <div className="lg:col-span-2 space-y-6">
          {selectedResult && selectedResult.resume ? (
            <>
              <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
                <div className="p-6 border-b border-gray-100">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                    <div className="flex items-start gap-4">
                      <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center">
                        <User className="w-8 h-8 text-primary-900" />
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-gray-800">
                          {selectedResult.resume.extractedData?.name || '待识别'}
                        </h3>
                        <p className="text-gray-500 mt-1">
                          {selectedResult.resume.extractedData?.workExperience?.[0]?.position || '-'} 
                          {' · '}
                          {selectedResult.resume.extractedData?.workExperience?.[0]?.company || '-'}
                        </p>
                        <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
                          <span className="flex items-center gap-1">
                            <GraduationCap className="w-4 h-4" />
                            {selectedResult.resume.extractedData?.education?.[0]?.degree || '-'}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="w-4 h-4" />
                            {selectedResult.resume.extractedData?.workExperience?.length || 0}段工作经历
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="text-center">
                      <div className={`text-5xl font-bold ${getScoreColor(selectedResult.totalScore)}`}>
                        {selectedResult.totalScore}
                      </div>
                      <div className="text-gray-500 text-sm mt-1">综合匹配度</div>
                      <button
                        onClick={() => navigate(`/talent/${selectedResult.resumeId}`)}
                        className="mt-3 text-primary-900 text-sm font-medium flex items-center gap-1 hover:underline"
                      >
                        查看完整档案 <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>

                <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="md:col-span-1">
                    <h4 className="font-semibold text-gray-800 mb-4">能力雷达图</h4>
                    <div className="h-56">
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

                  <div className="md:col-span-2 space-y-4">
                    <div>
                      <h4 className="font-semibold text-gray-800 mb-3">维度得分</h4>
                      <div className="space-y-3">
                        <div>
                          <div className="flex justify-between mb-1">
                            <span className="text-sm text-gray-600">教育背景</span>
                            <span className={`text-sm font-semibold ${getScoreColor(selectedResult.dimensionScores.education)}`}>
                              {selectedResult.dimensionScores.education}分
                            </span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div
                              className={`h-2 rounded-full ${getScoreBgColor(selectedResult.dimensionScores.education)}`}
                              style={{ width: `${selectedResult.dimensionScores.education}%` }}
                            ></div>
                          </div>
                        </div>
                        <div>
                          <div className="flex justify-between mb-1">
                            <span className="text-sm text-gray-600">工作经验</span>
                            <span className={`text-sm font-semibold ${getScoreColor(selectedResult.dimensionScores.experience)}`}>
                              {selectedResult.dimensionScores.experience}分
                            </span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div
                              className={`h-2 rounded-full ${getScoreBgColor(selectedResult.dimensionScores.experience)}`}
                              style={{ width: `${selectedResult.dimensionScores.experience}%` }}
                            ></div>
                          </div>
                        </div>
                        <div>
                          <div className="flex justify-between mb-1">
                            <span className="text-sm text-gray-600">技能匹配</span>
                            <span className={`text-sm font-semibold ${getScoreColor(selectedResult.dimensionScores.skills)}`}>
                              {selectedResult.dimensionScores.skills}分
                            </span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div
                              className={`h-2 rounded-full ${getScoreBgColor(selectedResult.dimensionScores.skills)}`}
                              style={{ width: `${selectedResult.dimensionScores.skills}%` }}
                            ></div>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div>
                      <h4 className="font-semibold text-gray-800 mb-3">匹配技能</h4>
                      <div className="flex flex-wrap gap-2">
                        {selectedResult.dimensionScores.skillsMatch.length > 0 ? (
                          selectedResult.dimensionScores.skillsMatch.map((skill, idx) => (
                            <SkillTag key={idx} skill={skill} matched />
                          ))
                        ) : (
                          <span className="text-gray-400 text-sm">暂无匹配技能</span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {selectedResult.resume.extractedData?.education && selectedResult.resume.extractedData.education.length > 0 && (
                <div className="bg-white rounded-xl border border-gray-100 p-6">
                  <h4 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                    <GraduationCap className="w-5 h-5 text-primary-900" />
                    教育背景
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {selectedResult.resume.extractedData.education.map((edu) => (
                      <div key={edu.id} className="bg-gray-50 rounded-lg p-4">
                        <div className="flex justify-between items-start mb-2">
                          <h5 className="font-medium text-gray-800">{edu.school}</h5>
                          <span className="text-xs text-gray-500">
                            {formatDateShort(edu.startDate)} - {formatDateShort(edu.endDate)}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <span className="bg-primary-100 text-primary-900 px-2 py-0.5 rounded text-xs font-medium">
                            {edu.degree}
                          </span>
                          <span>{edu.major}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {selectedResult.resume.extractedData?.workExperience && selectedResult.resume.extractedData.workExperience.length > 0 && (
                <div className="bg-white rounded-xl border border-gray-100 p-6">
                  <h4 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                    <Briefcase className="w-5 h-5 text-primary-900" />
                    工作经历
                  </h4>
                  <div className="space-y-4">
                    {selectedResult.resume.extractedData.workExperience.slice(0, 3).map((exp) => (
                      <div key={exp.id} className="border-l-2 border-primary-100 pl-4 pb-4 last:pb-0">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-1">
                          <h5 className="font-medium text-gray-800">{exp.position}</h5>
                          <span className="text-xs text-gray-500">
                            {formatDateShort(exp.startDate)} - {exp.endDate === '至今' ? '至今' : formatDateShort(exp.endDate)}
                          </span>
                        </div>
                        <p className="text-primary-900 text-sm font-medium mb-1">{exp.company}</p>
                        <p className="text-gray-600 text-sm line-clamp-2">{exp.description}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="bg-white rounded-xl border border-gray-100 p-12 text-center">
              <User className="w-16 h-16 mx-auto mb-4 text-gray-300" />
              <h3 className="text-lg font-medium text-gray-800 mb-2">选择候选人查看详情</h3>
              <p className="text-gray-500">点击左侧列表中的候选人，查看详细匹配分析</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
