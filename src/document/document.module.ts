import { Module } from '@nestjs/common';
import { DocumentService } from './services/document.service';
import { SupabaseService } from './services/supabase.service';

@Module({
  providers: [DocumentService, SupabaseService],
  exports: [DocumentService, SupabaseService],
})
export class DocumentModule {}
