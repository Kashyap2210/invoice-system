import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createClient, SupabaseClient } from '@supabase/supabase-js';

@Injectable()
export class SupabaseService {
  private supabase: SupabaseClient;
  constructor(private readonly configService: ConfigService) {
    this.supabase = createClient(
      this.configService.get<string>('SUPABASE_PROJECT_URL')!,
      this.configService.get<string>('SUPABASE_SERVICE_ROLE_KEY')!,
      {
        global: {
          fetch: async (...args: [RequestInfo, RequestInit?]) => {
            const res = await fetch(...args);
            console.log('Request:', args);
            console.log('Response status:', res.status);
            const body = await res.text();
            console.log('Response body:', body);
            return new Response(body, res);
          },
        },
      },
    );
  }

  getClient() {
    return this.supabase;
  }

  async uploadInvoice(buffer: Buffer, fileName: string): Promise<string> {
    console.log('Uploading file:', fileName);

    const { data: uploadData, error: uploadError } = await this.supabase.storage
      .from('invoice-system')
      .upload(`invoices/${fileName}`, buffer as any, {
        contentType: 'application/pdf',
        upsert: true,
      });

    if (uploadError) {
      console.error('Upload error:', uploadError);
      throw uploadError;
    }

    console.log('Upload success:', uploadData);

    const { data: signedUrlData, error: urlError } = await this.supabase.storage
      .from('invoice-system/invoices')
      .createSignedUrl(fileName, 60 * 60);

    if (urlError) {
      console.error('Signed URL error:', urlError);
      throw urlError;
    }

    console.log('Signed URL:', signedUrlData?.signedUrl);
    return signedUrlData.signedUrl;
  }

  async getSignedUrl(fileName: string, duration: number): Promise<string> {
    const { data: signedUrlData, error: urlError } = await this.supabase.storage
      .from('invoice-system/invoices')
      .createSignedUrl(fileName, duration);

    if (urlError) {
      throw urlError;
    }

    let signedUrl: string | null = null;
    if (signedUrlData && signedUrlData.signedUrl) {
      signedUrl = signedUrlData.signedUrl;
    }
    return signedUrl ?? '';
  }
}
