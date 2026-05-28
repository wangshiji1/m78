import type { Resume, ComplianceIssue, ComplianceCheckResult, ExtractedData, Education, WorkExperience } from '../shared/types';

const FAKE_COMPANIES = ['皮包公司', '虚假公司', '不存在公司', '测试公司'];
const FAKE_SCHOOLS = ['野鸡大学', '虚假大学', '学历工厂', '克莱登大学'];
const SUSPICIOUS_PATTERNS = [/^[A-Z0-9]+$/, /公司$/, /^科技$/];

const REAL_FAMOUS_SCHOOLS = [
  '北京大学', '清华大学', '浙江大学', '复旦大学', '上海交通大学',
  '南京大学', '中国科学技术大学', '中国人民大学', '北京航空航天大学',
  '北京理工大学', '同济大学', '南开大学', '武汉大学', '华中科技大学',
  '西安交通大学', '哈尔滨工业大学', '四川大学', '吉林大学', '山东大学',
  '中山大学', '华南理工大学', '厦门大学', '东南大学', '天津大学',
  '华东师范大学', '电子科技大学', '大连理工大学', '重庆大学', '兰州大学',
  '中央财经大学', '对外经济贸易大学', '上海财经大学', '中南财经政法大学',
  '北京邮电大学', '北京外国语大学', '上海外国语大学', '中国政法大学'
];

const REAL_FAMOUS_COMPANIES = [
  '阿里巴巴', '腾讯', '百度', '字节跳动', '美团', '京东', '拼多多',
  '网易', '小米', '华为', 'OPPO', 'vivo', '荣耀', '中兴', '联想',
  '微软', '谷歌', '苹果', '亚马逊', 'Meta', '特斯拉', '英伟达',
  '蚂蚁集团', '阿里巴巴集团', '腾讯控股', '京东集团', '美团点评',
  '快手', '滴滴', '哔哩哔哩', '爱奇艺', '携程', '小红书'
];

export class ComplianceChecker {
  checkResume(resume: Resume): ComplianceCheckResult {
    const issues: ComplianceIssue[] = [];
    
    if (!resume.extractedData) {
      return {
        resumeId: resume.id,
        issues: [{
          type: 'basic',
          severity: 'high',
          message: '简历尚未解析，无法进行合规校验',
          suggestion: '请先进行信息抽取'
        }],
        overallScore: 0,
        overallStatus: 'fail',
        checkedAt: new Date().toISOString()
      };
    }

    const data = resume.extractedData;

    issues.push(...this.checkBasicInfo(data));
    issues.push(...this.checkEducation(data.education));
    issues.push(...this.checkWorkExperience(data.workExperience));
    issues.push(...this.checkSkills(data.skills));
    issues.push(...this.checkConsistency(data));

    const highCount = issues.filter(i => i.severity === 'high').length;
    const mediumCount = issues.filter(i => i.severity === 'medium').length;
    const lowCount = issues.filter(i => i.severity === 'low').length;

    let overallScore = 100;
    overallScore -= highCount * 25;
    overallScore -= mediumCount * 10;
    overallScore -= lowCount * 3;
    overallScore = Math.max(0, Math.min(100, overallScore));

    let overallStatus: 'pass' | 'warning' | 'fail' = 'pass';
    if (highCount > 0) overallStatus = 'fail';
    else if (mediumCount > 2 || overallScore < 70) overallStatus = 'warning';

    return {
      resumeId: resume.id,
      issues,
      overallScore,
      overallStatus,
      checkedAt: new Date().toISOString()
    };
  }

