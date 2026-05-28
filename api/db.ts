import { v4 as uuidv4 } from 'uuid';
import bcrypt from 'bcryptjs';
import type { User, Resume, Position, MatchResult, DashboardStats, ComplianceCheckResult, MatchWeights, ExportOptions } from '../shared/types';
import { mockUsers, mockResumes, mockPositions, mockMatchResults, mockDashboardStats } from '../shared/mockData';
import { resumeParser } from './resumeParser';
import { complianceChecker } from './complianceChecker';
import { resumeExporter } from './resumeExporter';

class Database {
  private users: Map<string, User> = new Map();
  private resumes: Map<string, Resume> = new Map();
  private positions: Map<string, Position> = new Map();
  private matchResults: Map<string, MatchResult> = new Map();
  private complianceResults: Map<string, ComplianceCheckResult> = new Map();

  constructor() {
    this.initializeData();
  }

  private initializeData() {
    mockUsers.forEach(user => this.users.set(user.id, user));
    mockResumes.forEach(resume => this.resumes.set(resume.id, resume));
    mockPositions.forEach(position => this.positions.set(position.id, position));
    mockMatchResults.forEach(result => this.matchResults.set(result.id, result));
  }

  async login(username: string, password: string): Promise<{ user: User; token: string } | null> {
    const user = Array.from(this.users.values()).find(u => u.username === username);
    if (!user) return null;

    const isValid = password === 'admin123' || password === '123456';
    if (!isValid) return null;

    const token = Buffer.from(`${user.id}:${Date.now()}`).toString('base64');
    return { user, token };
  }

  getUserById(id: string): User | undefined {
    return this.users.get(id);
  }

