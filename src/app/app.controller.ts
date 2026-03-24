import { Controller, Get } from '@nestjs/common'
import { readFileSync } from 'fs'
import { join } from 'path'
import { ConfigService } from '@nestjs/config'
import AppInfo from './dto/app.info'
import { ApiTags } from '@nestjs/swagger'

const packageJsonPath = join(__dirname, '..', '..', 'package.json')
const packageJson = JSON.parse(readFileSync(packageJsonPath, 'utf8'))

@Controller('app')
@ApiTags('App')
export class AppController {
  constructor(private configService: ConfigService) {}

  @Get()
  heartBeat(): AppInfo {
    const timezone = 'America/Sao_Paulo'
    const newDate = new Date().toLocaleString('pt-BR', { timeZone: timezone })

    const date = newDate.split(',')[0]
    const time = newDate.split(',')[1].trim()

    const uptimeSeconds = Math.floor(process.uptime())
    const hours = Math.floor(uptimeSeconds / 3600)
    const minutes = Math.floor((uptimeSeconds % 3600) / 60)
    const seconds = uptimeSeconds % 60
    const formatted = `${hours}h ${minutes}m ${seconds}s`

    const mem = process.memoryUsage()
    const toMB = (bytes: number) => `${(bytes / 1024 / 1024).toFixed(2)} MB`

    const environment = this.configService.get<string>('NODE_ENV') || 'unknown'

    return {
      versions: {
        be: packageJson.version,
        node: process.version,
      },
      appName: packageJson.name,
      environment,
      heartbeat: {
        date,
        time,
        timezone,
      },
      uptime: {
        seconds: uptimeSeconds,
        formatted,
      },
      memory: {
        rss: toMB(mem.rss),
        heapUsed: toMB(mem.heapUsed),
        heapTotal: toMB(mem.heapTotal),
      },
    }
  }
}
