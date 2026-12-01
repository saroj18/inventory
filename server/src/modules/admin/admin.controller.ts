import { HTTP } from '../../constants/httpStatus.js';
import { ApiResponse, asyncHandler } from '../../utils/index.js';

import * as adminService from './admin.service.js';

const overview = asyncHandler(async (_req, res) => {
  const data = await adminService.getSystemOverview();

  res
    .status(HTTP.OK)
    .json(
      new ApiResponse(
        'System overview fetched successfully',
        HTTP.OK,
        data,
      ).toJSON(),
    );
});

export const adminController = { overview };
