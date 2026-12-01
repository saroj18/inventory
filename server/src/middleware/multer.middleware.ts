import multer from 'multer';
import { config } from '../config/env.js';
import { HTTP } from '../constants/httpStatus.js';
import { ApiError } from '../utils/ApiError.js';

const storage = multer.memoryStorage();

const imageFileFilter: multer.Options['fileFilter'] = (
  _req,
  file,
  callback,
) => {
  if (!file.mimetype.startsWith('image/')) {
    callback(new ApiError('Only image files are allowed', HTTP.BAD_REQUEST));

    return;
  }

  callback(null, true);
};

export const upload = multer({
  storage,
  limits: {
    fileSize: config.upload.maxSizeMb * 1024 * 1024,
    files: config.upload.maxFiles,
    fields: 20,
  },
  fileFilter: imageFileFilter,
});