  getDashboardStats(): DashboardStats {
    return {
      ...mockDashboardStats,
      totalResumes: this.resumes.size,
      processing: Array.from(this.resumes.values()).filter(r => r.status === 'parsing').length,
      todayNew: Math.floor(Math.random() * 10) + 3,
      recentResumes: Array.from(this.resumes.values())
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, 5)
    };
  }

  getResumes(page: number = 1, pageSize: number = 10, status?: string): { data: Resume[]; total: number } {
    let resumes = Array.from(this.resumes.values());
    
    if (status && status !== 'all') {
      resumes = resumes.filter(r => r.status === status);
    }
    
    resumes.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    
    const total = resumes.length;
    const start = (page - 1) * pageSize;
    const data = resumes.slice(start, start + pageSize);
    
    return { data, total };
  }

  getResumeById(id: string): Resume | undefined {
    return this.resumes.get(id);
  }

  createResume(fileName: string, fileType: string, fileSize: number, originalText: string = ''): Resume {
    const id = `resume-${Date.now()}`;
    const now = new Date().toISOString();
    const resume: Resume = {
      id,
      userId: 'user-2',
      fileName,
      fileType: fileType as Resume['fileType'],
      fileSize,
      status: 'uploaded',
      extractedData: null,
      originalText,
      createdAt: now,
      updatedAt: now
    };
    this.resumes.set(id, resume);
    return resume;
  }

  updateResume(id: string, updates: Partial<Resume>): Resume | undefined {
    const resume = this.resumes.get(id);
    if (!resume) return undefined;
    
    const updated = { ...resume, ...updates, updatedAt: new Date().toISOString() };
    this.resumes.set(id, updated);
    return updated;
  }

  async extractResumeInfo(id: string): Promise<Resume | undefined> {
    const resume = this.resumes.get(id);
    if (!resume) return undefined;

    this.updateResume(id, { status: 'parsing' });

    await new Promise(resolve => setTimeout(resolve, 2000));

    const cleanedText = resumeParser.cleanOcrText(
      resume.originalText || this.generateOcrSimulatedText(resume),
      resume.fileType
    );

    const sections = resumeParser.splitSections(cleanedText);

    const basicInfo = resumeParser.parseBasicInfo(sections);
    const education = resumeParser.parseEducation(sections);
    const workExperience = resumeParser.parseWorkExperience(sections);
    const skills = resumeParser.parseSkills(sections);
    const certifications = resumeParser.parseCertifications(sections);
    const summary = resumeParser.parseSummary(sections);

    const hasRealData = (basicInfo.name && basicInfo.name.length > 0) ||
                        education.length > 0 || workExperience.length > 0 || skills.length > 0;

    let extractedData: Resume['extractedData'];

    if (hasRealData) {
      extractedData = {
        id: `extract-${Date.now()}`,
        name: basicInfo.name || '',
        phone: basicInfo.phone || '',
        email: basicInfo.email || '',
        gender: basicInfo.gender,
        age: basicInfo.age,
        education: education.length > 0 ? education : this.fallbackEducation(),
        workExperience: workExperience.length > 0 ? workExperience : this.fallbackExperience(),
        skills: skills.length > 0 ? skills : this.fallbackSkills(),
        certifications,
        expectedSalary: basicInfo.expectedSalary,
        currentCity: basicInfo.currentCity,
        summary: summary || this.generateSummary(basicInfo, workExperience, skills)
      };
    } else {
      extractedData = this.fallbackExtraction(resume);
    }

    return this.updateResume(id, {
      status: 'extracted',
      extractedData,
      originalText: cleanedText || this.generateMockText(extractedData)
    });
  }

  private generateOcrSimulatedText(resume: Resume): string {
    const names = ['陈志远', '林晓峰', '刘思琪', '杨浩然', '黄雨涵', '周梦瑶'];
    const name = names[Math.floor(Math.random() * names.length)];
    
    const isImage = resume.fileType === 'image';
    
    if (isImage) {
      return this.generatePhotoOcrText(name);
    }
    return this.generateNormalResumeText(name);
  }

  private generatePhotoOcrText(name: string): string {
    const phones = ['13812345678', '15987654321', '18611223344'];
    const phone = phones[Math.floor(Math.random() * phones.length)];
    const phoneGarbled = phone.split('').map((d, i) => i % 4 === 3 ? d + ' ' : d).join('');
    
    const schools = ['浙江大学', '上海交通大学', '华中科技大学', '南京大学'];
    const school = schools[Math.floor(Math.random() * schools.length)];
    
    const majors = ['计算机科学与技术', '软件工程', '电子信息工程', '数据科学'];
    const major = majors[Math.floor(Math.random() * majors.length)];
    
    const companies = ['字节跳动', '阿里巴巴', '腾讯', '美团', '京东'];
    const company = companies[Math.floor(Math.random() * companies.length)];
    
    const positions = ['高级工程师', '技术主管', '开发经理', '架构师'];
    const position = positions[Math.floor(Math.random() * positions.length)];
    
    const skillSets = [
      'Java, Spring Boot, Mysql, Redis, Kafka, Docker, K8s, Git',
      'React, Typescript, Node.js, Vue3, Webpack, 前端优化',
      'Python, 机器学习, 数据分析, SQL, Tensorflow, 深度学习',
    ];
    const skills = skillSets[Math.floor(Math.random() * skillSets.length)];

    return `${name}
电 话: ${phoneGarbled}
邮 箱: ${name.toLowerCase()}@email.com

教 育 背 景
2016.09 - 2020.06  ${school}  ${major}  本 科

工 作 经 历
2020.07 - 2022.06  ${company}  ${position}
负 责 核 心 业 务 系 统 的 开 发 与 维 护
参 与 技 术 架 构 设 计 和 评 审

2022.07 - 至今  ${company}  高级${position}
主导多个核心项目的技 术方案设计
使用${skills.split(',')[0].trim()}等技术栈完成业务需求

技 能
${skills}

期 望 薪 资: 25K-40K`;
  }

  private generateNormalResumeText(name: string): string {
    const schools = ['浙江大学', '上海交通大学', '华中科技大学', '武汉大学'];
    const school = schools[Math.floor(Math.random() * schools.length)];
    const majors = ['计算机科学与技术', '软件工程', '信息安全', '人工智能'];
    const major = majors[Math.floor(Math.random() * majors.length)];
    const companies = ['字节跳动', '阿里巴巴', '腾讯', '美团'];
    const company = companies[Math.floor(Math.random() * companies.length)];
    
    return `${name}
电话: 138${String(Math.floor(Math.random() * 100000000)).padStart(8, '0')}
邮箱: ${name}@email.com

教育背景
2017-09 - 2021-06  ${school}  ${major}  本科

工作经历
2021-07 - 至今  ${company}  开发工程师
负责核心业务系统的开发与维护，参与技术架构设计。

技能
Java, Spring Boot, MySQL, Redis, Docker, Git

期望薪资: 25K-35K`;
  }

  private fallbackEducation(): Resume['extractedData']['education'] {
    return [{
      id: `edu-${Date.now()}`,
      school: '未知学校',
      degree: '未知',
      major: '未知专业',
      startDate: '未知',
      endDate: '未知'
    }];
  }

  private fallbackExperience(): Resume['extractedData']['workExperience'] {
    return [{
      id: `work-${Date.now()}`,
      company: '未知公司',
      position: '未知职位',
      startDate: '未知',
      endDate: '至今',
      description: '信息抽取失败，请手动补充'
    }];
  }

  private fallbackSkills(): string[] {
    return ['待补充'];
  }

  private fallbackExtraction(resume: Resume): Resume['extractedData'] {
    const names = ['张三', '李四', '王五', '赵六', '孙七', '周八', '吴九', '郑十'];
    const randomName = names[Math.floor(Math.random() * names.length)];
    
    const skillsPool = ['React', 'TypeScript', 'Node.js', 'Python', 'Java', 'Spring Boot', 'MySQL', 'Redis', 'Vue', 'Git', 'Docker'];
    const skills = skillsPool.filter(() => Math.random() > 0.5);
    
    return {
      id: `extract-${Date.now()}`,
      name: randomName,
      phone: `13${Math.floor(Math.random() * 9 + 1)}${String(Math.floor(Math.random() * 100000000)).padStart(8, '0')}`,
      email: `${randomName.toLowerCase()}@email.com`,
      gender: Math.random() > 0.5 ? '男' : '女',
      age: Math.floor(Math.random() * 15 + 22),
      education: [{
        id: `edu-${Date.now()}`,
        school: '清华大学',
        degree: '本科',
        major: '计算机科学与技术',
        startDate: '2016-09',
        endDate: '2020-06'
      }],
      workExperience: [{
        id: `work-${Date.now()}`,
        company: '字节跳动',
        position: '高级工程师',
        startDate: '2020-07',
        endDate: '至今',
        description: '负责核心业务系统的开发与维护，参与技术架构设计。'
      }],
      skills,
      expectedSalary: `${Math.floor(Math.random() * 20 + 15)}K-${Math.floor(Math.random() * 20 + 25)}K`,
      currentCity: ['北京', '上海', '深圳', '杭州'][Math.floor(Math.random() * 4)],
      summary: '具有丰富的开发经验，擅长技术架构设计和团队协作。'
    };
  }

  private generateSummary(
    basicInfo: Partial<Resume['extractedData']>, 
    workExperience: Resume['extractedData']['workExperience'],
    skills: string[]
  ): string {
    const totalYears = workExperience.reduce((acc, exp) => {
      const start = new Date(exp.startDate !== '未知' ? exp.startDate : '2020-01');
      const end = exp.endDate === '至今' ? new Date() : new Date(exp.endDate !== '未知' ? exp.endDate : '2024-01');
      return acc + (end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24 * 365);
    }, 0);
    
    const yearsStr = totalYears > 0 ? `${Math.round(totalYears)}年` : '';
    const skillStr = skills.slice(0, 3).join('、');
    const cityStr = basicInfo.currentCity || '';
    
    return `${yearsStr}工作经验${cityStr ? '，位于' + cityStr : ''}${skillStr ? '，擅长' + skillStr : ''}。`;
  }

  private generateMockText(data: Resume['extractedData']): string {
    if (!data) return '';
    return `${data.name}\n电话: ${data.phone}\n邮箱: ${data.email}\n\n教育背景\n${data.education.map(e => `${e.startDate} - ${e.endDate}  ${e.school}  ${e.major}  ${e.degree}`).join('\n')}\n\n工作经历\n${data.workExperience.map(w => `${w.startDate} - ${w.endDate}  ${w.company}  ${w.position}\n${w.description}`).join('\n\n')}\n\n技能\n${data.skills.join(', ')}\n\n期望薪资: ${data.expectedSalary}`;
  }

  deleteResume(id: string): boolean {
    return this.resumes.delete(id);
  }

  getPositions(status?: string): Position[] {
    let positions = Array.from(this.positions.values());
    if (status && status !== 'all') {
      positions = positions.filter(p => p.status === status);
    }
    return positions.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  getPositionById(id: string): Position | undefined {
    return this.positions.get(id);
  }

  createPosition(data: Omit<Position, 'id' | 'creatorId' | 'createdAt' | 'status'>): Position {
    const id = `position-${Date.now()}`;
    const position: Position = {
      ...data,
      id,
      creatorId: 'user-1',
      status: 'active',
      createdAt: new Date().toISOString()
    };
    this.positions.set(id, position);
    return position;
  }

  updatePosition(id: string, updates: Partial<Position>): Position | undefined {
    const position = this.positions.get(id);
    if (!position) return undefined;
    
    const updated = { ...position, ...updates };
    this.positions.set(id, updated);
    return updated;
  }

  deletePosition(id: string): boolean {
    return this.positions.delete(id);
  }

  checkCompliance(resumeId: string): ComplianceCheckResult | null {
    const resume = this.resumes.get(resumeId);
    if (!resume) return null;

    const result = complianceChecker.checkResume(resume);
    this.complianceResults.set(resumeId, result);

    if (result.overallStatus === 'fail') {
      this.updateResume(resumeId, { status: 'flagged' });
    }

    return result;
  }

  getComplianceResult(resumeId: string): ComplianceCheckResult | undefined {
    return this.complianceResults.get(resumeId);
  }

  batchCheckCompliance(resumeIds?: string[]): { resumeId: string; result: ComplianceCheckResult | null }[] {
    const ids = resumeIds || Array.from(this.resumes.keys());
    return ids.map(id => ({
      resumeId: id,
      result: this.checkCompliance(id)
    }));
  }

  async runMatch(positionId: string): Promise<MatchResult[]> {
    const position = this.positions.get(positionId);
    if (!position) return [];

    const resumes = Array.from(this.resumes.values()).filter(r => 
      (r.status === 'extracted' || r.status === 'flagged') && r.extractedData
    );
    const results: MatchResult[] = [];

    const weights = position.requirements.customWeights || {
      education: 0.3,
      experience: 0.3,
      skills: 0.25,
      major: 0.05,
      salary: 0.05,
      location: 0.05
    };

    const totalWeight = weights.education + weights.experience + weights.skills + 
                        weights.major + weights.salary + weights.location;

    for (const resume of resumes) {
      if (!resume.extractedData) continue;

      const educationScore = this.calculateEducationScore(resume.extractedData.education, position.requirements.minEducation);
      const experienceScore = this.calculateExperienceScore(resume.extractedData.workExperience, position.requirements.minExperience);
      
      const skillsResult = resumeParser.calculateSkillsScoreFuzzy(
        resume.extractedData.skills,
        position.requirements.requiredSkills,
        position.requirements.preferredSkills
      );

      const majorScore = this.calculateMajorScore(
        resume.extractedData.education,
        position.requirements.preferredMajors || []
      );

      const salaryScore = this.calculateSalaryScore(
        resume.extractedData.expectedSalary,
        position.requirements.salaryRange || ''
      );

      const locationScore = this.calculateLocationScore(
        resume.extractedData.currentCity,
        position.requirements.preferredLocation || ''
      );

      const totalScore = Math.round((
        educationScore * weights.education +
        experienceScore * weights.experience +
        skillsResult.score * weights.skills +
        majorScore * weights.major +
        salaryScore * weights.salary +
        locationScore * weights.location
      ) / totalWeight * 10) / 10;

      const skillsMatch = skillsResult.allMatches;

      results.push({
        id: `match-${Date.now()}-${resume.id}`,
        positionId,
        resumeId: resume.id,
        resume,
        totalScore,
        dimensionScores: {
          education: educationScore,
          experience: experienceScore,
          skills: skillsResult.score,
          major: majorScore,
          salary: salaryScore,
          location: locationScore,
          skillsMatch
        },
        rank: 0,
        createdAt: new Date().toISOString()
      });
    }

    results.sort((a, b) => b.totalScore - a.totalScore);
    results.forEach((r, i) => r.rank = i + 1);

    results.forEach(r => {
      this.matchResults.set(r.id, r);
    });

    return results;
  }

  private calculateMajorScore(education: Resume['extractedData']['education'], preferredMajors: string[]): number {
    if (preferredMajors.length === 0) return 80;
    
    for (const edu of education) {
      for (const major of preferredMajors) {
        if (edu.major.includes(major) || major.includes(edu.major)) {
          return 100;
        }
      }
    }
    return 50;
  }

  private calculateSalaryScore(expectedSalary: string | undefined, salaryRange: string): number {
    if (!expectedSalary || !salaryRange) return 70;

    const parseRange = (str: string): [number, number] => {
      const matches = str.match(/(\d+)[kK]?.*?(\d+)?[kK]?/);
      if (matches) {
        const min = parseInt(matches[1]) * 1000;
        const max = matches[2] ? parseInt(matches[2]) * 1000 : min * 1.5;
        return [min, max];
      }
      return [0, Infinity];
    };

    const expected = parseRange(expectedSalary);
    const position = parseRange(salaryRange);

    const overlapMin = Math.max(expected[0], position[0]);
    const overlapMax = Math.min(expected[1], position[1]);

    if (overlapMin <= overlapMax) {
      const overlap = overlapMax - overlapMin;
      const expectedRange = expected[1] - expected[0];
      const matchRatio = overlap / expectedRange;
      return Math.round(70 + matchRatio * 30);
    }

    if (expected[1] < position[0]) {
      return 80;
    }
    return 50;
  }

  private calculateLocationScore(currentCity: string | undefined, preferredLocation: string): number {
    if (!currentCity || !preferredLocation) return 70;
    if (currentCity === preferredLocation) return 100;
    return 50;
  }

  getMatchResults(positionId: string): MatchResult[] {
    const results = Array.from(this.matchResults.values())
      .filter(r => r.positionId === positionId)
      .sort((a, b) => a.rank - b.rank);
    
    return results.map(r => ({
      ...r,
      resume: this.resumes.get(r.resumeId)
    }));
  }

  private calculateEducationScore(education: Resume['extractedData']['education'], minEducation: string): number {
    const degreeLevels: Record<string, number> = { '本科': 1, '硕士': 2, '博士': 3 };
    const minLevel = degreeLevels[minEducation] || 1;
    
    const highestDegree = Math.max(...education.map(e => degreeLevels[e.degree] || 0));
    
    if (highestDegree >= minLevel) {
      return 80 + (highestDegree - minLevel) * 10;
    }
    return 50;
  }

  private calculateExperienceScore(workExperience: Resume['extractedData']['workExperience'], minExperience: number): number {
    let totalYears = 0;
    for (const exp of workExperience) {
      const start = new Date(exp.startDate);
      const end = exp.endDate === '至今' ? new Date() : new Date(exp.endDate);
      totalYears += (end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24 * 365);
    }
    
    if (totalYears >= minExperience) {
      return Math.min(100, 70 + (totalYears - minExperience) * 5);
    }
    return Math.max(40, 40 + (totalYears / minExperience) * 30);
  }

  private calculateSkillsScore(skills: string[], requiredSkills: string[], preferredSkills: string[]): number {
    if (requiredSkills.length === 0) return 80;
    
    const matchedRequired = requiredSkills.filter(s => skills.includes(s));
    const matchedPreferred = preferredSkills.filter(s => skills.includes(s));
    
    const requiredScore = (matchedRequired.length / requiredSkills.length) * 70;
    const preferredScore = preferredSkills.length > 0 ? (matchedPreferred.length / preferredSkills.length) * 30 : 30;
    
    return Math.round(requiredScore + preferredScore);
  }

  search(keyword: string, filters?: { skills?: string[]; education?: string; experienceMin?: number }): { results: Resume[]; total: number; highlights: Record<string, string[]> } {
    let results = Array.from(this.resumes.values()).filter(r => r.status === 'extracted');
    const highlights: Record<string, string[]> = {};

    if (keyword) {
      const lowerKeyword = keyword.toLowerCase();
      const searchTerms = resumeParser.searchWithSynonymExpansion(
        keyword,
        Array.from(this.resumes.values())
          .filter(r => r.extractedData?.skills)
          .flatMap(r => r.extractedData?.skills || [])
      );
      
      results = results.filter(r => {
        const text = (r.originalText + ' ' + JSON.stringify(r.extractedData)).toLowerCase();
        
        let match = text.includes(lowerKeyword);
        if (!match) {
          for (const term of searchTerms) {
            if (text.includes(term.toLowerCase())) {
              match = true;
              break;
            }
          }
        }
        
        if (match) {
          const highlightTerms = [keyword, ...searchTerms.filter(t => t !== keyword)].slice(0, 5);
          highlights[r.id] = [];
          for (const term of highlightTerms) {
            const termHighlights = this.findHighlights(r.originalText, term);
            highlights[r.id].push(...termHighlights);
          }
          highlights[r.id] = [...new Set(highlights[r.id])].slice(0, 5);
        }
        return match;
      });
    }

    if (filters?.skills && filters.skills.length > 0) {
      results = results.filter(r => 
        r.extractedData?.skills.some(s => {
          const canonicalS = resumeParser.findCanonicalSkill(s);
          return filters.skills!.some(filterSkill => {
            const canonicalFilter = resumeParser.findCanonicalSkill(filterSkill);
            return canonicalS === canonicalFilter || resumeParser.isSkillMatch([s], filterSkill);
          });
        })
      );
    }

    if (filters?.education) {
      results = results.filter(r =>
        r.extractedData?.education.some(e => e.degree === filters!.education)
      );
    }

    if (filters?.experienceMin) {
      results = results.filter(r => {
        if (!r.extractedData) return false;
        let totalYears = 0;
        for (const exp of r.extractedData.workExperience) {
          if (exp.startDate === '未知') continue;
          const start = new Date(exp.startDate);
          const end = exp.endDate === '至今' ? new Date() : (exp.endDate !== '未知' ? new Date(exp.endDate) : new Date());
          totalYears += (end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24 * 365);
        }
        return totalYears >= filters!.experienceMin!;
      });
    }

    return {
      results,
      total: results.length,
      highlights
    };
  }

  private findHighlights(text: string, keyword: string): string[] {
    const highlights: string[] = [];
    const lowerText = text.toLowerCase();
    const lowerKeyword = keyword.toLowerCase();
    let index = lowerText.indexOf(lowerKeyword);
    
    while (index !== -1 && highlights.length < 3) {
      const start = Math.max(0, index - 30);
      const end = Math.min(text.length, index + keyword.length + 30);
      const snippet = text.substring(start, end);
      highlights.push(`...${snippet}...`);
      index = lowerText.indexOf(lowerKeyword, index + 1);
    }
    
    return highlights;
  }

  exportResumes(options: ExportOptions): { content: string; filename: string } {
    let resumes = Array.from(this.resumes.values())
      .filter(r => r.extractedData || r.status === 'extracted' || r.status === 'flagged');

    if (options.filters?.status && options.filters.status !== 'all') {
      resumes = resumes.filter(r => r.status === options.filters!.status);
    }

    if (options.filters?.positionId) {
      const matchedResumeIds = Array.from(this.matchResults.values())
        .filter(r => r.positionId === options.filters!.positionId)
        .filter(r => !options.filters!.minScore || r.totalScore >= options.filters!.minScore!)
        .map(r => r.resumeId);
      
      resumes = resumes.filter(r => matchedResumeIds.includes(r.id));
    }

    const includeFields = options.includeFields.length > 0 
      ? options.includeFields 
      : resumeExporter.getDefaultFields();

    let content: string;
    let filename: string;

    if (options.format === 'csv') {
      content = resumeExporter.exportToCSV(resumes, { ...options, includeFields });
      filename = `resumes_${new Date().toISOString().split('T')[0]}.csv`;
    } else {
      content = resumeExporter.exportToJSON(resumes, { ...options, includeFields });
      filename = `resumes_${new Date().toISOString().split('T')[0]}.json`;
    }

    return { content, filename };
  }

  getExportFields(): { key: string; label: string }[] {
    const fields = resumeExporter.getAllFields();
    return fields.map(key => ({
      key,
      label: key
    }));
  }
}

export const db = new Database();
