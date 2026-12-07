/**
 * 产品列表与管理接口 /api/products
 */
import { NextRequest, NextResponse } from 'next/server';
import { authService } from '@/services/auth.service';
import { productService } from '@/services/product.service';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const category = searchParams.get('category') || undefined;
  const products = await productService.listProducts({ category });
  return NextResponse.json({ data: products });
}

export async function POST(req: NextRequest) {
  const admin = await authService.requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: '未授权操作' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const result = await productService.createProduct(body);
    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: result.status });
    }
    return NextResponse.json({ data: result.data }, { status: 201 });
  } catch {
    return NextResponse.json({ error: '请求体 JSON 格式错误' }, { status: 400 });
  }
}
