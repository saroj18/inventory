import { randomUUID } from 'node:crypto';
import { mkdir, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';

const uploadDirectory = path.join(process.cwd(), 'uploads');

export async function saveUploadedImages(
  files?: Express.Multer.File[],
): Promise<string[]> {
  if (!files || files.length === 0) {
    return [];
  }

  await mkdir(uploadDirectory, { recursive: true });

  const urls: string[] = [];

  for (const file of files) {
    const extension =
      path
        .extname(file.originalname)
        .replace(/[^a-zA-Z0-9.]/g, '')
        .slice(0, 8) || '.img';

    const filename = `${randomUUID()}${extension}`;

    await writeFile(path.join(uploadDirectory, filename), file.buffer);

    urls.push(`/uploads/${filename}`);
  }

  return urls;
}

export async function deleteUploadedImages(urls: string[]): Promise<void> {
  await Promise.all(
    urls.map(async (url) => {
      const filename = path.basename(url);

      if (!filename) {
        return;
      }

      try {
        await unlink(path.join(uploadDirectory, filename));
      } catch {
        return;
      }
    }),
  );
}
