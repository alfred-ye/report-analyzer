/**
 * 格式化日期
 * @param date 日期对象或日期字符串
 * @param format 格式化模式，默认为 'YYYY-MM-DD'
 * @returns 格式化后的日期字符串
 */
export const formatDate = (date: Date | string, format = 'YYYY-MM-DD'): string => {
  const d = new Date(date);

  if (isNaN(d.getTime())) {
    return '';
  }

  const year = d.getFullYear();
  const month = d.getMonth() + 1;
  const day = d.getDate();
  const hours = d.getHours();
  const minutes = d.getMinutes();
  const seconds = d.getSeconds();

  const formatMap: Record<string, string> = {
    YYYY: year.toString(),
    MM: month.toString().padStart(2, '0'),
    DD: day.toString().padStart(2, '0'),
    HH: hours.toString().padStart(2, '0'),
    mm: minutes.toString().padStart(2, '0'),
    SS: seconds.toString().padStart(2, '0'),
  };

  let result = format;
  Object.keys(formatMap).forEach((key) => {
    result = result.replace(new RegExp(key, 'g'), formatMap[key] || '');
  });

  return result;
};

/**
 * 格式化相对时间
 * @param date 日期对象或日期字符串
 * @returns 相对时间字符串，如 "刚刚"、"5分钟前"、"1天前" 等
 */
export const formatRelativeTime = (date: Date | string): string => {
  const now = new Date();
  const target = new Date(date);

  if (isNaN(target.getTime())) {
    return '';
  }

  const diffMs = now.getTime() - target.getTime();
  const diffSecs = Math.floor(diffMs / 1000);
  const diffMins = Math.floor(diffSecs / 60);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffSecs < 60) {
    return '刚刚';
  } else if (diffMins < 60) {
    return `${diffMins}分钟前`;
  } else if (diffHours < 24) {
    return `${diffHours}小时前`;
  } else if (diffDays < 7) {
    return `${diffDays}天前`;
  } else {
    return formatDate(target, 'YYYY-MM-DD');
  }
};
