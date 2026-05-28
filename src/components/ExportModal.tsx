import { useState, useEffect } from 'react';
import { Download, Check, X, ChevronDown } from 'lucide-react';
import { exportAPI, positionsAPI } from '../services/api';
import { useStore } from '../store/useStore';
import type { Position } from '../../shared/types';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const DEFAULT_FIELDS = [
  { key: 'name', label: '姓名', checked: true },
  { key: 'phone', label: '电话', checked: true },
  { key: 'email', label: '邮箱', checked: true },
  { key: 'gender', label: '性别', checked: false },
  { key: 'age', label: '年龄', checked: false },
  { key: 'currentCity', label: '所在城市', checked: true },
  { key: 'expectedSalary', label: '期望薪资', checked: true },
  { key: 'education.school', label: '毕业院校', checked: true },
  { key: 'education.degree', label: '最高学历', checked: true },
  { key: 'education.major', label: '专业', checked: true },
  { key: 'work.company', label: '最新公司', checked: true },
  { key: 'work.position', label: '最新职位', checked: true },
  { key: 'skills', label: '技能', checked: true },
  { key: 'fileName', label: '文件名', checked: false },
  { key: 'createdAt', label: '上传时间', checked: true },
  { key: 'status', label: '状态', checked: false }
];

export default function ExportModal({ isOpen, onClose }: ExportModalProps) {
  const [format, setFormat] = useState<'csv' | 'xlsx'>('csv');
  const [fields, setFields] = useState(DEFAULT_FIELDS);
  const [positions, setPositions] = useState<Position[]>([]);
  const [filterPosition, setFilterPosition] = useState<string>('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [minScore, setMinScore] = useState<number>(0);
  const [exporting, setExporting] = useState(false);
  const { showNotification, setLoading } = useStore();

  useEffect(() => {
    if (isOpen) {
      loadPositions();
      setFields(DEFAULT_FIELDS.map(f => ({ ...f })));
      setFilterPosition('');
      setFilterStatus('all');
      setMinScore(0);
    }
  }, [isOpen]);

  const loadPositions = async () => {
    try {
      const data = await positionsAPI.getList('active');
      setPositions(data);
    } catch (error) {
      showNotification('error', '加载岗位列表失败');
    }
  };

  const toggleField = (key: string) => {
    setFields(prev => prev.map(f => 
      f.key === key ? { ...f, checked: !f.checked } : f
    ));
  };

  const selectAll = () => {
    setFields(prev => prev.map(f => ({ ...f, checked: true })));
  };

  const clearAll = () => {
    setFields(prev => prev.map(f => ({ ...f, checked: false })));
  };

  const handleExport = async () => {
    const checkedFields = fields.filter(f => f.checked).map(f => f.key);
    if (checkedFields.length === 0) {
      showNotification('warning', '请至少选择一个导出字段');
      return;
    }

    setExporting(true);
    try {
      await exportAPI.exportResumes({
        format,
        includeFields: checkedFields,
        filters: {
          status: filterStatus !== 'all' ? filterStatus : undefined,
          positionId: filterPosition || undefined,
          minScore: minScore > 0 ? minScore : undefined
        }
      });
      showNotification('success', '导出成功');
      onClose();
    } catch (error) {
      showNotification('error', '导出失败');
    } finally {
      setExporting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-lg mx-4 max-h-[90vh] overflow-hidden">
        <div className="p-4 border-b border-gray-100 flex items-center justify-between">
          <h3 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
            <Download className="w-5 h-5" />
            导出简历数据
          </h3>
          <button
            onClick={onClose}
            className="p-1 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        <div className="p-4 space-y-5 max-h-[60vh] overflow-y-auto">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">导出格式</label>
            <div className="flex gap-3">
              <button
                onClick={() => setFormat('csv')}
                className={`flex-1 py-2 px-4 rounded-lg border-2 transition-all ${
                  format === 'csv' 
                    ? 'border-primary-900 bg-primary-50 text-primary-900' 
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                CSV 表格
              </button>
              <button
                onClick={() => setFormat('xlsx')}
                className={`flex-1 py-2 px-4 rounded-lg border-2 transition-all ${
                  format === 'xlsx' 
                    ? 'border-primary-900 bg-primary-50 text-primary-900' 
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                JSON 格式
              </button>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              筛选条件 <span className="text-gray-400 font-normal">(可选)</span>
            </label>
            <div className="space-y-3">
              <div>
                <label className="text-xs text-gray-500 mb-1 block">按岗位筛选</label>
                <select
                  value={filterPosition}
                  onChange={(e) => setFilterPosition(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-900/20 focus:border-primary-900"
                >
                  <option value="">全部岗位</option>
                  {positions.map(pos => (
                    <option key={pos.id} value={pos.id}>{pos.title}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs text-gray-500 mb-1 block">按状态筛选</label>
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-900/20 focus:border-primary-900"
                >
                  <option value="all">全部状态</option>
                  <option value="extracted">已解析</option>
                  <option value="flagged">待核实</option>
                </select>
              </div>
              {filterPosition && (
                <div>
                  <label className="text-xs text-gray-500 mb-1 block">最低匹配分数: {minScore}分</label>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={minScore}
                    onChange={(e) => setMinScore(parseInt(e.target.value))}
                    className="w-full"
                  />
                </div>
              )}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-medium text-gray-700">导出字段</label>
              <div className="flex gap-2 text-xs">
                <button
                  onClick={selectAll}
                  className="text-primary-900 hover:underline"
                >
                  全选
                </button>
                <span className="text-gray-300">|</span>
                <button
                  onClick={clearAll}
                  className="text-gray-500 hover:underline"
                >
                  清空
                </button>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {fields.map(field => (
                <label
                  key={field.key}
                  className="flex items-center gap-2 p-2 hover:bg-gray-50 rounded cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={field.checked}
                    onChange={() => toggleField(field.key)}
                    className="rounded text-primary-900 focus:ring-primary-900"
                  />
                  <span className="text-sm text-gray-700">{field.label}</span>
                </label>
              ))}
            </div>
          </div>
        </div>

        <div className="p-4 border-t border-gray-100 flex justify-end gap-3">
          <button
            onClick={onClose}
            className="btn-secondary px-5 py-2"
          >
            取消
          </button>
          <button
            onClick={handleExport}
            disabled={exporting}
            className="btn-primary px-5 py-2 flex items-center gap-2"
          >
            {exporting ? (
              <>
                <span className="animate-spin">⌛</span>
                导出中...
              </>
            ) : (
              <>
                <Download className="w-4 h-4" />
                导出
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
