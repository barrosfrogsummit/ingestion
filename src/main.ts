import { NestFactory } from '@nestjs/core'
import { ValidationPipe } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger'
import { Logger } from 'nestjs-pino'
import { version } from '../package.json'
import { AppModule } from './app/app.module'
import { loadSsmBackedEnvVariables } from './app/config/ssm/bootstrap.ssm.env'

function logEnvironment() {
  const env = (process.env.NODE_ENV || 'unknown').toUpperCase()

  const colors = {
    PRODUCTION: '\x1b[31m',
    DEVELOPMENT: '\x1b[33m',
    LOCAL: '\x1b[36m',
    unknown: '\x1b[37m',
  }

  const reset = '\x1b[0m'
  const color = colors[env] || colors.unknown

  console.log('\n\n')
  console.log(color + '╔═══════════════════════════════════════════════════════════════════════╗' + reset)
  console.log(color + '║                                                                       ║' + reset)
  console.log(color + '║   ██████╗ ██╗   ██╗██████╗ ██╗  ██╗   ██╗ █████╗                    ║' + reset)
  console.log(color + '║   ██╔══██╗██║   ██║██╔══██╗██║  ╚██╗ ██╔╝██╔══██╗                   ║' + reset)
  console.log(color + '║   ██████╔╝██║   ██║██████╔╝██║   ╚████╔╝ ███████║                   ║' + reset)
  console.log(color + '║   ██╔═══╝ ██║   ██║██╔══██╗██║    ╚██╔╝  ██╔══██║                   ║' + reset)
  console.log(color + '║   ██║     ╚██████╔╝██████╔╝███████╗██║   ██║  ██║                   ║' + reset)
  console.log(color + '║   ╚═╝      ╚═════╝ ╚═════╝ ╚══════╝╚═╝   ╚═╝  ╚═╝                   ║' + reset)
  console.log(color + '║                                                                       ║' + reset)
  console.log(color + '║                       INGESTION SERVICE                               ║' + reset)
  console.log(color + '║                                                                       ║' + reset)
  console.log(color + '║                      ENVIRONMENT: ' + env.padEnd(38) + '║' + reset)
  console.log(color + '║                                                                       ║' + reset)
  console.log(color + '╚═══════════════════════════════════════════════════════════════════════╝' + reset)
  console.log('\n')
}

async function bootstrap() {
  try {
    console.log('[Bootstrap] Starting ingestion service...')

    console.log('[Bootstrap] Loading SSM environment variables...')
    await loadSsmBackedEnvVariables()
    console.log('[Bootstrap] SSM environment variables loaded successfully')

    logEnvironment()

    console.log('[Bootstrap] Creating NestJS application...')
    const app = await NestFactory.create(AppModule, { cors: true, bufferLogs: true })
    app.setGlobalPrefix('ingestion')
    app.useLogger(app.get(Logger))
    app.useGlobalPipes(
      new ValidationPipe({
        transform: true,
      }),
    )
    app.enableCors({
      origin: true,
    })
    const configService: ConfigService = app.get(ConfigService)

    const nodeEnv = configService.get<string>('NODE_ENV')
    if (nodeEnv !== 'production') {
      const config = new DocumentBuilder()
        .setTitle('Publya Ingestion API')
        .setDescription('API Publya Ingestion Service')
        .setVersion(version)
        .addTag('Ingestion')
        .build()
      const document = SwaggerModule.createDocument(app, config)
      SwaggerModule.setup('swagger', app, document)
    }

    const appPort = configService.get('APP_PORT') || 3000
    console.log(`[Bootstrap] Starting server on port ${appPort}...`)
    await app.listen(appPort, '0.0.0.0')
    console.log(`[Bootstrap] Server is running and ready to receive requests on port ${appPort}`)
  } catch (error) {
    console.error('[Bootstrap] Fatal error during startup:', error)
    process.exit(1)
  }
}
bootstrap()
