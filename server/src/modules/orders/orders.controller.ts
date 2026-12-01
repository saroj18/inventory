import { HTTP } from '../../constants/httpStatus.js';
import { OrderStatus } from '../../constants/orderStatus.js';
import {
  ApiError,
  ApiResponse,
  ZodApiError,
  asyncHandler,
  getRequestMeta,
} from '../../utils/index.js';
import { checkoutSchema } from './cart.validation.js';
import {
  cancelOrderSchema,
  idempotencyKeySchema,
  orderIdParamSchema,
  orderQuerySchema,
  updateOrderStatusSchema,
} from './order.validation.js';
import * as ordersService from './orders.service.js';

const create = asyncHandler(async (req, res) => {
  const body = checkoutSchema.safeParse(req.body);

  if (!body.success) {
    throw new ZodApiError(body.error.issues);
  }

  const orders = await ordersService.createOrdersFromCart(
    req.auth!.userId,
    body.data,
  );

  res
    .status(HTTP.CREATED)
    .json(
      new ApiResponse(
        'Order placed successfully',
        HTTP.CREATED,
        orders,
      ).toJSON(),
    );
});

const checkout = asyncHandler(async (req, res) => {
  const body = checkoutSchema.safeParse(req.body);

  if (!body.success) {
    throw new ZodApiError(body.error.issues);
  }

  const orders = await ordersService.createOrdersFromCart(
    req.auth!.userId,
    body.data,
  );

  res
    .status(HTTP.CREATED)
    .json(
      new ApiResponse(
        'Order placed successfully',
        HTTP.CREATED,
        orders,
      ).toJSON(),
    );
});

const list = asyncHandler(async (req, res) => {
  const parsed = orderQuerySchema.safeParse(req.query);

  if (!parsed.success) {
    throw new ZodApiError(parsed.error.issues);
  }

  const result = await ordersService.listOrders(parsed.data, req.auth!);

  res
    .status(HTTP.OK)
    .json(
      new ApiResponse(
        'Orders fetched successfully',
        HTTP.OK,
        result.orders,
        result.meta,
      ).toJSON(),
    );
});

const stats = asyncHandler(async (req, res) => {
  const data = await ordersService.getOrderStats(req.auth!);

  res
    .status(HTTP.OK)
    .json(
      new ApiResponse(
        'Order stats fetched successfully',
        HTTP.OK,
        data,
      ).toJSON(),
    );
});

const getById = asyncHandler(async (req, res) => {
  const parsed = orderIdParamSchema.safeParse(req.params);

  if (!parsed.success) {
    throw new ZodApiError(parsed.error.issues);
  }

  const order = await ordersService.getOrderById(parsed.data.id, req.auth!);

  res
    .status(HTTP.OK)
    .json(
      new ApiResponse('Order fetched successfully', HTTP.OK, order).toJSON(),
    );
});

const timeline = asyncHandler(async (req, res) => {
  const parsed = orderIdParamSchema.safeParse(req.params);

  if (!parsed.success) {
    throw new ZodApiError(parsed.error.issues);
  }

  const entries = await ordersService.getOrderTimeline(
    parsed.data.id,
    req.auth!,
  );

  res
    .status(HTTP.OK)
    .json(
      new ApiResponse(
        'Order timeline fetched successfully',
        HTTP.OK,
        entries,
      ).toJSON(),
    );
});

const updateStatus = asyncHandler(async (req, res) => {
  const params = orderIdParamSchema.safeParse(req.params);

  const body = updateOrderStatusSchema.safeParse(req.body);

  if (!params.success) {
    throw new ZodApiError(params.error.issues);
  }

  if (!body.success) {
    throw new ZodApiError(body.error.issues);
  }

  const order = await ordersService.updateOrderStatus(
    params.data.id,
    body.data.status as OrderStatus,
    body.data.note,
    req.auth!,
  );

  res
    .status(HTTP.OK)
    .json(
      new ApiResponse(
        'Order status updated successfully',
        HTTP.OK,
        order,
      ).toJSON(),
    );
});

const cancel = asyncHandler(async (req, res) => {
  const params = orderIdParamSchema.safeParse(req.params);

  const body = cancelOrderSchema.safeParse(req.body);

  if (!params.success) {
    throw new ZodApiError(params.error.issues);
  }

  if (!body.success) {
    throw new ZodApiError(body.error.issues);
  }

  const order = await ordersService.cancelOrder(
    params.data.id,
    body.data.reason,
    req.auth!,
  );

  res
    .status(HTTP.OK)
    .json(
      new ApiResponse('Order cancelled successfully', HTTP.OK, order).toJSON(),
    );
});

export const ordersController = {
  checkout,
  create,
  list,
  stats,
  getById,
  timeline,
  updateStatus,
  cancel,
};
