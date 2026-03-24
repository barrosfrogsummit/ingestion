export default interface AppInfo {
  versions: {
    be: string
    node: string
  }
  appName: string
  environment: string
  heartbeat: {
    date: string
    time: string
    timezone: string
  }
  uptime: {
    seconds: number
    formatted: string
  }
  memory: {
    rss: string
    heapUsed: string
    heapTotal: string
  }
}