  private checkBasicInfo(data: ExtractedData): ComplianceIssue[] {
    const issues: ComplianceIssue[] = [];

    if (!data.name || data.name.length < 2 || data.name.length > 4) {
      issues.push({
        type: 'basic',
        severity: 'medium',
        message: '姓名格式异常',
        field: 'name',
        suggestion: '请确认姓名填写是否正确'
      });
    }

    if (!data.phone || !/^1[3-9]\d{9}$/.test(data.phone.replace(/\D/g, ''))) {
      issues.push({
        type: 'basic',
        severity: 'high',
        message: '手机号码格式无效',
        field: 'phone',
        suggestion: '请核实手机号码，应为11位有效号码'
      });
    }

    if (!data.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
      issues.push({
        type: 'basic',
        severity: 'high',
        message: '邮箱地址格式无效',
        field: 'email',
        suggestion: '请核实邮箱地址'
      });
    }

    if (data.email && data.name) {
      const emailLocal = data.email.split('@')[0].toLowerCase();
      const namePinyin = this.toPinyin(data.name).toLowerCase();
      if (!emailLocal.includes(namePinyin) && 
          !namePinyin.split('').every(c => emailLocal.includes(c))) {
        issues.push({
          type: 'basic',
          severity: 'low',
          message: '邮箱与姓名关联性弱',
          field: 'email',
          suggestion: '注意邮箱是否为候选人本人常用邮箱'
        });
      }
    }

    if (data.age && (data.age < 16 || data.age > 70)) {
      issues.push({
        type: 'basic',
        severity: 'high',
        message: '年龄数据异常',
        field: 'age',
        suggestion: '请核实年龄信息'
      });
    }

    return issues;
  }

  private checkEducation(education: Education[]): ComplianceIssue[] {
    const issues: ComplianceIssue[] = [];

    if (!education || education.length === 0) {
      issues.push({
        type: 'education',
        severity: 'medium',
        message: '未找到教育背景信息',
        suggestion: '建议补充教育经历信息'
      });
      return issues;
    }

    for (const edu of education) {
      if (FAKE_SCHOOLS.some(fake => edu.school.includes(fake))) {
        issues.push({
          type: 'education',
          severity: 'high',
          message: `怀疑为虚假院校：${edu.school}`,
          field: 'school',
          suggestion: '请核实该学校的真实性'
        });
      }

      if (!this.isRealSchool(edu.school) && edu.school !== '未知学校') {
        issues.push({
          type: 'education',
          severity: 'low',
          message: `学校真实性待核实：${edu.school}`,
          field: 'school',
          suggestion: '建议通过学信网或其他渠道核实学历'
        });
      }

      if (edu.startDate === '未知' || edu.endDate === '未知') {
        issues.push({
          type: 'education',
          severity: 'low',
          message: '教育经历时间信息不完整',
          field: 'startDate/endDate',
          suggestion: '请确认入学和毕业时间'
        });
      } else {
        const durationCheck = this.checkEducationDuration(edu.startDate, edu.endDate, edu.degree);
        if (durationCheck) {
          issues.push(durationCheck);
        }
      }

      if (edu.degree && !['高中', '大专', '本科', '硕士', '博士', '未知'].includes(edu.degree)) {
        issues.push({
          type: 'education',
          severity: 'low',
          message: `学历类型异常：${edu.degree}`,
          field: 'degree',
          suggestion: '请核实学历信息'
        });
      }
    }

    const overlap = this.checkEducationOverlap(education);
    if (overlap) {
      issues.push(overlap);
    }

    return issues;
  }

