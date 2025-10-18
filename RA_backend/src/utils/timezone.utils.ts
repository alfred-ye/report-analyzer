/**
 * 时区工具类
 * 处理中国时区(UTC+8)相关的时间操作
 */
export class TimezoneUtil {
  // 中国时区偏移量（小时）
  private static readonly CHINA_TIMEZONE_OFFSET = 8;

  /**
   * 获取当前中国时间
   * @returns Date 中国时区的当前时间
   */
  public static getChinaTime(): Date {
    const now = new Date();
    const utcTime = now.getTime() + (now.getTimezoneOffset() * 60000);
    const chinaTime = new Date(utcTime + (3600000 * this.CHINA_TIMEZONE_OFFSET));
    return chinaTime;
  }

  /**
   * 将UTC时间转换为中国时间
   * @param utcDate UTC时间
   * @returns Date 中国时区的时间
   */
  public static convertUTCToChinaTime(utcDate: Date): Date {
    const utcTime = utcDate.getTime();
    const chinaTime = new Date(utcTime + (3600000 * this.CHINA_TIMEZONE_OFFSET));
    return chinaTime;
  }

  /**
   * 格式化中国时间为字符串
   * @param date 时间对象
   * @param format 格式模板，默认为 'YYYY-MM-DD HH:mm:ss'
   * @returns string 格式化后的时间字符串
   */
  public static formatChinaTime(date: Date = this.getChinaTime(), format: string = 'YYYY-MM-DD HH:mm:ss'): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const seconds = String(date.getSeconds()).padStart(2, '0');

    const formatMap: Record<string, string> = {
      'YYYY': String(year),
      'MM': month,
      'DD': day,
      'HH': hours,
      'mm': minutes,
      'ss': seconds
    };

    let formatted = format;
    Object.entries(formatMap).forEach(([key, value]) => {
      formatted = formatted.replace(key, value);
    });

    return formatted;
  }

  /**
   * 获取中国时间的ISO字符串
   * @param date 时间对象，默认为当前中国时间
   * @returns string ISO格式的时间字符串
   */
  public static getChinaTimeISOString(date: Date = this.getChinaTime()): string {
    return date.toISOString();
  }

  /**
   * 将东八区时间转换为UTC时间
   * 用于处理前端传来的东八区时间
   */
  public static convertChinaTimeToUTC(chinaTime: Date): Date {
    const utcTime = new Date(chinaTime.getTime() - 8 * 60 * 60 * 1000);
    return utcTime;
  }

  /**
   * 验证时间是否在中国时区范围内
   * @param date 要验证的时间
   * @returns boolean 是否在中国时区范围内
   */
  public static isValidChinaTime(date: Date): boolean {
    return date instanceof Date && !isNaN(date.getTime());
  }

  /**
   * 获取中国时区的UTC偏移量字符串
   * @returns string UTC+08:00
   */
  public static getChinaTimezoneOffsetString(): string {
    return `UTC+0${this.CHINA_TIMEZONE_OFFSET}:00`;
  }

  /**
   * 为Sequelize模型创建默认时间值
   * @returns Date 当前中国时间
   */
  public static getDefaultChinaTime(): Date {
    return this.getChinaTime();
  }
}

/**
 * 时间格式化函数
 * @param date 时间对象
 * @param format 格式模板
 * @returns string 格式化后的时间字符串
 */
export function formatDate(date: Date, format: string = 'YYYY-MM-DD HH:mm:ss'): string {
  return TimezoneUtil.formatChinaTime(date, format);
}

/**
 * 获取当前中国时间
 * @returns Date 当前中国时间
 */
export function getCurrentChinaTime(): Date {
  return TimezoneUtil.getChinaTime();
}

/**
 * 将任意时间转换为中国时间
 * @param date 任意时间
 * @returns Date 中国时间
 */
export function toChinaTime(date: Date): Date {
  return TimezoneUtil.convertUTCToChinaTime(date);
}