import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FileText,
  Users,
  TrendingUp,
  Clock,
  ChevronRight,
  Eye,
  Sparkles
} from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { dashboardAPI } from '../services/api';
import { useStore } from '../store/useStore';
import { formatDateShort, getStatusColor, getStatusText } from '../utils/format';
import Loading from '../components/Loading';
import type { DashboardStats } from '../../shared/types';

export default function Dashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { showNotification } = useStore();

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const data = await dashboardAPI.getStats();
      setStats(data);
    } catch (error) {
      showNotification('error', '加载统计数据失败');
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <Loading text="加载中..." fullPage />;
  if (!stats) return null;

  const statCards = [
    {
      title: '简历总数',
      value: stats.totalResumes,
      icon: <FileText className="w-6 h-6" />,
      color: 'bg-primary-500',
      trend: '+12%',
      trendUp: true
    },
    {
      title: '今日新增',
      value: stats.todayNew,
      icon: <Users className="w-6 h-6" />,
      color: 'bg-success-500',
      trend: '+8%',
      trendUp: true
    },
    {
      title: '匹配成功率',
      value: stats.matchingRate + '%',
      icon: <TrendingUp className="w-6 h-6" />,
      color: 'bg-accent-500',
      trend: '+5%',
      trendUp: true
    },
    {
      title: '处理中',
      value: stats.processing,
      icon: <Clock className="w-6 h-6" />,
      color: 'bg-blue-500',
      trend: '-2%',
      trendUp: false
    }
  ];

  const COLORS = ['#0F3460', '#FF8C00', '#10B981', '#6366F1', '#EC4899'];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">数据概览</h1>
          <p className="text-gray-500 mt-1">欢迎回来，这是您的招聘数据看板</p>
        </div>
        <button
          onClick={() => navigate('/resumes/upload')}
          className="btn-accent flex items-center gap-2"
        >
          <Sparkles className="w-4 h-4" />
          上传简历
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card, index) => (
          <div key={index} className="card animate-slide-up" style={{ animationDelay: `${index * 0.1}s` }}>
            <div className="flex items-start justify-between">
              <div>
                <p className="text-gray-500 text-sm">{card.title}</p>
                <p className="text-3xl font-bold text-gray-800 mt-1">{card.value}</p>
                <p className={`text-sm mt-2 ${card.trendUp ? 'text-success-600' : 'text-red-500'}`}>
                  {card.trend} 较上周
                </p>
              </div>
              <div className={`${card.color} text-white p-3 rounded-lg`}>
                {card.icon}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 card">
          <h3 className="font-semibold text-gray-800 mb-4">简历处理趋势</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={stats.weeklyTrend}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="date" tick={{ fontSize: 12 }} stroke="#94a3b8" />
                <YAxis tick={{ fontSize: 12 }} stroke="#94a3b8" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#fff',
                    border: '1px solid #e2e8f0',
                    borderRadius: '8px'
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="count"
                  stroke="#0F3460"
                  strokeWidth={3}
                  dot={{ fill: '#0F3460', r: 4 }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <h3 className="font-semibold text-gray-800 mb-4">岗位招聘进度</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={stats.positionStats}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="count"
                >
                  {stats.positionStats.map((entry, index) => (
                    <Cell key={index} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-wrap gap-2 mt-2">
            {stats.positionStats.map((item, index) => (
              <div key={index} className="flex items-center gap-1 text-xs">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                <span className="text-gray-600">{item.title}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-800">岗位招聘进度</h3>
            <button
              onClick={() => navigate('/positions')}
              className="text-primary-600 text-sm flex items-center gap-1 hover:text-primary-800"
            >
              查看全部
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.positionStats}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="title" tick={{ fontSize: 12 }} stroke="#94a3b8" />
                <YAxis tick={{ fontSize: 12 }} stroke="#94a3b8" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#fff',
                    border: '1px solid #e2e8f0',
                    borderRadius: '8px'
                  }}
                />
                <Bar dataKey="count" fill="#FF8C00" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-gray-800">最近处理</h3>
            <button
              onClick={() => navigate('/resumes')}
              className="text-primary-600 text-sm flex items-center gap-1 hover:text-primary-800"
            >
              查看全部
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
          <div className="space-y-3">
            {stats.recentResumes.map((resume, index) => (
              <div
                key={resume.id}
                onClick={() => navigate(`/resumes/${resume.id}`)}
                className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
              >
                <div className="w-10 h-10 bg-primary-50 rounded-full flex items-center justify-center text-lg">
                  {resume.extractedData?.name?.charAt(0) || '?'}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-800 truncate">
                    {resume.extractedData?.name || resume.fileName}
                  </p>
                  <p className="text-xs text-gray-500">
                    {formatDateShort(resume.createdAt)}
                  </p>
                </div>
                <span className={`status-badge ${getStatusColor(resume.status)}`}>
                  {getStatusText(resume.status)}
                </span>
                <button className="p-1 hover:bg-gray-100 rounded">
                  <Eye className="w-4 h-4 text-gray-400" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
