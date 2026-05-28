import { useState, useEffect } from 'react';
import { AlertTriangle, CheckCircle, XCircle, Info, Shield, RefreshCw } from 'lucide-react';
import { complianceAPI } from '../services/api';
import { useStore } from '../store/useStore';
import type { ComplianceCheckResult, ComplianceIssue } from '../../shared/types';

interface ComplianceCheckerProps {
  resumeId: string;
  onCheckComplete?: (result: ComplianceCheckResult) => void;
}

const severityColors: Record<string, string> = {
  high: 'text-red-600 bg-red-50 border-red-200',
  medium: 'text-yellow-600 bg-yellow-50 border-yellow-200',
  low: 'text-blue-600 bg-blue-50 border-blue-200'
};

const severityIcons: Record<string, React.ReactNode> = {
  high: <XCircle className="w-5 h-5" />,
  medium: <AlertTriangle className="w-5 h-5" />,
  low: <Info className="w-5 h-5" />
};

const statusColors: Record<string, string> = {
  pass: 'text-green-600 bg-green-50 border-green-200',
  warning: 'text-yellow-600 bg-yellow-50 border-yellow-200',
  fail: 'text-red-600 bg-red-50 border-red-200'
};

const statusTexts: Record<string, string> = {
  pass: '通过',
  warning: '待核实',
  fail: '异常'
};

export default function ComplianceChecker({ resumeId, onCheckComplete }: ComplianceCheckerProps) {
  const [result, setResult] = useState<ComplianceCheckResult | null>(null);
  const [loading, setLoading] = useState(false);
  const { showNotification } = useStore();

  useEffect(() => {
    loadResult();
  }, [resumeId]);

  const loadResult = async () => {
    try {
      const res = await complianceAPI.getResult(resumeId);
      setResult(res);
    } catch (error) {
    }
  };

  const handleCheck = async () => {
    setLoading(true);
    try {
      const res = await complianceAPI.check(resumeId);
      setResult(res);
      showNotification('success', '合规校验完成');
      onCheckComplete?.(res);
    } catch (error) {
      showNotification('error', '合规校验失败');
    } finally {
      setLoading(false);
    }
  };

  const getIssueTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      education: '教育经历',
      work: '工作经历',
      skill: '技能信息',
      basic: '基本信息'
    };
    return labels[type] || type;
  };

  const highCount = result?.issues.filter(i => i.severity === 'high').length || 0;
  const mediumCount = result?.issues.filter(i => i.severity === 'medium').length || 0;
  const lowCount = result?.issues.filter(i => i.severity === 'low').length || 0;

  return (
    <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
      <div className="p-4 border-b border-gray-100 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Shield className="w-5 h-5 text-primary-900" />
          <h3 className="font-semibold text-gray-800">简历合规校验</h3>
        </div>
        <button
          onClick={handleCheck}
          disabled={loading}
          className="btn-secondary text-sm px-3 py-1.5 flex items-center gap-1.5"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          {result ? '重新校验' : '开始校验'}
        </button>
      </div>

      {result ? (
        <div className="p-4 space-y-4">
          <div className="flex items-center justify-between p-3 rounded-lg border-2"
               style={{
                 borderColor: result.overallStatus === 'pass' ? '#10B981' : 
                             result.overallStatus === 'warning' ? '#F59E0B' : '#EF4444',
                 backgroundColor: result.overallStatus === 'pass' ? '#ECFDF5' : 
                                 result.overallStatus === 'warning' ? '#FFFBEB' : '#FEF2F2'
               }}>
            <div className="flex items-center gap-3">
              {result.overallStatus === 'pass' ? (
                <CheckCircle className="w-8 h-8 text-green-500" />
              ) : result.overallStatus === 'warning' ? (
                <AlertTriangle className="w-8 h-8 text-yellow-500" />
              ) : (
                <XCircle className="w-8 h-8 text-red-500" />
              )}
              <div>
                <div className="font-semibold text-gray-800">
                  总体状态：{statusTexts[result.overallStatus]}
                </div>
                <div className="text-sm text-gray-500">
                  合规评分：{result.overallScore} 分
                </div>
              </div>
            </div>
            <div className="text-right text-sm">
              <div className="flex gap-4">
                <span className="text-red-600 font-medium">高风险 {highCount}</span>
                <span className="text-yellow-600 font-medium">中风险 {mediumCount}</span>
                <span className="text-blue-600 font-medium">低风险 {lowCount}</span>
              </div>
            </div>
          </div>

          {result.issues.length > 0 ? (
            <div className="space-y-3">
              <h4 className="font-medium text-gray-700">问题列表</h4>
              {result.issues.map((issue: ComplianceIssue, index: number) => (
                <div
                  key={index}
                  className={`p-3 rounded-lg border ${severityColors[issue.severity]}`}
                >
                  <div className="flex items-start gap-2">
                    {severityIcons[issue.severity]}
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs px-2 py-0.5 rounded bg-white/60">
                          {getIssueTypeLabel(issue.type)}
                        </span>
                        <span className="text-xs font-medium">
                          {issue.severity === 'high' ? '高风险' : 
                           issue.severity === 'medium' ? '中风险' : '低风险'}
                        </span>
                      </div>
                      <p className="text-sm">{issue.message}</p>
                      {issue.suggestion && (
                        <p className="text-sm mt-1 opacity-80">
                          💡 建议：{issue.suggestion}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-6 text-gray-500">
              <CheckCircle className="w-12 h-12 mx-auto mb-2 text-green-500" />
              <p>未发现合规风险</p>
            </div>
          )}
        </div>
      ) : (
        <div className="p-8 text-center text-gray-500">
          <Shield className="w-12 h-12 mx-auto mb-3 text-gray-300" />
          <p className="mb-3">点击"开始校验"按钮进行简历合规检查</p>
          <p className="text-sm">校验内容包括：基本信息、教育经历、工作经历、技能信息</p>
        </div>
      )}
    </div>
  );
}
