import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  
  // Enable CORS for client-server integration
  app.enableCors({
    origin: '*', // Allow all origins for local development/MVP
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    credentials: true,
  });

  // Listen on port 3001 to avoid conflicts with Next.js running on port 3000
  const port = process.env.PORT ?? 3001;
  await app.listen(port);
  console.log(`Backend server started on port: ${port}`);
}
bootstrap();
