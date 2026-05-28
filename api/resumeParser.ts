import type { Education, WorkExperience, ExtractedData } from '../shared/types';

const SKILL_SYNONYM_MAP: Record<string, string[]> = {
  'React': ['React', 'ReactJS', 'React.js', 'React Js', 'Reactjs', 'REACT', 'react框架'],
  'Vue': ['Vue', 'VueJS', 'Vue.js', 'Vue Js', 'Vuejs', 'VUE', 'vue框架', 'Vue3', 'Vue2'],
  'Angular': ['Angular', 'AngularJS', 'Angular.js', 'AngularJs', 'ANGULAR', 'angular框架'],
  'TypeScript': ['TypeScript', 'Typescript', 'typescript', 'TS', 'ts', 'Type Script'],
  'JavaScript': ['JavaScript', 'Javascript', 'javascript', 'JS', 'js', 'Java Script', 'ECMAScript', 'ES6', 'ES6+'],
  'Node.js': ['Node.js', 'Nodejs', 'Node JS', 'Node', 'nodejs', 'NODE', 'NodeJs', 'node服务'],
  'Python': ['Python', 'python', 'PYTHON', 'Python3', 'Python2'],
  'Java': ['Java', 'java', 'JAVA', 'J2EE', 'Java EE', 'JDK'],
  'Spring Boot': ['Spring Boot', 'SpringBoot', 'Springboot', 'spring boot', 'Spring-Boot', 'Spring Boot2', 'Spring Boot3', 'springboot框架'],
  'MySQL': ['MySQL', 'Mysql', 'mysql', 'MYSQL', 'MySql'],
  'Redis': ['Redis', 'redis', 'REDIS'],
  'Docker': ['Docker', 'docker', 'DOCKER', '容器化', '容器技术', 'Docker容器'],
  'Kubernetes': ['Kubernetes', 'kubernetes', 'K8S', 'k8s', 'K8s', 'kubernetes编排'],
  'Git': ['Git', 'git', 'GIT', 'Git版本控制', '版本控制'],
  'Figma': ['Figma', 'figma', 'FIGMA', 'Figma设计'],
  'Sketch': ['Sketch', 'sketch', 'SKETCH', 'Sketch设计'],
  'Photoshop': ['Photoshop', 'PS', 'ps', 'Adobe Photoshop', 'PhotoShop'],
  'Axure': ['Axure', 'Axure RP', 'axure', 'AXURE'],
  'SQL': ['SQL', 'sql', 'SQL查询', '数据库查询'],
  'Linux': ['Linux', 'linux', 'LINUX', 'CentOS', 'Ubuntu', 'Shell'],
  'Webpack': ['Webpack', 'webpack', 'WEBPACK', 'Webpack5', 'Webpack4'],
  'Vite': ['Vite', 'vite', 'VITE'],
  'Go': ['Go', 'Golang', 'golang', 'GOLANG', 'Go语言'],
  'C++': ['C++', 'C/C++', 'CPP', 'cpp', 'C Plus Plus'],
  '微服务': ['微服务', 'Microservice', 'microservice', '微服务架构', 'Microservices', '服务化'],
  '机器学习': ['机器学习', 'Machine Learning', 'ML', 'machine learning', 'ML算法'],
  '深度学习': ['深度学习', 'Deep Learning', 'DL', 'deep learning', '神经网络', 'Neural Network'],
  '数据分析': ['数据分析', 'Data Analysis', 'data analysis', '数据挖掘', 'Data Mining'],
  '性能优化': ['性能优化', 'Performance Optimization', '前端优化', '页面优化', '加载优化', '首屏优化'],
  'CI/CD': ['CI/CD', 'CI/CD流水线', '持续集成', '持续部署', 'Jenkins', 'GitHub Actions', '自动化部署'],
  'Kafka': ['Kafka', 'kafka', 'Apache Kafka', '消息队列', 'Message Queue', 'MQ'],
  'RabbitMQ': ['RabbitMQ', 'rabbitmq', 'Rabbit MQ', '消息中间件'],
};

