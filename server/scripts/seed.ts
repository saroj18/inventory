import 'dotenv/config';
import { connectDatabase, disconnectDatabase } from '../src/config/database.js';
import { UserRole } from '../src/constants/roles.js';
import { CategoryModel } from '../src/modules/categories/category.model.js';
import { CustomerProfileModel } from '../src/modules/customers/customer.model.js';
import { InventoryModel } from '../src/modules/inventory/inventory.model.js';
import { ProductModel } from '../src/modules/products/product.model.js';
import { UserModel } from '../src/modules/users/user.model.js';
import { WholesalerProfileModel } from '../src/modules/wholesalers/wholesaler.model.js';
import { generateSlug } from '../src/utils/generateSlug.js';
import { hashPassword } from '../src/utils/password.js';
import { logger } from '../src/utils/logger.js';

async function seed(): Promise<void> {
  await connectDatabase();

  const password = await hashPassword(
    process.env.SEED_PASSWORD ?? 'Password123',
  );

  const adminEmail = process.env.SEED_ADMIN_EMAIL ?? 'admin@inventory.test';

  await UserModel.updateOne(
    { email: adminEmail },
    {
      $setOnInsert: {
        name: 'System Admin',
        email: adminEmail,
        password,
        role: UserRole.ADMIN,
        isActive: true,
      },
    },
    { upsert: true },
  );

  const wholesalerEmail =
    process.env.SEED_WHOLESALER_EMAIL ?? 'wholesaler@inventory.test';

  const wholesaler =
    (await UserModel.findOne({ email: wholesalerEmail }).exec()) ??
    (await UserModel.create({
      name: 'Sample Wholesaler',
      email: wholesalerEmail,
      password,
      role: UserRole.WHOLESALER,
      isActive: true,
      businessName: 'Sample Supply Co.',
    }));

  await WholesalerProfileModel.updateOne(
    { userId: wholesaler._id },
    {
      $setOnInsert: {
        businessName: 'Sample Supply Co.',
        businessType: 'Retail',
        isVerified: true,
      },
    },
    { upsert: true },
  );

  const customerEmail =
    process.env.SEED_CUSTOMER_EMAIL ?? 'customer@inventory.test';

  const customer =
    (await UserModel.findOne({ email: customerEmail }).exec()) ??
    (await UserModel.create({
      name: 'Sample Customer',
      email: customerEmail,
      password,
      role: UserRole.CUSTOMER,
      isActive: true,
    }));

  await CustomerProfileModel.updateOne(
    { userId: customer._id },
    { $setOnInsert: {} },
    { upsert: true },
  );

  const categoryNames = [
    'Electronics',
    'Home & Kitchen',
    'Office Supplies',
    'Outdoors',
  ];

  const categories = await Promise.all(
    categoryNames.map((name) =>
      CategoryModel.updateOne(
        { slug: generateSlug(name) },
        {
          $setOnInsert: {
            name,
            slug: generateSlug(name),
            description: `${name} products`,
            isActive: true,
          },
        },
        { upsert: true },
      ),
    ),
  );

  logger.info({ categoriesUpserted: categories.length }, 'Categories seeded');

  const electronics = await CategoryModel.findOne({
    slug: 'electronics',
  }).exec();

  const home = await CategoryModel.findOne({ slug: 'home-kitchen' }).exec();

  if (!electronics || !home) {
    throw new Error('Seed categories missing');
  }

  const sampleProducts = [
    {
      name: 'Wireless Mouse',
      price: 24.99,
      categoryId: electronics._id,
      sku: 'WM-001',
      quantity: 120,
      tags: ['computer', 'wireless'],
    },
    {
      name: 'USB-C Hub',
      price: 49.5,
      categoryId: electronics._id,
      sku: 'UH-002',
      quantity: 75,
      tags: ['computer', 'usb-c'],
    },
    {
      name: 'Ceramic Mug Set',
      price: 18.75,
      categoryId: home._id,
      sku: 'CM-003',
      quantity: 200,
      tags: ['kitchen', 'mug'],
    },
  ];

  for (const sample of sampleProducts) {
    const slug = generateSlug(sample.name);

    let product = await ProductModel.findOne({ slug }).exec();

    if (!product) {
      product = await ProductModel.create({
        name: sample.name,
        slug,
        description: `${sample.name} from Sample Supply Co.`,
        price: sample.price,
        categoryId: sample.categoryId,
        sku: sample.sku,
        tags: sample.tags,
        status: 'Active',
        createdBy: wholesaler._id,
      });
    }

    await InventoryModel.updateOne(
      { productId: product._id },
      {
        $setOnInsert: {
          wholesalerId: wholesaler._id,
          quantity: sample.quantity,
          reserved: 0,
          lowStockThreshold: 10,
          reorderPoint: 25,
        },
      },
      { upsert: true },
    );
  }

  logger.info('Seed completed');
}

seed()
  .catch((error: unknown) => {
    logger.error({ err: error }, 'Seed failed');

    process.exitCode = 1;
  })
  .finally(async () => {
    await disconnectDatabase();
  });
