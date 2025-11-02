import { Injectable } from '@nestjs/common';
import * as fs from 'fs/promises';
import * as Handlebars from 'handlebars';
import * as path from 'path';
import * as puppeteer from 'puppeteer';

@Injectable()
export class DocumentService {
  async generatePdfDocument(data: any, templateName: string): Promise<Buffer> {
    const templatePath = path.join(__dirname, '..', 'templates', templateName);

    const templateHtml = await fs.readFile(templatePath, 'utf8');

    const template = Handlebars.compile(templateHtml);
    const htmlContent = template(data);

    const browser = await puppeteer.launch({
      headless: true,
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-gpu',
      ],
    });
    const page = await browser.newPage();
    await page.setDefaultNavigationTimeout(0);
    await page.setDefaultTimeout(0);
    await page.setContent(htmlContent, { waitUntil: 'domcontentloaded' });

    const pdfBuffer = await page.pdf({
      format: 'A4',
      printBackground: true,
    });

    await browser.close();
    return Buffer.from(pdfBuffer);
  }
}
