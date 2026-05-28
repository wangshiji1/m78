## 1. 架构设计

系统采用前后端分离的三层架构，前端使用React构建企业级管理后台，后端使用Node.js Express提供RESTful API服务，数据存储采用关系型数据库，集成大语言模型服务实现智能信息抽取与匹配。

```mermaid
graph TD
    subgraph "前端层"
    A["React SPA<br/>(管理后台界面)
    end
    
    subgraph "后端服务层"
    B["Express API Server"]
    C["文件解析服务<br/>(PDF/Word/图片)
    D["OCR识别服务"]
    E["大模型抽取服务"]
    F["匹配算法服务"]
    G["全文检索服务"]
    end
    
    subgraph "数据层"
    H["PostgreSQL<br/>(结构化数据)
    I["文件存储<br/>(简历原文件)
    J["Elasticsearch<br/>(全文索引)
    end
    
    subgraph "外部服务"
    K["大语言模型API<br/>(信息抽取)
    L["OCR API<br/>(图片识别)
    end
    
    A -->|HTTP/JSON| B
    B --> C
    B --> E
    B --> F
    B --> G
    C --> D
    D -->|图片文字
    E --> K
    E -->|抽取结果| H
    F -->|匹配结果| H
    G --> J
    C -->|原文件| I
    B --> H
    G --> H
    D --> L
```

## 2. 技术选型说明

### 2.1 前端技术栈

- **前端框架**: React@18 + TypeScript
- **构建工具**: Vite@5
- **样式方案**: TailwindCSS@3
- **状态管理**: Zustand
- **路由管理**: React Router@6
- **UI组件库**: Ant Design@5
- **图表库**: Recharts
- **HTTP客户端**: Axios
- **富文本展示**: React Markdown
- **文件上传**: react-dropzone
- **图标**: Lucide React

### 2.2 后端技术栈

- **后端框架**: Express@4
- **语言**: TypeScript
- **PDF解析**: pdf-parse
- **Word解析**: mammoth
- **图片处理**: sharp
- **OCR**: tesseract.js
- **全文检索**: elasticsearch
- **ORM**: Prisma
- **身份认证**: jsonwebtoken
- **文件上传**: multer

### 2.3 数据库

- **关系型数据库**: PostgreSQL
- **数据模型**: Prisma Schema
- **全文搜索引擎**: Elasticsearch

### 2.4 大模型集成

- **信息抽取**: 调用大模型API进行结构化信息抽取
- **人岗匹配**: 基于向量相似度 + 规则加权评分算法

## 3. 路由定义

### 3.1 前端路由

| 路由路径 | 页面组件 | 功能说明 |
|----------|----------|----------|
| /login | LoginPage | 登录页面 |
| /dashboard | DashboardPage | 数据概览仪表盘 |
| /resumes | ResumeListPage | 简历列表 |
| /resumes/upload | ResumeUploadPage | 简历上传 |
| /resumes/:id | ResumeDetailPage | 简历详情 |
| /positions | PositionListPage | 岗位列表 |
| /positions/new | PositionEditPage | 创建岗位 |
| /positions/:id | PositionDetailPage | 岗位详情 |
| /match/:positionId | MatchResultPage | 人才匹配结果 |
| /talents/:id | TalentProfilePage | 人才档案 |
| /search | SearchPage | 全文检索 |

### 3.2 API接口

| Method | Path | 功能说明 |
|--------|------|----------|
| POST | /api/auth/login | 用户登录 |
| GET | /api/dashboard/stats | 获取仪表盘统计 |
| POST | /api/resumes/upload | 上传简历文件 |
| GET | /api/resumes | 获取简历列表 |
| GET | /api/resumes/:id | 获取简历详情 |
| PUT | /api/resumes/:id | 更新简历信息 |
| DELETE | /api/resumes/:id | 删除简历 |
| POST | /api/resumes/:id/extract | 触发信息抽取 |
| GET | /api/positions | 获取岗位列表 |
| POST | /api/positions | 创建岗位 |
| GET | /api/positions/:id | 获取岗位详情 |
| PUT | /api/positions/:id | 更新岗位 |
| DELETE | /api/positions/:id | 删除岗位 |
| POST | /api/match/:positionId | 执行人才匹配 |
| GET | /api/match/:positionId/results | 获取匹配结果 |
| GET | /api/talents/:id | 获取人才档案 |
| GET | /api/search | 全文检索 |

## 4. API数据结构定义

### 4.1 类型定义

