import { Module } from '@nestjs/common';
import { DocumentService } from './services/document.service';
import { SupabaseService } from './services/supabase.service';

@Module({
  providers: [DocumentService, SupabaseService],
})
export class DocumentModule {}
