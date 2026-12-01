import { HTTP } from '../../constants/httpStatus.js';
import { ApiResponse, asyncHandler } from '../../utils/index.js';
import * as healthService from './health.service.js';

const health = asyncHandler(async (_req, res) => {
  const data = await healthService.getHealth();

  res
    .status(HTTP.OK)
    .json(
      new ApiResponse(
        'Service health fetched successfully',
        HTTP.OK,
        data,
      ).toJSON(),
    );
});

const live = asyncHandler(async (_req, res) => {
  const data = healthService.getLiveness();

  res
    .status(HTTP.OK)
    .json(new ApiResponse('Service is live', HTTP.OK, data).toJSON());
});

export const healthController = { health, live };
