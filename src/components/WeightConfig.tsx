import { useState, useEffect } from 'react';
import { Settings, RotateCcw, Info } from 'lucide-react';
import type { MatchWeights } from '../../shared/types';

interface WeightConfigProps {
  weights: MatchWeights;
  onChange: (weights: MatchWeights) => void;
}

const DEFAULT_WEIGHTS: MatchWeights = {
  education: 0.3,
  experience: 0.3,
  skills: 0.25,
  major: 0.05,
  salary: 0.05,
  location: 0.05
};

const WEIGHT_LABELS: Record<keyof MatchWeights, { label: string; desc: string }> = {
  education: { label: '教育背景', desc: '学历层次、学校排名匹配度' },
  experience: { label: '工作经验', desc: '工作年限、岗位匹配度' },
  skills: { label: '技能匹配', desc: '技术栈、工具熟练度' },
  major: { label: '专业匹配', desc: '专业方向相关性' },
  salary: { label: '薪资期望', desc: '期望薪资与预算匹配度' },
  location: { label: '地点偏好', desc: '所在城市与工作地点匹配' }
};

export default function WeightConfig({ weights, onChange }: WeightConfigProps) {
  const [localWeights, setLocalWeights] = useState<MatchWeights>(weights || DEFAULT_WEIGHTS);
  const [showAdvanced, setShowAdvanced] = useState(false);

  useEffect(() => {
    setLocalWeights(weights || DEFAULT_WEIGHTS);
  }, [weights]);

  const handleWeightChange = (key: keyof MatchWeights, value: number) => {
    const newWeights = { ...localWeights, [key]: value };
    const total = Object.values(newWeights).reduce((a, b) => a + b, 0);
    
    if (total > 0) {
      const normalized: MatchWeights = {
        education: Math.round(newWeights.education / total * 100) / 100,
        experience: Math.round(newWeights.experience / total * 100) / 100,
        skills: Math.round(newWeights.skills / total * 100) / 100,
        major: Math.round(newWeights.major / total * 100) / 100,
        salary: Math.round(newWeights.salary / total * 100) / 100,
        location: Math.round(newWeights.location / total * 100) / 100
      };
      setLocalWeights(normalized);
      onChange(normalized);
    }
  };

  const resetToDefault = () => {
    setLocalWeights(DEFAULT_WEIGHTS);
    onChange(DEFAULT_WEIGHTS);
  };

  const totalWeight = Object.values(localWeights).reduce((a, b) => a + b, 0);

  return (
    <div className="bg-gray-50 rounded-xl p-4 border border-gray-100">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Settings className="w-5 h-5 text-primary-900" />
          <h4 className="font-semibold text-gray-800">匹配权重配置</h4>
        </div>
        <button
          onClick={() => setShowAdvanced(!showAdvanced)}
          className="text-sm text-primary-900 hover:underline flex items-center gap-1"
        >
          {showAdvanced ? '收起' : '展开高级设置'}
        </button>
      </div>

      {!showAdvanced ? (
        <div className="space-y-3">
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-600">
              教育 {Math.round(localWeights.education * 100)}% · 
              经验 {Math.round(localWeights.experience * 100)}% · 
              技能 {Math.round(localWeights.skills * 100)}% · 
              其他 {Math.round((localWeights.major + localWeights.salary + localWeights.location) * 100)}%
            </span>
            <button
              onClick={resetToDefault}
              className="text-gray-500 hover:text-primary-900 flex items-center gap-1"
              title="重置为默认权重"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2 flex overflow-hidden">
            <div 
              className="bg-blue-500 h-full transition-all"
              style={{ width: `${localWeights.education * 100}%` }}
              title="教育背景"
            />
            <div 
              className="bg-green-500 h-full transition-all"
              style={{ width: `${localWeights.experience * 100}%` }}
              title="工作经验"
            />
            <div 
              className="bg-purple-500 h-full transition-all"
              style={{ width: `${localWeights.skills * 100}%` }}
              title="技能匹配"
            />
            <div 
              className="bg-gray-400 h-full transition-all"
              style={{ width: `${(1 - localWeights.education - localWeights.experience - localWeights.skills) * 100}%` }}
              title="其他"
            />
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {Object.entries(WEIGHT_LABELS).map(([key, { label, desc }]) => (
            <div key={key} className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-gray-700">{label}</span>
                  <span className="text-xs text-gray-400 flex items-center gap-1" title={desc}>
                    <Info className="w-3 h-3" />
                  </span>
                </div>
                <span className="text-sm font-semibold text-primary-900">
                  {Math.round(localWeights[key as keyof MatchWeights] * 100)}%
                </span>
              </div>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={localWeights[key as keyof MatchWeights]}
                onChange={(e) => handleWeightChange(key as keyof MatchWeights, parseFloat(e.target.value))}
                className="w-full"
              />
              <p className="text-xs text-gray-500">{desc}</p>
            </div>
          ))}

          <div className="flex items-center justify-between pt-3 border-t border-gray-200">
            <div className="flex items-center gap-2 text-sm">
              <span className="text-gray-600">权重合计</span>
              <span className={`font-semibold ${Math.abs(totalWeight - 1) < 0.02 ? 'text-green-600' : 'text-yellow-600'}`}>
                {Math.round(totalWeight * 100)}%
              </span>
              {Math.abs(totalWeight - 1) > 0.02 && (
                <span className="text-xs text-yellow-600">(自动归一化)</span>
              )}
            </div>
            <button
              onClick={resetToDefault}
              className="btn-secondary text-sm px-3 py-1.5 flex items-center gap-1"
            >
              <RotateCcw className="w-3 h-3" />
              重置默认
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
