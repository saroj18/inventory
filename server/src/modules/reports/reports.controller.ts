import { HTTP } from '../../constants/httpStatus.js';
import { ApiResponse, ZodApiError, asyncHandler } from '../../utils/index.js';
import { reportQuerySchema } from './report.validation.js';
import * as reportsService from './reports.service.js';

const adminDashboard = asyncHandler(async (req, res) => {
  const data = await reportsService.adminDashboard(req.auth!);

  res
    .status(HTTP.OK)
    .json(
      new ApiResponse(
        'Admin dashboard stats fetched successfully',
        HTTP.OK,
        data,
      ).toJSON(),
    );
});

const adminReport = asyncHandler(async (req, res) => {
  const data = await reportsService.adminReport(req.auth!);

  res
    .status(HTTP.OK)
    .json(new ApiResponse('Admin report fetched successfully', HTTP.OK, data));
});

const sales = asyncHandler(async (req, res) => {
  const parsed = reportQuerySchema.safeParse(req.query);

  if (!parsed.success) {
    throw new ZodApiError(parsed.error.issues);
  }

  const data = await reportsService.salesReport(parsed.data, req.auth!);

  res
    .status(HTTP.OK)
    .json(new ApiResponse('Sales report generated', HTTP.OK, data).toJSON());
});

const wholesalerDashboard = asyncHandler(async (req, res) => {
  const data = await reportsService.wholesalerDashboard(req.auth!);

  res
    .status(HTTP.OK)
    .json(
      new ApiResponse(
        'Wholesaler dashboard stats fetched successfully',
        HTTP.OK,
        data,
      ).toJSON(),
    );
});

const topProducts = asyncHandler(async (req, res) => {
  const parsed = reportQuerySchema.safeParse(req.query);

  if (!parsed.success) {
    throw new ZodApiError(parsed.error.issues);
  }

  const data = await reportsService.topProducts(parsed.data, req.auth!);

  res
    .status(HTTP.OK)
    .json(
      new ApiResponse('Top products report generated', HTTP.OK, data).toJSON(),
    );
});

export const reportsController = {
  sales,
  topProducts,
  adminDashboard,
  adminReport,
  wholesalerDashboard,
};
