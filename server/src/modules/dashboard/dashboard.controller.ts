import { HTTP } from '../../constants/httpStatus.js';
import { ApiResponse, asyncHandler } from '../../utils/index.js';
import * as dashboardService from './dashboard.service.js';

const get = asyncHandler(async (req, res) => {
  const data = await dashboardService.getDashboard(req.auth!);

  res
    .status(HTTP.OK)
    .json(
      new ApiResponse('Dashboard fetched successfully', HTTP.OK, data).toJSON(),
    );
});

export const dashboardController = { get };
