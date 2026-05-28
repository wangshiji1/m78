import type { User, Resume, Position, MatchResult, DashboardStats } from './types';

export const mockUsers: User[] = [
  {
    id: 'user-1',
    username: 'admin',
    name: '系统管理员',
    role: 'admin',
    email: 'admin@example.com',
  },
  {
    id: 'user-2',
    username: 'hr',
    name: '张HR',
    role: 'hr',
    email: 'hr@example.com',
  },
  {
    id: 'user-3',
    username: 'manager',
    name: '李经理',
    role: 'manager',
    email: 'manager@example.com',
  },
];

export const mockResumes: Resume[] = [
  {
    id: 'resume-1',
    userId: 'user-2',
    fileName: '张三_前端开发工程师.pdf',
    fileType: 'pdf',
    fileSize: 245000,
    status: 'extracted',
    originalText: '张三\n电话: 13800138001\n邮箱: zhangsan@email.com\n\n教育背景\n2015.09 - 2019.06  清华大学  计算机科学与技术  本科\n\n工作经历\n2021.03 - 至今  字节跳动  高级前端工程师\n负责抖音电商平台前端架构设计与开发，主导了多个核心业务系统的重构。使用React、TypeScript、Node.js等技术栈。\n\n2019.07 - 2021.02  阿里巴巴  前端开发工程师\n参与淘宝商家后台系统开发，负责订单管理、商品管理等核心模块。\n\n技能\nReact, TypeScript, Vue3, Node.js, Webpack, Vite, Git, Docker, Kubernetes\n\n期望薪资: 30K-40K',
    createdAt: '2026-05-20T10:30:00Z',
    updatedAt: '2026-05-20T10:35:00Z',
    extractedData: {
      id: 'extract-1',
      name: '张三',
      phone: '13800138001',
      email: 'zhangsan@email.com',
      gender: '男',
      age: 28,
      education: [
        { id: 'edu-1', school: '清华大学', degree: '本科', major: '计算机科学与技术', startDate: '2015-09', endDate: '2019-06' }
      ],
      workExperience: [
        { id: 'work-1', company: '字节跳动', position: '高级前端工程师', startDate: '2021-03', endDate: '至今', description: '负责抖音电商平台前端架构设计与开发，主导了多个核心业务系统的重构。' },
        { id: 'work-2', company: '阿里巴巴', position: '前端开发工程师', startDate: '2019-07', endDate: '2021-02', description: '参与淘宝商家后台系统开发，负责订单管理、商品管理等核心模块。' }
      ],
      skills: ['ReactJS', 'TypeScript', 'Vue3', 'Nodejs', 'Webpack', 'Vite', 'Git', 'Docker', 'Kubernetes'],
      certifications: [],
      expectedSalary: '30K-40K',
      currentCity: '北京',
      summary: '6年前端开发经验，精通React生态，有大型电商平台架构经验。'
    }
  },
  {
    id: 'resume-2',
    userId: 'user-2',
    fileName: '李四_产品经理.docx',
    fileType: 'docx',
    fileSize: 189000,
    status: 'extracted',
    originalText: '李四\n电话: 13900139002\n邮箱: lisi@email.com\n\n教育背景\n2016.09 - 2020.06  北京大学  工商管理  硕士\n2012.09 - 2016.06  浙江大学  软件工程  本科\n\n工作经历\n2022.01 - 至今  腾讯  高级产品经理\n负责微信支付产品规划与迭代，管理5人产品团队，主导多个核心功能从0到1。\n\n2020.07 - 2021.12  美团  产品经理\n负责美团外卖商家端产品设计与优化。\n\n技能\n产品设计, 需求分析, Axure, Figma, SQL, 数据分析, 用户研究\n\n期望薪资: 25K-35K',
    createdAt: '2026-05-21T14:20:00Z',
    updatedAt: '2026-05-21T14:25:00Z',
    extractedData: {
      id: 'extract-2',
      name: '李四',
      phone: '13900139002',
      email: 'lisi@email.com',
      gender: '男',
      age: 30,
      education: [
        { id: 'edu-2', school: '北京大学', degree: '硕士', major: '工商管理', startDate: '2016-09', endDate: '2020-06' },
        { id: 'edu-3', school: '浙江大学', degree: '本科', major: '软件工程', startDate: '2012-09', endDate: '2016-06' }
      ],
      workExperience: [
        { id: 'work-3', company: '腾讯', position: '高级产品经理', startDate: '2022-01', endDate: '至今', description: '负责微信支付产品规划与迭代，管理5人产品团队。' },
        { id: 'work-4', company: '美团', position: '产品经理', startDate: '2020-07', endDate: '2021-12', description: '负责美团外卖商家端产品设计与优化。' }
      ],
      skills: ['产品设计', '需求分析', 'Axure', 'Figma', 'SQL', '数据分析', '用户研究'],
      expectedSalary: '25K-35K',
      currentCity: '深圳',
      summary: '5年产品经理经验，有支付和本地生活行业经验，擅长从0到1产品设计。'
    }
  },
  {
    id: 'resume-3',
    userId: 'user-2',
    fileName: '王五_后端开发.jpg',
    fileType: 'image',
    fileSize: 1200000,
    status: 'extracted',
    originalText: '王五\n电话: 13700137003\n邮箱: wangwu@email.com\n\n教育背景\n2017.09 - 2021.06  上海交通大学  软件工程  本科\n\n工作经历\n2023.05 - 至今  拼多多  Java后端开发工程师\n负责电商交易系统开发，使用Spring Boot、MySQL、Redis、Kafka等技术栈。\n\n2021.07 - 2023.04  京东  后端开发工程师\n参与京东物流系统开发。\n\n技能\nJava, Spring Boot, MySQL, Redis, Kafka, Docker, Kubernetes, Git\n\n期望薪资: 28K-38K',
    createdAt: '2026-05-22T09:15:00Z',
    updatedAt: '2026-05-22T09:20:00Z',
    extractedData: {
      id: 'extract-3',
      name: '王五',
      phone: '13700137003',
      email: 'wangwu@email.com',
      gender: '男',
      age: 26,
      education: [
        { id: 'edu-4', school: '上海交通大学', degree: '本科', major: '软件工程', startDate: '2017-09', endDate: '2021-06' }
      ],
      workExperience: [
        { id: 'work-5', company: '拼多多', position: 'Java后端开发工程师', startDate: '2023-05', endDate: '至今', description: '负责电商交易系统开发，使用Spring Boot、MySQL、Redis、Kafka等技术栈。' },
        { id: 'work-6', company: '京东', position: '后端开发工程师', startDate: '2021-07', endDate: '2023-04', description: '参与京东物流系统开发。' }
      ],
      skills: ['Java', 'SpringBoot', 'Mysql', 'Redis', 'Kafka', 'Docker', 'K8s', 'Git'],
      expectedSalary: '28K-38K',
      currentCity: '上海',
      summary: '4年后端开发经验，精通Java生态，有高并发交易系统经验。'
    }
  },
  {
    id: 'resume-4',
    userId: 'user-2',
    fileName: '赵六_UI设计师.pdf',
    fileType: 'pdf',
    fileSize: 3200000,
    status: 'extracted',
    originalText: '赵六\n电话: 13600136004\n邮箱: zhaoliu@email.com\n\n教育背景\n2018.09 - 2022.06  中央美术学院  视觉传达设计  本科\n\n工作经历\n2024.02 - 至今  网易  高级UI设计师\n负责网易云音乐APP视觉设计，主导多个版本的界面改版。\n\n2022.07 - 2024.01  小米  UI设计师\n负责小米商城移动端设计。\n\n技能\nSketch, Figma, Adobe XD, Photoshop, Illustrator, 动效设计, 品牌设计\n\n期望薪资: 22K-30K',
    createdAt: '2026-05-23T11:45:00Z',
    updatedAt: '2026-05-23T11:50:00Z',
    extractedData: {
      id: 'extract-4',
      name: '赵六',
      phone: '13600136004',
      email: 'zhaoliu@email.com',
      gender: '女',
      age: 25,
      education: [
        { id: 'edu-5', school: '中央美术学院', degree: '本科', major: '视觉传达设计', startDate: '2018-09', endDate: '2022-06' }
      ],
      workExperience: [
        { id: 'work-7', company: '网易', position: '高级UI设计师', startDate: '2024-02', endDate: '至今', description: '负责网易云音乐APP视觉设计，主导多个版本的界面改版。' },
        { id: 'work-8', company: '小米', position: 'UI设计师', startDate: '2022-07', endDate: '2024-01', description: '负责小米商城移动端设计。' }
      ],
      skills: ['Sketch', 'Figma设计', 'Adobe XD', 'PS', 'Illustrator', '动效设计', '品牌设计'],
      expectedSalary: '22K-30K',
      currentCity: '北京',
      summary: '4年UI设计经验，有音乐和电商行业设计经验，擅长品牌视觉设计。'
    }
  },
  {
    id: 'resume-5',
    userId: 'user-2',
    fileName: '孙七_数据分析师.pdf',
    fileType: 'pdf',
    fileSize: 156000,
    status: 'extracted',
    originalText: '孙七\n电话: 13500135005\n邮箱: sunqi@email.com\n\n教育背景\n2019.09 - 2022.06  复旦大学  统计学  硕士\n2015.09 - 2019.06  南京大学  数学与应用数学  本科\n\n工作经历\n2022.07 - 至今  蚂蚁集团  数据分析师\n负责信贷业务数据分析，构建用户信用评估模型。\n\n技能\nPython, SQL, R, Excel, Tableau, 机器学习, 统计分析, A/B测试\n\n期望薪资: 28K-38K',
    createdAt: '2026-05-24T16:30:00Z',
    updatedAt: '2026-05-24T16:35:00Z',
    extractedData: {
      id: 'extract-5',
      name: '孙七',
      phone: '13500135005',
      email: 'sunqi@email.com',
      gender: '女',
      age: 27,
      education: [
        { id: 'edu-6', school: '复旦大学', degree: '硕士', major: '统计学', startDate: '2019-09', endDate: '2022-06' },
        { id: 'edu-7', school: '南京大学', degree: '本科', major: '数学与应用数学', startDate: '2015-09', endDate: '2019-06' }
      ],
      workExperience: [
        { id: 'work-9', company: '蚂蚁集团', position: '数据分析师', startDate: '2022-07', endDate: '至今', description: '负责信贷业务数据分析，构建用户信用评估模型。' }
      ],
      skills: ['Python', 'SQL', 'R', 'Excel', 'Tableau', 'Machine Learning', '统计分析', 'A/B测试'],
      expectedSalary: '28K-38K',
      currentCity: '杭州',
      summary: '3年数据分析经验，有金融行业经验，擅长统计建模和用户画像。'
    }
  },
  {
    id: 'resume-6',
    userId: 'user-2',
    fileName: '周八_运营专员.pdf',
    fileType: 'pdf',
    fileSize: 98000,
    status: 'parsing',
    originalText: '周八\n电话: 13400134006\n邮箱: zhouba@email.com\n...',
    createdAt: '2026-05-25T08:00:00Z',
    updatedAt: '2026-05-25T08:01:00Z',
    extractedData: null
  },
  {
    id: 'resume-7',
    userId: 'user-2',
    fileName: '吴九_测试工程师.pdf',
    fileType: 'pdf',
    fileSize: 178000,
    status: 'uploaded',
    originalText: '',
    createdAt: '2026-05-26T10:00:00Z',
    updatedAt: '2026-05-26T10:00:00Z',
    extractedData: null
  },
  {
    id: 'resume-8',
    userId: 'user-2',
    fileName: '郑十_devops工程师.pdf',
    fileType: 'pdf',
    fileSize: 210000,
    status: 'error',
    originalText: '',
    createdAt: '2026-05-27T14:00:00Z',
    updatedAt: '2026-05-27T14:02:00Z',
    extractedData: null
  }
];

