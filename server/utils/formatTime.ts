/**
 * 时间格式化工具函数
 * 所有时间统一使用北京时间（Asia/Shanghai）
 */

/**
 * 格式化 Date 对象的各个部分（北京时间）
 */
function getBeijingParts(date: Date): { year: string; month: string; day: string; hour: string; minute: string; second: string } {
  const options: Intl.DateTimeFormatOptions = { timeZone: 'Asia/Shanghai' };
  
  const formatter = new Intl.DateTimeFormat('en-CA', {
    ...options,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  const dateStr = formatter.format(date); // YYYY-MM-DD
  
  const timeFormatter = new Intl.DateTimeFormat('en-GB', {
    ...options,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
  const timeStr = timeFormatter.format(date); // HH:MM:SS
  
  const [year, month, day] = dateStr.split('-');
  const [hour, minute, second] = timeStr.split(':');
  
  return { year, month, day, hour, minute, second };
}

/**
 * 格式化为北京时间字符串
 * 格式：2024-01-15 08:30:00
 */
export function formatBeijingTime(date: Date | string | null): string | null {
  if (!date) return null;
  
  const d = typeof date === 'string' ? new Date(date) : date;
  
  if (isNaN(d.getTime())) return null;
  
  const { year, month, day, hour, minute, second } = getBeijingParts(d);
  
  return `${year}-${month}-${day} ${hour}:${minute}:${second}`;
}

/**
 * 格式化为简短北京时间字符串
 * 格式：2024-01-15 08:30
 */
export function formatBeijingTimeShort(date: Date | string | null): string | null {
  if (!date) return null;
  
  const d = typeof date === 'string' ? new Date(date) : date;
  
  if (isNaN(d.getTime())) return null;
  
  const { year, month, day, hour, minute } = getBeijingParts(d);
  
  return `${year}-${month}-${day} ${hour}:${minute}`;
}

/**
 * 获取当前北京时间字符串
 */
export function getCurrentBeijingTime(): string {
  return formatBeijingTime(new Date())!;
}

/**
 * 获取当前北京时间日期（YYYY-MM-DD）
 */
export function getCurrentBeijingDate(): string {
  const d = new Date();
  const { year, month, day } = getBeijingParts(d);
  return `${year}-${month}-${day}`;
}