const SECTION_PATTERNS: { keys: string[]; type: 'basic' | 'education' | 'experience' | 'skills' | 'certifications' | 'summary' | 'other' }[] = [
  { keys: ['基本信息', '个人资料', '个人简介', '联系方式', '个人信息', 'PERSONAL', 'PROFILE', 'BASIC INFO', '个人概况', '个人情况'], type: 'basic' },
  { keys: ['教育背景', '教育经历', '教育信息', '学历', 'EDUCATION', '学习经历', '学术背景', '教育情况'], type: 'education' },
  { keys: ['工作经历', '工作经验', '工作背景', '职业经历', 'WORK EXPERIENCE', 'EXPERIENCE', '从业经历', '工作履历', '职业履历'], type: 'experience' },
  { keys: ['项目经历', '项目经验', 'PROJECT', 'PROJECTS', '项目经验'], type: 'experience' },
  { keys: ['专业技能', '技能清单', '技术技能', 'SKILLS', 'SKILL', '专业技能', '技术栈', '核心技能', 'IT技能'], type: 'skills' },
  { keys: ['资格证书', '证书', 'CERTIFICATIONS', 'CERTIFICATES', '获得证书', '资质证书'], type: 'certifications' },
  { keys: ['自我评价', '个人总结', 'SUMMARY', 'ABOUT ME', '自我描述', '个人特长', '自我介绍'], type: 'summary' },
];

