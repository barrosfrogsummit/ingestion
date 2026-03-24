export default class TimeHelper {
  static hoursToMilliseconds(hours: number): number {
    const millisecondsPerHour: number = 60 * 60 * 1000;
    return hours * millisecondsPerHour;
  }

  static minutesToMilliseconds(minutes: number): number {
    const millisecondsPerMinute: number = 60 * 1000;
    return minutes * millisecondsPerMinute;
  }
}
