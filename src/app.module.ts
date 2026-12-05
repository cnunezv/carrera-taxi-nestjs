import { Module } from '@nestjs/common';
import { DatabaseInitializer } from './infrastructure/adapters/out/persistence/mysql/config/database-initializer';
import { ApplicationModule } from './infrastructure/config/application.module';
import { RestModule } from './infrastructure/config/rest.module';

@Module({
  imports: [ApplicationModule, RestModule],
  providers: [DatabaseInitializer],
})
export class AppModule {}
