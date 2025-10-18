import { BadRequestException } from '@nestjs/common';

export const fileMimeTypeFilter = (req, file, callback) => {
  if (file.mimetype !== 'application/pdf') {
    return callback(
      new BadRequestException(`${file.fieldname} must be a PDF`),
      false,
    );
  }
  callback(null, true);
};
