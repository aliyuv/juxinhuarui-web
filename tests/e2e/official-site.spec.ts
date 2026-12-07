/**
 * 端到端自动化测试（Playwright + 语义化 AI-Ready 定位器）
 * 覆盖核心用户路径：
 * 1. 首页结构与业务权重验证（B2B源头工厂优先于俏八妹招商加盟，且无旧站 ¥0.00 / IMG_0557 缺陷）
 * 2. B2B 供应链产品分类筛选与详情页留资闭环
 * 3. 俏八妹招商加盟预约表单提交闭环
 * 4. 联系我们 FAQ 手风琴交互
 * 5. 管理后台登录 -> 查看刚提交的真实线索 -> 更新状态 -> 清理测试数据
 */
import { expect, test } from '@playwright/test';

test.describe('聚鑫华睿官网全链路 E2E 测试', () => {
  test('首页应当正确展示新中式视觉、B2B 供应链核心权重及真实数据', async ({ page }) => {
    await page.goto('/');

    // 1. 验证主标题与 B2B 源头工厂核心定位
    await expect(page.getByRole('heading', { level: 1 })).toContainText('传统川味');
    await expect(page.getByText('源头工厂核心产品矩阵')).toBeVisible();
    await expect(page.getByText('寻味北纬31° · 古法五道工序')).toBeVisible();
    await expect(page.getByText('旗下自营标杆：俏八妹第三代地摊火锅')).toBeVisible();

    // 2. 验证 B2B 供应链模块在页面中的垂直位置高于招商加盟模块（权重优先）
    const supplyBox = await page.getByText('源头工厂核心产品矩阵').boundingBox();
    const brandBox = await page.getByText('旗下自营标杆：俏八妹第三代地摊火锅').boundingBox();
    expect(supplyBox).not.toBeNull();
    expect(brandBox).not.toBeNull();
    expect(supplyBox!.y).toBeLessThan(brandBox!.y);

    // 3. 验证已彻底消除原站 ¥0.00 错误电商文案，且前台页脚不暴露域名与管理后台链接
    await expect(page.getByText('¥ 0.00')).toHaveCount(0);
    await expect(page.locator('footer').getByText('管理后台')).toHaveCount(0);
    await expect(page.locator('footer').getByText('www.juxinhuarui.com')).toHaveCount(0);
  });

  test('供应链产品页应当支持分类筛选并进入详情页提交试样申请', async ({ page }) => {
    await page.goto('/products');

    await expect(page.getByText('聚鑫华睿 | 大师2号底料')).toBeVisible();
    await expect(page.getByText('IMG_0557')).toHaveCount(0);

    // 点击“清油底料”分类筛选
    await page.getByRole('tab', { name: '清油底料' }).click();
    await expect(page.getByText('聚鑫华睿 | 清油大师1号底料')).toBeVisible();
    await expect(page.getByText('聚鑫华睿 | 大师2号底料')).toHaveCount(0);

    // 进入详情页
    await page.getByRole('link', { name: '查看详细参数 →' }).first().click();
    await expect(page).toHaveURL(/\/products\/clear-oil-1-base/);

    // 提交 B2B 试样表单
    await page.getByPlaceholder('例如：张先生 / 李女士').fill('自动化测试B2B客户');
    await page.getByPlaceholder('请输入11位手机号').fill('13800138001');
    await page.getByPlaceholder('例如：某某连锁火锅 / 餐饮管理公司').fill('成都测试火锅供应链');
    await page.getByRole('button', { name: '提交申请，免费获取样品与报价' }).click();

    await expect(page.getByRole('status')).toContainText('提交成功');
  });

  test('招商加盟页预约表单与联系页 FAQ 交互正常', async ({ page }) => {
    await page.goto('/franchise');
    await expect(page.getByText('总部六大全链路开店扶持')).toBeVisible();

    await page.getByPlaceholder('例如：张先生 / 李女士').fill('自动化测试加盟商');
    await page.getByPlaceholder('请输入11位手机号').fill('13900139002');
    await page.getByPlaceholder('如：四川省').fill('甘肃省');
    await page.getByPlaceholder('如：成都市').fill('兰州市');
    await page.getByRole('button', { name: '提交加盟预约申请' }).click();
    await expect(page.getByRole('status')).toContainText('提交成功');

    // 验证联系我们页面 FAQ 手风琴
    await page.goto('/contact');
    const faqBtn = page.getByRole('button', { name: /没有加盟“俏八妹”/ });
    await faqBtn.click();
    await expect(page.getByText(/专属定制底料仅供应给俏八妹授权加盟商/)).toBeVisible();
  });

  test('管理后台登录、查看并清理刚刚提交的测试线索', async ({ page }) => {
    await page.goto('/admin');

    await page.getByPlaceholder('请输入后台密码').fill('jxhr2025!ChangeMe');
    await page.getByRole('button', { name: '安全登录后台' }).click();

    await expect(page.getByText('聚鑫华睿 · 内容与线索管理后台')).toBeVisible();
    await expect(page.getByRole('button', { name: /俏八妹门店/ })).toBeVisible();
    await expect(page.getByText('自动化测试B2B客户')).toBeVisible();
    await expect(page.getByText('自动化测试加盟商')).toBeVisible();

    // 更新状态并清理测试数据，保持数据库整洁
    await page.getByLabel('更新线索 自动化测试B2B客户 状态').selectOption('CONTACTED');
    await expect(page.getByRole('status')).toContainText('线索状态已更新');

    // 验证删除二次确认机制并清理测试数据，保持数据库整洁
    await page.getByLabel('删除线索 自动化测试B2B客户').click();
    await page.getByLabel('确认删除线索 自动化测试B2B客户').click();
    await page.getByLabel('删除线索 自动化测试加盟商').click();
    await page.getByLabel('确认删除线索 自动化测试加盟商').click();
    await expect(page.getByText('自动化测试B2B客户')).toHaveCount(0);
  });

  test('SEO sitemap.xml 与 robots.txt 应当正常输出', async ({ request }) => {
    const robots = await request.get('/robots.txt');
    expect(robots.status()).toBe(200);
    expect(await robots.text()).toContain('Disallow: /admin');

    const sitemap = await request.get('/sitemap.xml');
    expect(sitemap.status()).toBe(200);
    expect(await sitemap.text()).toContain('/products/master-2-base');
  });
});
