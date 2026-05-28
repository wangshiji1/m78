import type { Resume, ExportOptions } from '../shared/types';

export class ResumeExporter {
  private readonly fieldLabels: Record<string, string> = {
    'name': '姓名',
    'phone': '电话',
    'email': '邮箱',
    'gender': '性别',
    'age': '年龄',
    'currentCity': '所在城市',
    'expectedSalary': '期望薪资',
    'education.school': '毕业院校',
    'education.degree': '最高学历',
    'education.major': '专业',
    'education.startDate': '入学时间',
    'education.endDate': '毕业时间',
    'work.company': '最新公司',
    'work.position': '最新职位',
    'work.startDate': '入职时间',
    'work.endDate': '离职时间',
    'work.description': '工作描述',
    'skills': '技能',
    'fileName': '文件名',
    'fileType': '文件类型',
    'fileSize': '文件大小',
    'createdAt': '上传时间',
    'status': '状态'
  };

  exportToCSV(resumes: Resume[], options: ExportOptions): string {
    const fields = options.includeFields;
    const headers = fields.map(f => this.fieldLabels[f] || f);
    
    const rows = resumes.map(resume => {
      return fields.map(field => {
        const value = this.getFieldValue(resume, field);
        return this.escapeCSV(value);
      }).join(',');
    });

    return [headers.join(','), ...rows].join('\n');
  }

  exportToJSON(resumes: Resume[], options: ExportOptions): string {
    const filteredResumes = resumes.map(resume => {
      const result: Record<string, any> = {};
      options.includeFields.forEach(field => {
        result[field] = this.getFieldValue(resume, field);
      });
      return result;
    });

    return JSON.stringify(filteredResumes, null, 2);
  }

  private getFieldValue(resume: Resume, field: string): string {
    const data = resume.extractedData;
    if (!data) return '';

    if (field.startsWith('education.')) {
      const subField = field.replace('education.', '');
      const edu = data.education[0];
      if (!edu) return '';
      return String(edu[subField as keyof typeof edu] || '');
    }

    if (field.startsWith('work.')) {
      const subField = field.replace('work.', '');
      const work = data.workExperience[0];
      if (!work) return '';
      return String(work[subField as keyof typeof work] || '');
    }

    if (field === 'skills') {
      return data.skills.join('; ');
    }

    if (field === 'fileSize') {
      return this.formatFileSize(resume.fileSize);
    }

    if (field === 'createdAt') {
      return new Date(resume.createdAt).toLocaleDateString('zh-CN');
    }

    if (field === 'fileName') {
      return resume.fileName;
    }

    if (field === 'fileType') {
      return resume.fileType;
    }

    if (field === 'status') {
      return this.getStatusText(resume.status);
    }

    return String(data[field as keyof typeof data] || '');
  }

  private escapeCSV(value: string): string {
    if (value.includes(',') || value.includes('"') || value.includes('\n')) {
      return `"${value.replace(/"/g, '""')}"`;
    }
    return value;
  }

  private formatFileSize(bytes: number): string {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  }

  private getStatusText(status: string): string {
    const statusMap: Record<string, string> = {
      'uploaded': '已上传',
      'parsing': '解析中',
      'extracted': '已解析',
      'error': '解析失败',
      'flagged': '待核实'
    };
    return statusMap[status] || status;
  }

  getDefaultFields(): string[] {
    return [
      'name',
      'phone',
      'email',
      'gender',
      'age',
      'currentCity',
      'expectedSalary',
      'education.school',
      'education.degree',
      'education.major',
      'work.company',
      'work.position',
      'skills',
      'createdAt',
      'status'
    ];
  }

  getAllFields(): string[] {
    return Object.keys(this.fieldLabels);
  }
}

export const resumeExporter = new ResumeExporter();