export const mockPositions: Position[] = [
  {
    id: 'position-1',
    creatorId: 'user-1',
    title: '高级前端工程师',
    department: '技术部',
    jobDescription: '负责公司核心产品的前端架构设计与开发，参与技术选型与代码规范制定。优化用户体验和页面性能。',
    requirements: {
      minEducation: '本科',
      minExperience: 3,
      requiredSkills: ['React', 'TypeScript', 'JavaScript'],
      preferredSkills: ['Vue', 'Node.js', 'Webpack', '性能优化'],
      preferredMajors: ['计算机科学与技术', '软件工程'],
      salaryRange: '25K-40K'
    },
    status: 'active',
    createdAt: '2026-05-01T00:00:00Z'
  },
  {
    id: 'position-2',
    creatorId: 'user-1',
    title: '产品经理',
    department: '产品部',
    jobDescription: '负责公司产品线的规划与设计，理解用户需求，协调研发、设计、运营团队推动产品落地。',
    requirements: {
      minEducation: '本科',
      minExperience: 3,
      requiredSkills: ['产品设计', '需求分析', 'Axure'],
      preferredSkills: ['Figma', '数据分析', '用户研究'],
      preferredMajors: ['计算机', '工商管理'],
      salaryRange: '20K-35K'
    },
    status: 'active',
    createdAt: '2026-05-05T00:00:00Z'
  },
  {
    id: 'position-3',
    creatorId: 'user-1',
    title: 'Java后端开发工程师',
    department: '技术部',
    jobDescription: '负责公司核心业务系统的后端开发与维护，保障系统稳定性和高性能。',
    requirements: {
      minEducation: '本科',
      minExperience: 2,
      requiredSkills: ['Java', 'Spring Boot', 'MySQL'],
      preferredSkills: ['Redis', 'Kafka', '微服务'],
      preferredMajors: ['计算机科学与技术', '软件工程'],
      salaryRange: '22K-38K'
    },
    status: 'active',
    createdAt: '2026-05-10T00:00:00Z'
  },
  {
    id: 'position-4',
    creatorId: 'user-1',
    title: 'UI设计师',
    department: '设计部',
    jobDescription: '负责公司产品的视觉设计与交互体验优化，参与设计规范制定。',
    requirements: {
      minEducation: '本科',
      minExperience: 2,
      requiredSkills: ['Figma', 'Sketch', 'Photoshop'],
      preferredSkills: ['Illustrator', '动效设计', '品牌设计'],
      preferredMajors: ['视觉传达设计', '交互设计'],
      salaryRange: '18K-30K'
    },
    status: 'closed',
    createdAt: '2026-04-15T00:00:00Z'
  }
];

