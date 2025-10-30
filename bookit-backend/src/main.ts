import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ConfigService } from '@nestjs/config';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  
  // Enable CORS with appropriate options
  app.enableCors({
    origin: [
      'http://localhost:3000', // Default Next.js dev server
      'http://localhost:3001', // Backend URL (for API calls from the same origin)
    ],
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    credentials: true,
  });

  const configService = app.get(ConfigService);
  const port = configService.get<number>('PORT') || 3001;
  
  await app.listen(port);
  console.log(`Application is running on: http://localhost:${port}`);
}

bootstrap().catch((err: Error) => {
  console.error('Error during bootstrap:', err);
  process.exit(1);
});