  private checkWorkExperience(workExperience: WorkExperience[]): ComplianceIssue[] {
    const issues: ComplianceIssue[] = [];

    if (!workExperience || workExperience.length === 0) {
      issues.push({
        type: 'work',
        severity: 'medium',
        message: '未找到工作经历信息',
        suggestion: '建议补充工作经历信息'
      });
      return issues;
    }

    for (const work of workExperience) {
      if (FAKE_COMPANIES.some(fake => work.company.includes(fake))) {
        issues.push({
          type: 'work',
          severity: 'high',
          message: `怀疑为虚假公司：${work.company}`,
          field: 'company',
          suggestion: '请核实该公司的真实性'
        });
      }

      if (!this.isRealCompany(work.company) && work.company !== '未知公司') {
        issues.push({
          type: 'work',
          severity: 'low',
          message: `公司真实性待核实：${work.company}`,
          field: 'company',
          suggestion: '建议通过企查查或其他渠道核实'
        });
      }

      if (work.startDate === '未知' || work.endDate === '未知') {
        issues.push({
          type: 'work',
          severity: 'low',
          message: '工作经历时间信息不完整',
          field: 'startDate/endDate',
          suggestion: '请确认入职和离职时间'
        });
      } else {
        const duration = this.calculateDuration(work.startDate, work.endDate);
        if (duration < 0.1 && work.endDate !== '至今') {
          issues.push({
            type: 'work',
            severity: 'low',
            message: `在 ${work.company} 任职时间过短（不足1个月）`,
            field: 'duration',
            suggestion: '请确认是否为试用期或短期实习'
          });
        }
      }

      if (!work.description || work.description.length < 10) {
        issues.push({
          type: 'work',
          severity: 'low',
          message: `${work.company} 的工作职责描述过短`,
          field: 'description',
          suggestion: '建议补充工作内容描述'
        });
      }
    }

    const workOverlap = this.checkWorkOverlap(workExperience);
    if (workOverlap) {
      issues.push(workOverlap);
    }

    const gapIssue = this.checkWorkGap(workExperience);
    if (gapIssue) {
      issues.push(gapIssue);
    }

    return issues;
  }

  private checkSkills(skills: string[]): ComplianceIssue[] {
    const issues: ComplianceIssue[] = [];

    if (!skills || skills.length === 0) {
      issues.push({
        type: 'skill',
        severity: 'low',
        message: '未提取到技能信息',
        suggestion: '建议补充个人技能'
      });
      return issues;
    }

    if (skills.length > 30) {
      issues.push({
        type: 'skill',
        severity: 'low',
        message: '技能列表过长，可能存在堆砌',
        field: 'skills',
        suggestion: '建议筛选核心技能展示'
      });
    }

    for (const skill of skills) {
      if (skill.length > 30) {
        issues.push({
          type: 'skill',
          severity: 'low',
          message: `技能名称异常：${skill.slice(0, 20)}...`,
          field: 'skills',
          suggestion: '请确认技能名称'
        });
      }
    }

    return issues;
  }

  private checkConsistency(data: ExtractedData): ComplianceIssue[] {
    const issues: ComplianceIssue[] = [];

    if (data.age && data.education.length > 0) {
      const firstEdu = data.education[data.education.length - 1];
      if (firstEdu.startDate !== '未知') {
        const startYear = parseInt(firstEdu.startDate.split('-')[0]);
        const expectedAge = startYear - (data.age - 18);
        if (Math.abs(expectedAge) > 5) {
          issues.push({
            type: 'education',
            severity: 'medium',
            message: '入学年龄与当前年龄存在逻辑矛盾',
            field: 'age/education',
            suggestion: '请核实年龄和教育时间的一致性'
          });
        }
      }
    }

    if (data.workExperience.length > 0 && data.education.length > 0) {
      const lastEdu = data.education[0];
      const firstWork = data.workExperience[data.workExperience.length - 1];
      
      if (lastEdu.endDate !== '未知' && firstWork.startDate !== '未知') {
        const eduEnd = lastEdu.endDate;
        const workStart = firstWork.startDate;
        if (eduEnd > workStart && eduEnd !== '未知' && workStart !== '未知') {
          issues.push({
            type: 'work',
            severity: 'high',
            message: '工作经历开始时间早于教育结束时间',
            field: 'work/education',
            suggestion: '存在时间冲突，请核实教育和工作经历'
          });
        }
      }
    }

    return issues;
  }

  private checkEducationDuration(start: string, end: string, degree: string): ComplianceIssue | null {
    const duration = this.calculateDuration(start, end);
    const expectedDurations: Record<string, [number, number]> = {
      '本科': [3.5, 5],
      '硕士': [2, 4],
      '博士': [2, 8],
      '大专': [2, 4],
      '高中': [2, 4]
    };

    const expected = expectedDurations[degree];
    if (expected && (duration < expected[0] || duration > expected[1])) {
      return {
        type: 'education',
        severity: 'medium',
        message: `${degree} 学制异常（${duration.toFixed(1)}年）`,
        field: 'duration',
        suggestion: `请核实 ${degree} 学习时间，通常为 ${expected[0]}-${expected[1]} 年`
      };
    }
    return null;
  }

