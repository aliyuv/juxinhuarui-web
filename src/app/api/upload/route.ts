/**
 * 管理员图片上传接口 POST /api/upload
 * 将上传的图片存入持久化目录（DATA_DIR/uploads，Docker 下位于独立命名卷 /app/data/uploads），
 * 返回可直接在前端 <img> 使用的 URL：/api/uploads/<filename>
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { authService } from '@/services/auth.service';

const ALLOWED_TYPES: Record<string, string> = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif',
};

const MAX_BYTES = 5 * 1024 * 1024; // 单张最大 5MB

export async function POST(req: NextRequest) {
  const admin = await authService.requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: '未授权操作，请先登录后台' }, { status: 401 });
  }

  if (process.env.VERCEL === '1') {
    return NextResponse.json(
      { error: 'Vercel 无服务器环境不支持本地磁盘上传，请直接粘贴图片外链 URL（或在云服务器部署使用本地上传）' },
      { status: 400 }
    );
  }

  try {
    const formData = await req.formData();
    const file = formData.get('file');
    if (!(file instanceof File)) {
      return NextResponse.json({ error: '请选择要上传的图片文件' }, { status: 400 });
    }

    const ext = ALLOWED_TYPES[file.type];
    if (!ext) {
      return NextResponse.json(
        { error: '仅支持 JPG、PNG、WebP、GIF 格式图片' },
        { status: 400 }
      );
    }

    if (file.size > MAX_BYTES) {
      return NextResponse.json({ error: '单张图片大小不能超过 5MB' }, { status: 400 });
    }

    const dataDir = process.env.DATA_DIR || path.join(process.cwd(), 'data');
    const uploadsDir = path.join(dataDir, 'uploads');
    await fs.mkdir(uploadsDir, { recursive: true });

    const filename = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`;
    const buffer = Buffer.from(await file.arrayBuffer());
    await fs.writeFile(path.join(uploadsDir, filename), buffer);

    return NextResponse.json({ url: `/api/uploads/${filename}` }, { status: 201 });
  } catch (err) {
    console.error('[UploadAPI] 图片上传失败:', err);
    return NextResponse.json({ error: '图片上传失败，请重试' }, { status: 500 });
  }
}
