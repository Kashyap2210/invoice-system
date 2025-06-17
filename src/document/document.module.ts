import { Module } from '@nestjs/common';
import { DocumentService } from './services/document.service';

@Module({
  providers: [DocumentService],
})
export class DocumentModule {}