```typescript
// 用户信息
interface User {
  id: string;
  username: string;
  name: string;
  role: 'admin' | 'hr' | 'manager';
  email: string;
}

// 简历信息
interface Resume {
  id: string;
  fileName: string;
  fileType: 'pdf' | 'docx' | 'image';
  fileSize: number;
  status: 'uploaded' | 'parsing' | 'extracted' | 'error';
  extractedData: ExtractedData | null;
  originalText: string;
  createdAt: string;
  updatedAt: string;
}

// 抽取的结构化数据
interface ExtractedData {
  name: string;
  phone: string;
  email: string;
  gender?: string;
  age?: number;
  education: Education[];
  workExperience: WorkExperience[];
  skills: string[];
  certifications?: string[];
  expectedSalary?: string;
  currentSalary?: string;
  currentCity?: string;
  summary?: string;
}

// 教育经历
interface Education {
  school: string;
  degree: string;
  major: string;
  startDate: string;
  endDate: string;
}

// 工作经历
interface WorkExperience {
  company: string;
  position: string;
  startDate: string;
  endDate: string;
  description: string;
}

// 岗位信息
interface Position {
  id: string;
  title: string;
  department: string;
  jobDescription: string;
  requirements: PositionRequirements;
  status: 'active' | 'closed';
  createdAt: string;
}

// 岗位要求
interface PositionRequirements {
  minEducation: string;
  minExperience: number;
  requiredSkills: string[];
  preferredSkills: string[];
  preferredMajors?: string[];
  salaryRange?: string;
}

// 匹配结果
interface MatchResult {
  resumeId: string;
  totalScore: number;
  dimensionScores: {
    education: number;
    experience: number;
    skills: number;
    skillsMatch: string[];
  };
  rank: number;
}
```

### 4.2 请求响应示例

```typescript
// 登录请求
interface LoginRequest {
  username: string;
  password: string;
}

interface LoginResponse {
  token: string;
  user: User;
}

// 上传响应
interface UploadResponse {
  success: boolean;
  resumeId: string;
  message: string;
}

// 匹配请求
interface MatchRequest {
  positionId: string;
  resumeIds?: string[];
}

interface MatchResponse {
  results: MatchResult[];
  totalCount: number;
}

// 搜索请求
interface SearchRequest {
  keyword: string;
  filters?: {
    keyword: string;
    skills?: string[];
    education?: string;
    experienceMin?: number;
  };
  page: number;
  pageSize: number;
}

interface SearchResponse {
  results: Resume[];
  total: number;
  highlights: Record<string, string[]>;
}
```

## 5. 服务器架构

```mermaid
graph TD
    A["客户端请求"] --> B["Nginx 反向代理"]
    B --> C["Express API 服务"]
    C --> D["中间件层<br/>(认证/日志/限流)"]
    D --> E["Controller 控制层"]
    E --> F["Service 业务逻辑层"]
    F --> G["Repository 数据访问层"]
    G --> H["PostgreSQL 数据库"]
    F --> I["Elasticsearch<br/>全文检索"]
    F --> J["大模型 API<br/>信息抽取"]
    F --> K["文件解析服务<br/>OCR识别"]
```

### 5.1 目录结构

```
server/
├── src/
│   ├── controllers/       # 控制器层
│   │   ├── auth.controller.ts
│   │   ├── resume.controller.ts
│   │   ├── position.controller.ts
│   │   ├── match.controller.ts
│   │   └── search.controller.ts
│   ├── services/        # 业务逻辑层
│   │   ├── auth.service.ts
│   │   ├── resume.service.ts
│   │   ├── extract.service.ts    # 大模型抽取
│   │   ├── match.service.ts      # 匹配算法
│   │   ├── parser.service.ts     # 文件解析
│   │   └── search.service.ts
│   ├── repositories/  # 数据访问层
│   ├── middleware/    # 中间件
│   ├── models/        # 数据模型
│   ├── types/         # TypeScript 类型定义
│   ├── utils/         # 工具函数
│   ├── config/        # 配置文件
│   └── server.ts     # 入口文件
```

## 6. 数据模型

### 6.1 ER图

```mermaid
erDiagram
    USER ||--o{ RESUME : "上传"
    USER {
        uuid id PK
        string username
        string password_hash
        string name
        enum role
        string email
    }
    
    RESUME ||--|| EXTRACTED_DATA : "包含"
    RESUME {
        uuid id PK
        uuid user_id FK
        string file_name
        enum file_type
        integer file_size
        enum status
        text original_text
        datetime created_at
    }
    
    EXTRACTED_DATA {
        uuid id PK
        uuid resume_id FK
        string name
        string phone
        string email
        text raw_json
    }
    
    EXTRACTED_DATA ||--o{ EDUCATION : "包含"
    EDUCATION {
        uuid id PK
        uuid extracted_data_id FK
        string school
        string degree
        string major
        date start_date
        date end_date
    }
    
    EXTRACTED_DATA ||--o{ WORK_EXPERIENCE : "包含"
    WORK_EXPERIENCE {
        uuid id PK
        uuid extracted_data_id FK
        string company
        string position
        date start_date
        date end_date
        text description
    }
    
    EXTRACTED_DATA }o--o{ SKILL : "关联"
    SKILL {
        uuid id PK
        string name
    }
    
    POSITION ||--o{ MATCH_RESULT : "产生"
    POSITION {
        uuid id PK
        uuid creator_id FK
        string title
        string department
        text job_description
        json requirements
        enum status
    }
    
    MATCH_RESULT {
        uuid id PK
        uuid position_id FK
        uuid resume_id FK
        float total_score
        json dimension_scores
        integer rank
    }
    
    RESUME ||--o{ MATCH_RESULT : "对应"
```

