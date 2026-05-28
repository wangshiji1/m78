export const formatFileSize = (bytes: number): string => {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
};

export const formatDate = (dateString: string): string => {
  const date = new Date(dateString);
  return date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  });
};

export const formatDateShort = (dateString: string): string => {
  const date = new Date(dateString);
  return date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  });
};

export const getStatusText = (status: string): string => {
  const statusMap: Record<string, string> = {
    uploaded: '待处理',
    parsing: '解析中',
    extracted: '已完成',
    error: '处理失败'
  };
  return statusMap[status] || status;
};

export const getStatusColor = (status: string): string => {
  const colorMap: Record<string, string> = {
    uploaded: 'bg-gray-100 text-gray-800',
    parsing: 'bg-blue-100 text-blue-800',
    extracted: 'bg-green-100 text-green-800',
    error: 'bg-red-100 text-red-800'
  };
  return colorMap[status] || 'bg-gray-100 text-gray-800';
};

export const getScoreColor = (score: number): string => {
  if (score >= 90) return 'text-green-600';
  if (score >= 75) return 'text-blue-600';
  if (score >= 60) return 'text-yellow-600';
  return 'text-red-600';
};

export const getScoreBgColor = (score: number): string => {
  if (score >= 90) return 'bg-green-500';
  if (score >= 75) return 'bg-blue-500';
  if (score >= 60) return 'bg-yellow-500';
  return 'bg-red-500';
};

export const getFileTypeIcon = (type: string): string => {
  const iconMap: Record<string, string> = {
    pdf: '📄',
    docx: '📝',
    doc: '📝',
    image: '🖼️',
    jpg: '🖼️',
    jpeg: '🖼️',
    png: '🖼️'
  };
  return iconMap[type] || '📁';
};

export const calculateWorkYears = (startDate: string, endDate: string): string => {
  const start = new Date(startDate);
  const end = endDate === '至今' ? new Date() : new Date(endDate);
  const years = (end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24 * 365);
  return years.toFixed(1) + ' 年';
};