const OCR_GARBLED_PATTERNS: [RegExp, string][] = [
  [/[〇０Ｏ0零]第/g, '第'],
  [/电话[：:]\s*/g, '电话:'],
  [/邮箱[：:]\s*/g, '邮箱:'],
  [/[\u200B\u200C\u200D\uFEFF]/g, ''],
  [/[­–—]/g, '-'],
  [/[""]/g, '"'],
  [/[''′`]/g, "'"],
  [/l(?=\d{3})/g, '1'],
  [/\bO(?=\d{3})/g, '0'],
  [/[\r\t]/g, ' '],
  [/ {3,}/g, '  '],
  [/\n{3,}/g, '\n\n'],
  [/([^\n])\n([^\n])/g, '$1\n$2'],
  [/[，,]\s*([，,])/g, '$1'],
  [/[。.]\s*([。.])/g, '$1'],
];

const OCR_COMMON_ERRORS: [string, string][] = [
  ['公 司', '公司'], ['有 限', '有限'], ['科 技', '科技'], ['集 团', '集团'],
  ['大 学', '大学'], ['学 院', '学院'], ['工 程', '工程'], ['技 术', '技术'],
  ['开 发', '开发'], ['负 责', '负责'], ['经 验', '经验'], ['项 目', '项目'],
  ['管 理', '管理'], ['设 计', '设计'], ['产 品', '产品'], ['运 营', '运营'],
  ['数 据', '数据'], ['分 析', '分析'], ['测 试', '测试'], ['系 统', '系统'],
  ['软 件', '软件'], ['互 联 网', '互联网'], ['平 台', '平台'], ['服 务', '服务'],
];

const OCR_CHAR_ERRORS: [string, string][] = [
  [' rn ', ' m '], [' rn', ' rn'], [' vv ', ' w '], [' c l ', ' d '],
  [' l i ', ' h '], [' n n ', ' m '], ['0OO', '000'], ['l0O', '100'],
];

export class ResumeParser {
  cleanOcrText(rawText: string, fileType: string): string {
    let text = rawText;
    
    if (fileType === 'image') {
      text = this.deepCleanImageOcr(text);
    }
    
    for (const [pattern, replacement] of OCR_GARBLED_PATTERNS) {
      text = text.replace(pattern, replacement);
    }
    
    for (const [error, fix] of OCR_COMMON_ERRORS) {
      text = text.replace(new RegExp(error, 'g'), fix);
    }
    
    for (const [error, fix] of OCR_CHAR_ERRORS) {
      text = text.replace(error, fix);
    }
    
    text = text.replace(/\n(\d{4})\s*[.\-—–年]\s*(\d{1,2})\s*[.\-—–月]/g, '\n$1-$2');
    text = text.replace(/\b(\d{4})\s*[.\-—–年]\s*(\d{1,2})\s*[.\-—–月]/g, '$1-$2');
    text = text.replace(/(\d{4})\s*[.\-—–]\s*(\d{1,2})\s*[.\-—–]\s*(\d{4})\s*[.\-—–]\s*(\d{1,2})/g, '$1-$2 - $3-$4');
    text = text.replace(/至今|present|Present|PRESENT|现在|当前/g, '至今');
    
    const lines = text.split('\n');
    const cleaned: string[] = [];
    let prevWasEmpty = false;
    
    for (const line of lines) {
      const trimmed = line.trim();
      if (trimmed === '') {
        if (!prevWasEmpty) {
          cleaned.push('');
          prevWasEmpty = true;
        }
        continue;
      }
      
      let fixedLine = trimmed;
      if (cleaned.length > 0 && cleaned[cleaned.length - 1] !== '') {
        const prevLine = cleaned[cleaned.length - 1];
        if (prevLine.length < 15 && !prevLine.match(/[。.；;！!？?]/) && !this.isSectionHeader(prevLine)) {
          if (!fixedLine.match(/^\d{4}[-.]/) && !fixedLine.match(/^[（(]/) && !this.isSectionHeader(fixedLine)) {
            cleaned[cleaned.length - 1] = prevLine + ' ' + fixedLine;
            continue;
          }
        }
      }
      
      cleaned.push(fixedLine);
      prevWasEmpty = false;
    }
    
    return cleaned.join('\n').trim();
  }

  private deepCleanImageOcr(text: string): string {
    let cleaned = text;
    
    cleaned = cleaned.replace(/[|｜l1][|｜l1]\s*[|｜l1]/g, '');
    cleaned = cleaned.replace(/[─━─—]+/g, ' ');
    cleaned = cleaned.replace(/[┌┐└┘├┤┬┴┼]/g, ' ');
    cleaned = cleaned.replace(/[═╞╡╥╨╫]/g, ' ');
    
    cleaned = cleaned.replace(/(\d)\s+(\d)/g, (match, a, b) => {
      if (parseInt(a) <= 1 && parseInt(b) <= 9) return a + b;
      return match;
    });
    
    cleaned = cleaned.replace(/([a-zA-Z])\s+([a-zA-Z])/g, '$1$2');
    cleaned = cleaned.replace(/([a-zA-Z])\s+([a-zA-Z])/g, '$1$2');
    
    cleaned = cleaned.replace(/([\u4e00-\u9fa5])\s+([\u4e00-\u9fa5])/g, '$1$2');
    
    cleaned = cleaned.replace(/1\s*3\s*(\d)\s*(\d)\s*(\d)\s*(\d)\s*(\d)\s*(\d)\s*(\d)\s*(\d)\s*(\d)/g, 
      (_, d1, d2, d3, d4, d5, d6, d7, d8, d9) => `13${d1}${d2}${d3}${d4}${d5}${d6}${d7}${d8}${d9}`);
    
    cleaned = cleaned.replace(/[郵邮][箱件]\s*[：:]\s*([^\s@]+)\s*@\s*([^\s]+)/g, '邮箱: $1@$2');
    
    return cleaned;
  }

  splitSections(text: string): Map<string, string> {
    const sections = new Map<string, string>();
    const lines = text.split('\n');
    
    const sectionBreaks: { lineIndex: number; sectionType: string; headerText: string }[] = [];
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;
      
      const sectionType = this.detectSectionType(line);
      if (sectionType !== 'other') {
        sectionBreaks.push({ lineIndex: i, sectionType, headerText: line });
      }
    }
    
    if (sectionBreaks.length === 0) {
      const basicLines: string[] = [];
      const eduLines: string[] = [];
      const expLines: string[] = [];
      const skillLines: string[] = [];
      const otherLines: string[] = [];
      
      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed) continue;
        
        if (trimmed.match(/\d{4}[-.]\d{1,2}.*(?:大学|学院|学校|University)/i) ||
            trimmed.match(/(?:大学|学院|学校|University).*\d{4}/i)) {
          eduLines.push(trimmed);
        } else if (trimmed.match(/\d{4}[-.]\d{1,2}.*(?:公司|集团|科技|有限公司|Corp|Inc|Ltd)/i) ||
                   trimmed.match(/(?:公司|集团|科技|有限公司|Corp|Inc|Ltd).*\d{4}/i)) {
          expLines.push(trimmed);
        } else if (trimmed.match(/[,，、]/) && trimmed.split(/[,，、]/).length >= 3 && !trimmed.match(/\d{4}/)) {
          skillLines.push(trimmed);
        } else if (basicLines.length < 5 && !trimmed.match(/^\d{4}/)) {
          basicLines.push(trimmed);
        } else {
          otherLines.push(trimmed);
        }
      }
      
      if (basicLines.length) sections.set('basic', basicLines.join('\n'));
      if (eduLines.length) sections.set('education', eduLines.join('\n'));
      if (expLines.length) sections.set('experience', expLines.join('\n'));
      if (skillLines.length) sections.set('skills', skillLines.join('\n'));
      if (otherLines.length) sections.set('other', otherLines.join('\n'));
      
      return sections;
    }
    
    if (sectionBreaks[0].lineIndex > 0) {
      const basicContent = lines.slice(0, sectionBreaks[0].lineIndex).join('\n').trim();
      if (basicContent) {
        sections.set('basic', basicContent);
      }
    }
    
    for (let i = 0; i < sectionBreaks.length; i++) {
      const startLine = sectionBreaks[i].lineIndex + 1;
      const endLine = i + 1 < sectionBreaks.length ? sectionBreaks[i + 1].lineIndex : lines.length;
      const content = lines.slice(startLine, endLine).join('\n').trim();
      
      const sectionType = sectionBreaks[i].sectionType;
      const existingContent = sections.get(sectionType);
      if (existingContent) {
        sections.set(sectionType, existingContent + '\n\n' + content);
      } else {
        sections.set(sectionType, content);
      }
    }
    
    if (!sections.has('basic')) {
      const firstSectionStart = sectionBreaks.length > 0 ? sectionBreaks[0].lineIndex : lines.length;
      const basicContent = lines.slice(0, firstSectionStart).join('\n').trim();
      if (basicContent) {
        sections.set('basic', basicContent);
      }
    }
    
    return sections;
  }

  private detectSectionType(line: string): string {
    const normalizedLine = line.replace(/[\s\-—_:：]/g, '').toLowerCase();
    
    for (const pattern of SECTION_PATTERNS) {
      for (const key of pattern.keys) {
        const normalizedKey = key.replace(/[\s\-—_:：]/g, '').toLowerCase();
        if (normalizedLine.includes(normalizedKey) || normalizedLine === normalizedKey) {
          return pattern.type;
        }
      }
    }
    
    return 'other';
  }

  private isSectionHeader(line: string): boolean {
    return this.detectSectionType(line) !== 'other';
  }

  parseBasicInfo(sections: Map<string, string>): Partial<ExtractedData> {
    const basicText = sections.get('basic') || '';
    const result: Partial<ExtractedData> = {};
    
    const nameMatch = basicText.match(/^([\u4e00-\u9fa5]{2,4})(?:\n|$)/m);
    if (nameMatch) {
      result.name = nameMatch[1];
    } else {
      const nameMatch2 = basicText.match(/姓\s*名[：:]\s*([\u4e00-\u9fa5]{2,4})/);
      if (nameMatch2) result.name = nameMatch2[1];
    }
    
    const phoneMatch = basicText.match(/(?:电话|手机|联系方式|Tel|Phone|Mobile)[：:]\s*([\d\-+\s()]{11,})/) ||
                       basicText.match(/(1[3-9]\d{9})/) ||
                       basicText.match(/([\+86\s\-]*1[3-9]\d{9})/);
    if (phoneMatch) {
      result.phone = phoneMatch[1].replace(/[\s\-+()]/g, '').replace(/^86/, '');
    }
    
    const emailMatch = basicText.match(/(?:邮箱|邮件|Email|E-mail|EMAIL)[：:]\s*([^\s,，]+@[^\s,，]+)/) ||
                       basicText.match(/([a-zA-Z0-9._%+\-]+@[a-zA-Z0-9.\-]+\.[a-zA-Z]{2,})/);
    if (emailMatch) {
      result.email = emailMatch[1];
    }
    
    const genderMatch = basicText.match(/性\s*别[：:]\s*(男|女)/);
    if (genderMatch) result.gender = genderMatch[1];
    
    const ageMatch = basicText.match(/年\s*龄[：:]\s*(\d+)/);
    if (ageMatch) result.age = parseInt(ageMatch[1]);
    
    const cityMatch = basicText.match(/(?:城市|所在地|现居)[：:]\s*([\u4e00-\u9fa5]{2,6})/);
    if (cityMatch) result.currentCity = cityMatch[1];
    
    const salaryMatch = basicText.match(/(?:期望薪资|期望月薪|薪资要求|期望薪酬)[：:]\s*([\dKk\-—~至]+(?:元|万)*)/) ||
                        sections.get('other')?.match(/(?:期望薪资|期望月薪|薪资要求)[：:]\s*([\dKk\-—~至]+(?:元|万)*)/);
    if (salaryMatch) result.expectedSalary = salaryMatch[1];
    
    if (!result.name) result.name = '';
    if (!result.phone) result.phone = '';
    if (!result.email) result.email = '';
    
    return result;
  }

  parseEducation(sections: Map<string, string>): Education[] {
    const eduText = sections.get('education') || '';
    if (!eduText.trim()) return [];
    
    const entries = this.splitEntries(eduText);
    const educations: Education[] = [];
    
    for (const entry of entries) {
      const dateMatch = entry.match(/(\d{4})\s*[-.—–]\s*(\d{1,2})\s*[-.—–至到~—\s]*((\d{4})\s*[-.—–]\s*(\d{1,2})|至今)/);
      
      let startDate = '';
      let endDate = '';
      if (dateMatch) {
        startDate = `${dateMatch[1]}-${dateMatch[2].padStart(2, '0')}`;
        if (dateMatch[4]) {
          endDate = `${dateMatch[4]}-${dateMatch[5].padStart(2, '0')}`;
        } else if (dateMatch[3].includes('至今')) {
          endDate = '至今';
        }
      }
      
      const schoolMatch = entry.match(/([\u4e00-\u9fa5]+(?:大学|学院|学校|研究院|Institute|University))/i) ||
                          entry.match(/([\u4e00-\u9fa5]{2,10}(?:大学|学院|学校))/);
      
      const degreeMatch = entry.match(/(博士|硕士|研究生|本科|学士|大专|专科|高中|中专|MBA|Ph\.?D|Master|Bachelor|本科及以上)/i);
      
      const majorMatch = entry.match(/(?:专业|方向)[：:]\s*([\u4e00-\u9fa5a-zA-Z]+)/) ||
                         entry.match(/([\u4e00-\u9fa5]{2,20}(?:工程|科学|技术|管理|经济|金融|数学|设计|艺术|文学|教育|医学|法律|统计))/);
      
      if (schoolMatch || degreeMatch) {
        educations.push({
          id: `edu-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          school: schoolMatch ? schoolMatch[1] : '未知学校',
          degree: degreeMatch ? this.normalizeDegree(degreeMatch[1]) : '未知',
          major: majorMatch ? majorMatch[1] : '未知专业',
          startDate: startDate || '未知',
          endDate: endDate || '未知'
        });
      }
    }
    
    return educations;
  }

  parseWorkExperience(sections: Map<string, string>): WorkExperience[] {
    const expText = sections.get('experience') || '';
    if (!expText.trim()) return [];
    
    const entries = this.splitEntries(expText);
    const experiences: WorkExperience[] = [];
    
    for (const entry of entries) {
      const dateMatch = entry.match(/(\d{4})\s*[-.—–]\s*(\d{1,2})\s*[-.—–至到~—\s]*((\d{4})\s*[-.—–]\s*(\d{1,2})|至今)/);
      
      let startDate = '';
      let endDate = '';
      if (dateMatch) {
        startDate = `${dateMatch[1]}-${dateMatch[2].padStart(2, '0')}`;
        if (dateMatch[4]) {
          endDate = `${dateMatch[4]}-${dateMatch[5].padStart(2, '0')}`;
        } else if (dateMatch[3].includes('至今')) {
          endDate = '至今';
        }
      }
      
      const companyMatch = entry.match(/([\u4e00-\u9fa5]+(?:公司|集团|科技|有限公司|实验室|中心|Corp|Inc|Ltd|LLC))/i) ||
                           entry.match(/([\u4e00-\u9fa5]{2,8}(?:集团|科技|网络|数据|信息|互联|通讯|电商|平台))/);
      
      const positionMatch = entry.match(/(?:职位|岗位|职务|Position|Title)[：:]\s*([\u4e00-\u9fa5a-zA-Z\s]+)/i) ||
                            entry.match(/(?:工程师|经理|主管|总监|设计师|分析师|架构师|专员|助理|开发|PM|QA|CTO|CEO|产品|运营|测试|前端|后端|全栈|算法|数据|安全|运维|DBA)[\u4e00-\u9fa5a-zA-Z]*/);
      
      const descLines = entry.split('\n').slice(1);
      const description = descLines.join(' ').replace(/\s+/g, ' ').trim() || '暂无描述';
      
      if (companyMatch || positionMatch || dateMatch) {
        experiences.push({
          id: `work-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          company: companyMatch ? companyMatch[1] : '未知公司',
          position: positionMatch ? positionMatch[1].trim() : '未知职位',
          startDate: startDate || '未知',
          endDate: endDate || '未知',
          description: description.slice(0, 500)
        });
      }
    }
    
    return experiences.sort((a, b) => {
      if (a.endDate === '至今' && b.endDate !== '至今') return -1;
      if (b.endDate === '至今' && a.endDate !== '至今') return 1;
      return b.startDate.localeCompare(a.startDate);
    });
  }

  parseSkills(sections: Map<string, string>): string[] {
    const skillText = sections.get('skills') || '';
    if (!skillText.trim()) return [];
    
    let rawSkills: string[] = [];
    
    const lineSkills = skillText.split(/[,，、；;\n]/);
    for (const s of lineSkills) {
      const trimmed = s.trim().replace(/^[•·\-\*]\s*/, '');
      if (trimmed && trimmed.length >= 1 && trimmed.length <= 30) {
        rawSkills.push(trimmed);
      }
    }
    
    const normalizedSkills = new Set<string>();
    for (const skill of rawSkills) {
      const canonical = this.findCanonicalSkill(skill);
      normalizedSkills.add(canonical);
    }
    
    return Array.from(normalizedSkills);
  }

  parseCertifications(sections: Map<string, string>): string[] {
    const certText = sections.get('certifications') || '';
    if (!certText.trim()) return [];
    
    return certText.split(/[,，、；;\n]/)
      .map(s => s.trim().replace(/^[•·\-\*]\s*/, ''))
      .filter(s => s.length > 1 && s.length <= 50);
  }

  parseSummary(sections: Map<string, string>): string {
    return sections.get('summary')?.trim() || '';
  }

  private splitEntries(text: string): string[] {
    const entries: string[] = [];
    const datePattern = /\d{4}\s*[-.—–]\s*\d{1,2}/;
    
    const lines = text.split('\n');
    let currentEntry = '';
    
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed) continue;
      
      if (datePattern.test(trimmed) && currentEntry) {
        entries.push(currentEntry.trim());
        currentEntry = trimmed + '\n';
      } else {
        currentEntry += trimmed + '\n';
      }
    }
    
    if (currentEntry.trim()) {
      entries.push(currentEntry.trim());
    }
    
    if (entries.length <= 1) {
      const splitByDoubleNewline = text.split(/\n\s*\n/);
      if (splitByDoubleNewline.length > 1) {
        return splitByDoubleNewline.filter(e => e.trim());
      }
      
      const bulletSplit = text.split(/\n(?=[•·\-\*])/);
      if (bulletSplit.length > 1) {
        return bulletSplit.filter(e => e.trim());
      }
    }
    
    return entries;
  }

  private normalizeDegree(degree: string): string {
    const lower = degree.toLowerCase();
    if (lower.includes('博士') || lower.includes('phd') || lower.includes('ph.d')) return '博士';
    if (lower.includes('硕士') || lower.includes('研究生') || lower.includes('master') || lower.includes('mba')) return '硕士';
    if (lower.includes('本科') || lower.includes('学士') || lower.includes('bachelor')) return '本科';
    if (lower.includes('大专') || lower.includes('专科')) return '大专';
    if (lower.includes('高中') || lower.includes('中专')) return '高中';
    return degree;
  }

  findCanonicalSkill(skill: string): string {
    const normalized = skill.trim();
    
    for (const [canonical, synonyms] of Object.entries(SKILL_SYNONYM_MAP)) {
      for (const synonym of synonyms) {
        if (synonym.toLowerCase() === normalized.toLowerCase()) {
          return canonical;
        }
      }
    }
    
    for (const [canonical, synonyms] of Object.entries(SKILL_SYNONYM_MAP)) {
      for (const synonym of synonyms) {
        if (normalized.toLowerCase().includes(synonym.toLowerCase()) || 
            synonym.toLowerCase().includes(normalized.toLowerCase())) {
          return canonical;
        }
      }
    }
    
    return normalized;
  }

  calculateSkillsScoreFuzzy(
    resumeSkills: string[], 
    requiredSkills: string[], 
    preferredSkills: string[]
  ): { score: number; matchedRequired: string[]; matchedPreferred: string[]; allMatches: string[] } {
    const matchedRequired: string[] = [];
    const matchedPreferred: string[] = [];
    const allMatches: string[] = [];
    
    for (const reqSkill of requiredSkills) {
      const isMatch = this.isSkillMatch(resumeSkills, reqSkill);
      if (isMatch) {
        matchedRequired.push(reqSkill);
        allMatches.push(reqSkill);
      }
    }
    
    for (const prefSkill of preferredSkills) {
      const isMatch = this.isSkillMatch(resumeSkills, prefSkill);
      if (isMatch) {
        matchedPreferred.push(prefSkill);
        allMatches.push(prefSkill);
      }
    }
    
    let requiredScore = 0;
    if (requiredSkills.length > 0) {
      requiredScore = (matchedRequired.length / requiredSkills.length) * 70;
    }
    
    let preferredScore = 30;
    if (preferredSkills.length > 0) {
      preferredScore = (matchedPreferred.length / preferredSkills.length) * 30;
    }
    
    const score = Math.round(requiredScore + preferredScore);
    
    return { score, matchedRequired, matchedPreferred, allMatches };
  }

  isSkillMatch(resumeSkills: string[], targetSkill: string): boolean {
    const canonicalTarget = this.findCanonicalSkill(targetSkill);
    
    for (const resumeSkill of resumeSkills) {
      const canonicalResume = this.findCanonicalSkill(resumeSkill);
      
      if (canonicalResume === canonicalTarget) return true;
      
      if (resumeSkill.toLowerCase() === targetSkill.toLowerCase()) return true;
      
      if (this.fuzzyStringMatch(resumeSkill.toLowerCase(), targetSkill.toLowerCase())) return true;
    }
    
    return false;
  }

  private fuzzyStringMatch(a: string, b: string): boolean {
    if (a.includes(b) || b.includes(a)) return true;
    
    if (a.replace(/[.\-\s]/g, '') === b.replace(/[.\-\s]/g, '')) return true;
    
    const shorter = a.length < b.length ? a : b;
    const longer = a.length < b.length ? b : a;
    
    if (shorter.length < 2) return false;
    
    let matchCount = 0;
    for (let i = 0; i < shorter.length - 1; i++) {
      const bigram = shorter.slice(i, i + 2);
      if (longer.includes(bigram)) matchCount++;
    }
    
    const similarity = (2 * matchCount) / (shorter.length + longer.length - 2);
    return similarity >= 0.6;
  }

  searchWithSynonymExpansion(keyword: string, allSkills: string[]): string[] {
    const expanded = new Set<string>();
    const canonical = this.findCanonicalSkill(keyword);
    
    const synonyms = SKILL_SYNONYM_MAP[canonical];
    if (synonyms) {
      for (const syn of synonyms) {
        expanded.add(syn);
      }
    }
    
    expanded.add(keyword);
    expanded.add(canonical);
    
    for (const skill of allSkills) {
      const skillCanonical = this.findCanonicalSkill(skill);
      if (skillCanonical === canonical || skill.toLowerCase().includes(keyword.toLowerCase())) {
        expanded.add(skill);
      }
    }
    
    return Array.from(expanded);
  }

  getSkillSynonyms(skill: string): string[] {
    const canonical = this.findCanonicalSkill(skill);
    return SKILL_SYNONYM_MAP[canonical] || [skill];
  }
}

export const resumeParser = new ResumeParser();