### 6.2 数据库初始化脚本

```sql
-- 用户表
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    username VARCHAR(50) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    name VARCHAR(100) NOT NULL,
    role VARCHAR(20) NOT NULL CHECK (role IN ('admin', 'hr', 'manager')),
    email VARCHAR(100)),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 简历表
CREATE TABLE resumes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id),
    file_name VARCHAR(255) NOT NULL,
    file_type VARCHAR(10) NOT NULL CHECK (file_type IN ('pdf', 'docx', 'image')),
    file_size INTEGER NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'uploaded' CHECK (status IN ('uploaded', 'parsing', 'extracted', 'error')),
    original_text TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 抽取数据表
CREATE TABLE extracted_data (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    resume_id UUID REFERENCES resumes(id) ON DELETE CASCADE,
    name VARCHAR(100),
    phone VARCHAR(20),
    email VARCHAR(100),
    gender VARCHAR(10),
    age INTEGER,
    expected_salary VARCHAR(50),
    current_salary VARCHAR(50),
    current_city VARCHAR(50),
    summary TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 教育经历表
CREATE TABLE educations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    extracted_data_id UUID REFERENCES extracted_data(id) ON DELETE CASCADE,
    school VARCHAR(200) NOT NULL,
    degree VARCHAR(50) NOT NULL,
    major VARCHAR(100),
    start_date DATE,
    end_date DATE
);

-- 工作经历表
CREATE TABLE work_experiences (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    extracted_data_id UUID REFERENCES extracted_data(id) ON DELETE CASCADE,
    company VARCHAR(200) NOT NULL,
    position VARCHAR(100) NOT NULL,
    start_date DATE,
    end_date DATE,
    description TEXT
);

-- 技能表
CREATE TABLE skills (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) UNIQUE NOT NULL
);

-- 简历-技能关联表
CREATE TABLE extracted_data_skills (
    extracted_data_id UUID REFERENCES extracted_data(id) ON DELETE CASCADE,
    skill_id UUID REFERENCES skills(id) ON DELETE CASCADE,
    PRIMARY KEY (extracted_data_id, skill_id)
);

-- 岗位表
CREATE TABLE positions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    creator_id UUID REFERENCES users(id),
    title VARCHAR(100) NOT NULL,
    department VARCHAR(100),
    job_description TEXT,
    requirements JSONB,
    status VARCHAR(20) NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'closed')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 匹配结果表
CREATE TABLE match_results (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    position_id UUID REFERENCES positions(id) ON DELETE CASCADE,
    resume_id UUID REFERENCES resumes(id) ON DELETE CASCADE,
    total_score DECIMAL(5,2) NOT NULL,
    dimension_scores JSONB,
    rank INTEGER NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(position_id, resume_id)
);

-- 创建索引
CREATE INDEX idx_resumes_user_id ON resumes(user_id);
CREATE INDEX idx_extracted_data_resume_id ON extracted_data(resume_id);
CREATE INDEX idx_educations_extracted_data_id ON educations(extracted_data_id);
CREATE INDEX idx_work_experiences_extracted_data_id ON work_experiences(extracted_data_id);
CREATE INDEX idx_match_results_position_id ON match_results(position_id);
CREATE INDEX idx_match_results_total_score ON match_results(total_score DESC);

-- 初始化默认用户 (密码: admin123)
INSERT INTO users (username, password_hash, name, role, email) VALUES
('admin', '$2b$10$X999999999999999999999999999999999999999999999999999', '系统管理员', 'admin', 'admin@example.com'),
('hr', '$2b$10$X999999999999999999999999999999999999999999999999999', 'HR专员', 'hr', 'hr@example.com');
```

### 6.3 初始化数据

系统预置模拟简历数据，用于开发和演示，包括：
- 5-10份模拟简历，覆盖不同岗位类型（技术、产品、运营等）
- 3-5个模拟岗位
- 预生成的匹配结果
- 技能标签库
