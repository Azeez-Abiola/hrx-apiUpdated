import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { CacheModule } from '@nestjs/cache-manager';
import { ConfigModule } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { JwtModule } from '@nestjs/jwt';
import { MulterModule } from '@nestjs/platform-express';
import { ServeStaticModule, ServeStaticModuleOptions } from '@nestjs/serve-static';
import { join } from 'path';

import { AuthGuard } from '../auth/guards/auth.guard';
import { RolesGuard } from '../auth/guards/role.guard';
import { AppService } from './app.service';

import { AuthModule } from '../auth/auth.module';
import { UsersModule } from '../user/user.module';
import { PerformanceModule } from '../performance/performance.module';
import { MailModule } from '../mail/mail.module';
import { DepartmentModule } from '../department/department.module';
import { LeaveModule } from '../leave/leave.module';

const staticPaths: ServeStaticModuleOptions[] = [
  {
    rootPath: join(process.cwd(), 'node_modules', 'swagger-ui-dist'),
    serveRoot: '/docs',
  },
  {
    rootPath: join(process.cwd(), 'public'),
    serveRoot: '/public',
    exclude: ['/api*'],
  },
];

@Module({
  imports: [
    CacheModule.register(),
    ConfigModule.forRoot({ isGlobal: true }),
    MongooseModule.forRootAsync({ useClass: AppService }),
    JwtModule.register({ secret: process.env.JWT_SECRET }),
    ServeStaticModule.forRoot(...staticPaths),
    MulterModule.register({ dest: './upload' }),
    AuthModule,
    DepartmentModule,
    LeaveModule,
    MailModule,
    UsersModule,
    PerformanceModule,
  ],
  providers: [AppService, { provide: APP_GUARD, useClass: AuthGuard }, { provide: APP_GUARD, useClass: RolesGuard }],
})
export class AppModule {}