export const mockMatchResults: MatchResult[] = [
  {
    id: 'match-1',
    positionId: 'position-1',
    resumeId: 'resume-1',
    totalScore: 92.5,
    dimensionScores: {
      education: 95,
      experience: 90,
      skills: 92,
      skillsMatch: ['React', 'TypeScript', 'JavaScript', 'Node.js']
    },
    rank: 1,
    createdAt: '2026-05-20T12:00:00Z'
  },
  {
    id: 'match-2',
    positionId: 'position-1',
    resumeId: 'resume-3',
    totalScore: 72.0,
    dimensionScores: {
      education: 85,
      experience: 75,
      skills: 56,
      skillsMatch: ['Git', 'Docker']
    },
    rank: 2,
    createdAt: '2026-05-20T12:00:00Z'
  },
  {
    id: 'match-3',
    positionId: 'position-2',
    resumeId: 'resume-2',
    totalScore: 95.0,
    dimensionScores: {
      education: 98,
      experience: 92,
      skills: 95,
      skillsMatch: ['产品设计', '需求分析', 'Axure', 'Figma', '数据分析']
    },
    rank: 1,
    createdAt: '2026-05-21T15:00:00Z'
  },
  {
    id: 'match-4',
    positionId: 'position-3',
    resumeId: 'resume-3',
    totalScore: 94.0,
    dimensionScores: {
      education: 90,
      experience: 95,
      skills: 97,
      skillsMatch: ['Java', 'Spring Boot', 'MySQL', 'Redis', 'Kafka', 'Docker']
    },
    rank: 1,
    createdAt: '2026-05-22T10:00:00Z'
  },
  {
    id: 'match-5',
    positionId: 'position-3',
    resumeId: 'resume-1',
    totalScore: 58.0,
    dimensionScores: {
      education: 95,
      experience: 60,
      skills: 20,
      skillsMatch: ['Git', 'Docker']
    },
    rank: 2,
    createdAt: '2026-05-22T10:00:00Z'
  }
];

export const mockDashboardStats: DashboardStats = {
  totalResumes: 156,
  todayNew: 8,
  matchingRate: 78.5,
  processing: 3,
  weeklyTrend: [
    { date: '05-21', count: 12 },
    { date: '05-22', count: 18 },
    { date: '05-23', count: 15 },
    { date: '05-24', count: 22 },
    { date: '05-25', count: 28 },
    { date: '05-26', count: 24 },
    { date: '05-27', count: 19 }
  ],
  recentResumes: mockResumes.slice(0, 5),
  positionStats: [
    { title: '高级前端工程师', count: 45 },
    { title: '产品经理', count: 38 },
    { title: 'Java后端开发', count: 42 },
    { title: 'UI设计师', count: 31 }
  ]
};