  private checkEducationOverlap(education: Education[]): ComplianceIssue | null {
    for (let i = 0; i < education.length; i++) {
      for (let j = i + 1; j < education.length; j++) {
        if (this.hasOverlap(education[i], education[j])) {
          return {
            type: 'education',
            severity: 'high',
            message: '教育经历存在时间重叠',
            field: 'education',
            suggestion: '请核实各段教育经历的时间'
          };
        }
      }
    }
    return null;
  }

  private checkWorkOverlap(work: WorkExperience[]): ComplianceIssue | null {
    for (let i = 0; i < work.length; i++) {
      for (let j = i + 1; j < work.length; j++) {
        if (this.hasOverlap(work[i], work[j])) {
          return {
            type: 'work',
            severity: 'medium',
            message: '工作经历存在时间重叠',
            field: 'workExperience',
            suggestion: '请核实各段工作经历的时间，考虑是否为兼职'
          };
        }
      }
    }
    return null;
  }

  private checkWorkGap(work: WorkExperience[]): ComplianceIssue | null {
    if (work.length < 2) return null;

    let totalGap = 0;
    for (let i = 1; i < work.length; i++) {
      const prev = work[i - 1];
      const curr = work[i];
      if (prev.startDate !== '未知' && curr.endDate !== '至今' && curr.endDate !== '未知') {
        const gap = this.calculateDuration(curr.endDate, prev.startDate);
        totalGap += Math.max(0, gap);
      }
    }

    if (totalGap > 2) {
      return {
        type: 'work',
        severity: 'low',
        message: `职业空窗期较长（${totalGap.toFixed(1)}年）`,
        field: 'workGap',
        suggestion: '可以询问候选人空窗期情况'
      };
    }
    return null;
  }

  private hasOverlap(a: { startDate: string; endDate: string }, b: { startDate: string; endDate: string }): boolean {
    if (a.startDate === '未知' || a.endDate === '未知' || 
        b.startDate === '未知' || b.endDate === '未知') return false;

    const aStart = this.dateToNumber(a.startDate);
    const aEnd = a.endDate === '至今' ? Date.now() : this.dateToNumber(a.endDate);
    const bStart = this.dateToNumber(b.startDate);
    const bEnd = b.endDate === '至今' ? Date.now() : this.dateToNumber(b.endDate);

    return aStart < bEnd && bStart < aEnd;
  }

  private calculateDuration(start: string, end: string): number {
    if (start === '未知' || end === '未知') return 0;
    const startTime = this.dateToNumber(start);
    const endTime = end === '至今' ? Date.now() : this.dateToNumber(end);
    return (endTime - startTime) / (1000 * 60 * 60 * 24 * 365);
  }

  private dateToNumber(dateStr: string): number {
    const [year, month] = dateStr.split('-').map(Number);
    return new Date(year || 2000, (month || 1) - 1).getTime();
  }

  private isRealSchool(school: string): boolean {
    return REAL_FAMOUS_SCHOOLS.some(s => school.includes(s) || s.includes(school));
  }

  private isRealCompany(company: string): boolean {
    return REAL_FAMOUS_COMPANIES.some(c => company.includes(c) || c.includes(company));
  }

  private toPinyin(chinese: string): string {
    const pinyinMap: Record<string, string> = {
      '张': 'zhang', '李': 'li', '王': 'wang', '赵': 'zhao', '刘': 'liu',
      '陈': 'chen', '杨': 'yang', '黄': 'huang', '周': 'zhou', '吴': 'wu',
      '徐': 'xu', '孙': 'sun', '马': 'ma', '朱': 'zhu', '胡': 'hu',
      '林': 'lin', '郭': 'guo', '何': 'he', '高': 'gao', '罗': 'luo'
    };
    let result = '';
    for (const char of chinese) {
      result += pinyinMap[char] || char;
    }
    return result;
  }
}

export const complianceChecker = new ComplianceChecker();
