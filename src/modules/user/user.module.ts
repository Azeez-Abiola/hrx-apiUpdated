import { Module } from '@nestjs/common';
import { getConnectionToken, MongooseModule } from '@nestjs/mongoose';
import { CallbackError, Connection } from 'mongoose';

import { User, UserSchema } from './schemas/user.schema';
import { UserService } from './user.service';
import { UserController } from './user.controller';

import { SessionHistoryModule } from '../session/session.module';
import { MailModule } from '../mail/mail.module';
import { CloudinaryModule } from '../cloudinary/cloudinary.module';
import { DepartmentModule } from '../department/department.module';

@Module({
  imports: [
    CloudinaryModule,
    DepartmentModule,
    MailModule,
    SessionHistoryModule,
    MongooseModule.forFeatureAsync([
      {
        name: User.name,
        useFactory: (userConnection: Connection) => {
          const schema = UserSchema;

          schema.pre('save', async function (next) {
            if (this.isNew) {
              try {
                const count = await userConnection.models.User.countDocuments();
                this.employeeId = 'ID-' + (count + 1).toString().padStart(6, '0');
              } catch (error) {
                next(<CallbackError>error);
              }
            }

            next();
          });

          return schema;
        },
        inject: [getConnectionToken()],
      },
    ]),
  ],
  controllers: [UserController],
  providers: [UserService],
  exports: [UserService],
})
export class UsersModule {}
