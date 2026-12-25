import {
  BadRequestException,
  Injectable,
} from '@nestjs/common';
import {
  type Nullable,
} from 'invoice-system-common';
import {
  ConfigService,
} from '@nestjs/config';
import {
  createClient,
  SupabaseClient,
} from '@supabase/supabase-js';

@Injectable()
export class SupabaseService {
  private supabase: SupabaseClient;
  private bucketName: string;
  private invoicesFolderName: string;
  private kycDocsFolderName: string;
  constructor(private readonly configService: ConfigService) {
    const bucketNameFromEnv = this.configService.get<string>(
      'SUPABASE_BUCKET_NAME',
    );
    const folderNameFromEnv = this.configService.get<string>(
      'SUPABASE_INVOICES_FOLDER_NAME',
    );
    const kycDocsfolderNameFromEnv = this.configService.get<string>(
      'SUPABASE_KYC_DOCS_FOLDER_NAME',
    );

    if (!bucketNameFromEnv || !folderNameFromEnv || !kycDocsfolderNameFromEnv) {
      throw new BadRequestException({
        key: 'foldername',
        message: `Cannot load enviornment variables. Please try again later.`,
      });
    }

    this.bucketName = bucketNameFromEnv;
    this.invoicesFolderName = folderNameFromEnv;
    this.kycDocsFolderName = kycDocsfolderNameFromEnv;

    this.supabase = createClient(
      this.configService.get<string>('SUPABASE_PROJECT_URL')!,
      this.configService.get<string>('SUPABASE_SERVICE_ROLE_KEY')!,
      {
        global: {
          fetch: async (...args: [RequestInfo, RequestInit?]) => {
            const res = await fetch(...args);
            // console.log('Request:', args);
            // console.log('Response status:', res.status);
            const body = await res.text();
            // console.log('Response body:', body);
            return new Response(body, res);
          },
        },
      },
    );
  }

  getClient() {
    return this.supabase;
  }

  get invoicesFolderPath(): string {
    return `${this.invoicesFolderName}/`;
  }

  async uploadInvoice(buffer: Buffer, fileName: string): Promise<string> {
    // console.log('Uploading file:', fileName);

    const { data: uploadData, error: uploadError } = await this.supabase.storage
      .from(this.bucketName)
      .upload(`${this.invoicesFolderName}/${fileName}`, buffer as any, {
        contentType: 'application/pdf',
        upsert: true,
      });

    if (uploadError) {
      console.error('Upload error:', uploadError);
      throw uploadError;
    }

    // console.log('Upload success:', uploadData);

    const { data: signedUrlData, error: urlError } = await this.supabase.storage
      // .from('invoice-system/invoices')
      .from(`${this.bucketName}/${this.invoicesFolderName}`)
      .createSignedUrl(fileName, 60 * 60);

    if (urlError) {
      console.error('Signed URL error:', urlError);
      throw urlError;
    }

    // console.log('Signed URL:', signedUrlData?.signedUrl);
    return signedUrlData.signedUrl;
  }

  async uploadKYCDocs(buffer: Buffer, fileName: string): Promise<string> {
    // console.log('Uploading file:', fileName);

    const { data: uploadData, error: uploadError } = await this.supabase.storage
      .from(this.bucketName)
      .upload(`${this.kycDocsFolderName}/${fileName}`, buffer as any, {
        contentType: 'application/pdf',
        upsert: true,
      });

    if (uploadError) {
      console.error('Upload error:', uploadError);
      throw uploadError;
    }

    // console.log('Upload success:', uploadData);

    const { data: signedUrlData, error: urlError } = await this.supabase.storage
      // .from('invoice-system/invoices')
      .from(`${this.bucketName}/${this.kycDocsFolderName}`)
      .createSignedUrl(fileName, 60 * 60);

    if (urlError) {
      console.error('Signed URL error:', urlError);
      throw urlError;
    }

    // console.log('Signed URL:', signedUrlData?.signedUrl);
    return signedUrlData.signedUrl;
  }

  async getSignedUrl(fileName: string, duration: number): Promise<string> {
    const { data: signedUrlData, error: urlError } = await this.supabase.storage
      .from(this.bucketName)
      .createSignedUrl(fileName, duration);

    let signedUrl: Nullable<string> = null;
    if (signedUrlData && signedUrlData.signedUrl) {
      signedUrl = signedUrlData.signedUrl;
    }
    return signedUrl ?? '';
  }

  async deleteExistingInvoice(fileName: string) {
    const { data, error } = await this.supabase.storage
      .from(this.bucketName)
      .remove([`${this.invoicesFolderName}/${fileName}`]);

    if (error) {
      console.log('error during file delete', error);
      throw new BadRequestException({
        key: `file.error`,
        message: error.message,
      });
    }
  }

  async deleteExistingKYCDocuments(fileName: string) {
    const { data, error } = await this.supabase.storage
      .from(this.bucketName)
      .remove([`${this.kycDocsFolderName}/${fileName}`]);

    if (error) {
      console.log('error during file delete', error);
      throw new BadRequestException({
        key: `file.error`,
        message: error.message,
      });
    }
  }
}
