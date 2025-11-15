import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { CacheModule } from '@nestjs/cache-manager';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { JwtModule } from '@nestjs/jwt';
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'path';

import { AuthGuard } from '../auth/guards/auth.guard';
import { AuthModule } from '../auth/auth.module';
import { UsersModule } from '../user/user.module';
import { AppService } from './app.service';
import { RolesGuard } from '../auth/guards/role.guard';
import { PerformanceModule } from '../performance/performance.module';
import { MulterModule } from '@nestjs/platform-express';
import { MailModule } from '../mail/mail.module';

@Module({
  imports: [
    CacheModule.register(),
    ConfigModule.forRoot({ isGlobal: true }),
    MongooseModule.forRootAsync({ useClass: AppService }),
    JwtModule.register({ secret: process.env.JWT_SECRET }),
    ServeStaticModule.forRoot({
      rootPath: join(__dirname, '..', '..', '..', 'node_modules', 'swagger-ui-dist'),
      serveRoot: '/docs',
    }),
    MulterModule.register({ dest: './upload' }),
    AuthModule,
    MailModule,
    UsersModule,
    PerformanceModule,
  ],
  providers: [AppService, { provide: APP_GUARD, useClass: AuthGuard }, { provide: APP_GUARD, useClass: RolesGuard }],
})
export class AppModule {}
