import { Module } from '@nestjs/common';
import { DocumentService } from './services/document.service';
import { SupabaseService } from './services/supabase.service';
import { SharedModule } from '@src/shared/shared.module';

@Module({
  providers: [DocumentService, SupabaseService, SharedModule],
  exports: [DocumentService, SupabaseService],
})
export class DocumentModule {}
