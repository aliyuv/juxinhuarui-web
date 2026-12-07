/**
 * 数据库初始化种子脚本
 * 将爬取并优化后的聚鑫华睿真实业务数据（B2B产品、优化后的行业新闻、俏八妹门店）写入数据库。
 * 支持重复执行（使用 upsert 避免重复插入）。
 */
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const INITIAL_PRODUCTS = [
  {
    slug: 'master-2-base',
    name: '聚鑫华睿 | 大师2号底料',
    category: '牛油底料',
    subtitle: '酶解牛油工艺 · 久煮不浑汤 · 连锁火锅店复购核心款',
    description:
      '传承川渝古法“选、配、炒、煨、沉”五道工序，精选优质酶解牛油搭配贵州/河南复合辣椒与汉源花椒，经数智化温控炒制而成。脂香浓郁、辣而不燥、回味悠长，专为中大型连锁火锅及特色地摊火锅打造高标准化锅底解决方案。',
    specs: '500g/袋 · 2.5kg/袋（支持餐饮连锁定制克重与包装）',
    moq: '免费申请试样 · 支持 OEM/ODM 贴牌定制',
    flavorProfile: '麻辣醇厚 · 牛油留香 · 标准化出品',
    imageUrl: '/images/products/master-2-base.webp',
    featured: true,
    sortOrder: 1,
  },
  {
    slug: 'master-2-oil',
    name: '聚鑫华睿 | 大师2号红油',
    category: '专用红油',
    subtitle: '红亮透彻 · 增香提色 · 锁住正宗川渝锅气',
    description:
      '采用分段温控浸提工艺萃取天然辣椒红素与复合香辛料精华，油色红亮不发黑，香味穿透力强。与大师2号底料黄金配比使用，可显著提升锅底视觉诱惑力与持久香气，降低门店后厨炒料人力成本。',
    specs: '2kg/桶 · 5kg/桶 · 20kg/箱（餐饮商用装）',
    moq: '免费申请试样 · 支持按门店风味微调辣度',
    flavorProfile: '色泽红亮 · 复合脂香 · 提味增鲜',
    imageUrl: '/images/products/master-2-oil.webp',
    featured: true,
    sortOrder: 2,
  },
  {
    slug: 'clear-oil-1-base',
    name: '聚鑫华睿 | 清油大师1号底料',
    category: '清油底料',
    subtitle: '纯正菜籽清油 · 清爽不腻口 · 适配年轻消费群体',
    description:
      '精选非转基因优质菜籽油为基底，结合青红双椒与十余种天然草本香辛料慢火炒制。口感清爽利落、麻味清冽持久、吃完不沾衣不腻口，广泛适用于清油火锅、串串香、冒菜及轻餐饮麻辣锅底场景。',
    specs: '500g/袋 · 2kg/袋（支持定制小包装）',
    moq: '免费申请试样 · 支持 OEM/ODM 贴牌定制',
    flavorProfile: '清香爽辣 · 鲜麻回甘 · 不腻不糊锅',
    imageUrl: '/images/products/clear-oil-1-base.webp',
    featured: true,
    sortOrder: 3,
  },
  {
    slug: 'clear-oil-1-oil',
    name: '聚鑫华睿 | 清油大师1号红油',
    category: '专用红油',
    subtitle: '清油黄金搭档 · 持久飘香 · 稳定出品风味',
    description:
      '专为清油火锅及串串品牌配套研发的专用增香红油。冷热皆香，入锅即散发浓郁花椒与辣椒鲜香，有效解决传统清油锅底后段香味衰减的痛点，保障全国连锁门店千店一味。',
    specs: '2kg/桶 · 5kg/桶（支持吨桶/定制规格）',
    moq: '免费申请试样 · 支持柔性定制生产',
    flavorProfile: '鲜香透亮 · 清爽不腻 · 留香持久',
    imageUrl: '/images/products/clear-oil-1-oil.webp',
    featured: false,
    sortOrder: 4,
  },
  {
    slug: 'seasoning-powder-2',
    name: '聚鑫华睿 | 专用调味粉2号',
    category: '调味粉',
    subtitle: '一料定味 · 精准控本 · 赋能门店去厨师化',
    description:
      '由聚鑫华睿研发中心针对火锅汤底提鲜、底味平衡专门配比的复合调味粉。溶解迅速、批次风味高度一致，可帮助餐饮门店实现“零基础3分钟标准出锅”，大幅提升高峰期翻台效率。',
    specs: '1kg/袋 × 10袋/箱',
    moq: '免费申请试样 · 支持定制专属风味配方',
    flavorProfile: '鲜香提味 · 平衡底味 · 极速溶解',
    imageUrl: '/images/products/seasoning-powder-2.webp',
    featured: false,
    sortOrder: 5,
  },
  {
    slug: 'tomato-base',
    name: '聚鑫华睿 | 番茄底料',
    category: '特色锅底',
    subtitle: '新疆阳光番茄 · 酸甜浓醇 · 老人小孩必点鸳鸯锅',
    description:
      '甄选北纬阳光产区熟透番茄，高比例原果熬制，不添加多余香精色素。汤色红润自然，酸甜开胃、果香浓郁，既是鸳鸯锅不可或缺的经典搭档，也可直接作为番茄有料锅核心基底。',
    specs: '500g/袋 · 1kg/袋（支持餐饮连锁定制）',
    moq: '免费申请试样 · 支持 OEM/ODM 贴牌定制',
    flavorProfile: '酸甜浓醇 · 番茄原香 · 老少皆宜',
    imageUrl: '/images/products/tomato-base.webp',
    featured: true,
    sortOrder: 6,
  },
];

// 将原站偏离主业的通用新闻重写为贴合「聚鑫华睿源头供应链 + 俏八妹地摊火锅」的真实行业内容
const INITIAL_NEWS = [
  {
    slug: 'standardized-hotpot-supply-chain-2025',
    title: '聚鑫华睿：以“四大稳定系统”重塑川渝火锅底料标准化供应链',
    category: '供应链技术',
    summary:
      '从原料溯源到数智化温控炒制，聚鑫华睿围绕品控、生产、服务、管理四大稳定系统，助力全国餐饮连锁品牌实现“千店一味”的高效扩张。',
    content:
      '在餐饮连锁化率持续攀升的当下，决定火锅品牌能否跨区域复制的核心命脉，正是后端调味与食材供应链的稳定性。\n\n四川聚鑫华睿食品有限公司扎根成都，依托20余年餐饮行业实战经验，系统搭建了“稳定品控、稳定生产、稳定服务、稳定管理”四大核心体系。通过全链路数字化炒制设备与专属风味品测库，将传统老师傅的“选、配、炒、煨、沉”五道古法工序转化为可精准复现的数据参数。\n\n无论是单店特色餐饮还是百店规模连锁，聚鑫华睿均可提供从风味研发、小批量试样到 OEM/ODM 柔性定制的一站式交付服务，真正让餐饮老板省心控本、专注前台增长。',
    coverImage: '/images/news/news-1.webp',
    publishedAt: new Date('2025-09-05T09:00:00Z'),
  },
  {
    slug: 'enzymatic-beef-tallow-innovation',
    title: '深耕核心工艺：酶解牛油底料为何成为新一代火锅门店复购密码？',
    category: '供应链技术',
    summary:
      '解析聚鑫华睿“大师2号”系列背后的酶解牛油技术——如何在保留醇厚牛油脂香的同时，做到久煮不糊锅、吃完不腻口。',
    content:
      '传统老火锅虽然牛油味重，但往往面临久煮发苦、糊锅、油烟厚重等问题。聚鑫华睿研发团队历时多年打磨的酶解牛油底料工艺，成为破解这一痛点的关键。\n\n通过科学控制牛油酶解温度与时间，使牛油中的风味前体物质充分释放，不仅香气层次更立体、挂味能力更强，而且油汤清亮持久，显著提升了食客的用餐舒适度。\n\n目前，聚鑫华睿“大师2号”牛油底料与“清油大师1号”系列已服务众多知名餐饮伙伴，支持免费寄样与针对区域口味的个性化微调。',
    coverImage: '/images/news/news-2.webp',
    publishedAt: new Date('2025-08-22T10:00:00Z'),
  },
  {
    slug: 'qiaobamei-third-gen-street-hotpot',
    title: '从供应链到自营标杆：揭秘“俏八妹第三代地摊火锅”的爆火逻辑',
    category: '品牌动态',
    summary:
      '3元、6元、9元透明定价 + 山野露营松弛氛围 + 源头工厂底料直供，看聚鑫华睿如何用自营样板品牌反哺全国加盟商。',
    content:
      '好供应链不仅要懂生产，更要懂一线门店的真实经营。聚鑫华睿旗下自主打造的“俏八妹第三代地摊火锅”，正是将源头工厂成本优势与当下高质价比消费趋势完美结合的典范。\n\n不同于传统地摊火锅环境简陋、品控参差不齐的痛点，俏八妹以“六种招牌锅底 + 六种经典有料锅 + 百种新鲜菜品”为核心，融合山野露营式社交空间与3元/6元/9元亲民透明定价，让食客以人均几十元的消费享受高品质川味火锅。\n\n依托兰州西站旗舰店、白银中心街店、苹果街店、靖远店、景泰店等多家门店的成功验证，俏八妹已形成一套可快速复制的整店输出模型。',
    coverImage: '/images/news/news-3.webp',
    publishedAt: new Date('2025-08-10T11:00:00Z'),
  },
  {
    slug: 'oem-odm-customization-guide',
    title: '餐饮品牌如何选择靠谱的火锅底料 OEM/ODM 代工厂？看这四个维度',
    category: '行业洞察',
    summary:
      '避开贴牌代工常见坑点：从研发定制能力、风味稳定性、起订灵活度与配套服务四个维度，教您选对源头合作工厂。',
    content:
      '对于正在扩张期的火锅、串串、干锅及冒菜品牌而言，自建中央厨房投入重、周期长，选择专业的源头底料定制企业成为性价比最高的路径。\n\n1. 看研发与风味还原力：是否具备专业研发厨师团队与品测实验室，能否精准复刻或升级您的招牌口味。\n2. 看品控与数字化产线：原料批次是否可追溯，炒制温控是否自动化，确保跨季节出品稳定。\n3. 看柔性起订与保密机制：能否配合品牌成长期灵活排产，并严格执行专属配方保密协议。\n4. 看综合配套能力：除底料外，是否能一站式配套红油、蘸料、调味粉及核心食材。\n\n聚鑫华睿专注火锅配套定制、生产、研发、服务一体化，欢迎全国餐饮伙伴预约寄样与实地考察。',
    coverImage: '/images/news/news-4.webp',
    publishedAt: new Date('2025-07-28T09:30:00Z'),
  },
];

const INITIAL_STORES = [
  {
    name: '兰州西站旗舰店',
    city: '甘肃 · 兰州',
    address: '兰州市西站核心商圈 · 品牌形象标杆旗舰店',
    badge: '旗舰店',
    imageUrl: '/images/stores/lanzhou-west.webp',
    sortOrder: 1,
  },
  {
    name: '白银中心街店',
    city: '甘肃 · 白银',
    address: '白银市中心街人气商圈 · 本地口碑常青店',
    badge: '人气门店',
    imageUrl: '/images/stores/baiyin-center.webp',
    sortOrder: 2,
  },
  {
    name: '白银苹果街店',
    city: '甘肃 · 白银',
    address: '白银市苹果街美食街区 · 露营风社交打卡店',
    badge: '口碑推荐',
    imageUrl: '/images/stores/baiyin-apple.webp',
    sortOrder: 3,
  },
  {
    name: '靖远店',
    city: '甘肃 · 白银靖远',
    address: '靖远县核心地段 · 区域高复购标杆店',
    badge: '区域标杆',
    imageUrl: '/images/stores/jingyuan.webp',
    sortOrder: 4,
  },
];

async function main() {
  console.log('开始初始化聚鑫华睿官网数据库...');

  // 仅当对应数据表为空时写入默认数据，防止容器重启覆盖管理员在后台的修改或误恢复已删除条目
  const existingProducts = await prisma.product.count();
  if (existingProducts === 0) {
    await prisma.product.createMany({ data: INITIAL_PRODUCTS });
    console.log(`已写入 ${INITIAL_PRODUCTS.length} 条默认供应链产品。`);
  }

  const existingNews = await prisma.newsArticle.count();
  if (existingNews === 0) {
    await prisma.newsArticle.createMany({ data: INITIAL_NEWS });
    console.log(`已写入 ${INITIAL_NEWS.length} 条默认新闻动态。`);
  }

  const existingStores = await prisma.store.count();
  if (existingStores === 0) {
    await prisma.store.createMany({ data: INITIAL_STORES });
    console.log(`已写入 ${INITIAL_STORES.length} 条默认俏八妹门店。`);
  }

  // 初始化默认超级管理员与编辑员账号（采用 scrypt 不可逆哈希存储）
  const existingUsers = await prisma.adminUser.count();
  if (existingUsers === 0) {
    const { hashPassword } = await import('../src/lib/password');
    await prisma.adminUser.createMany({
      data: [
        {
          username: process.env.ADMIN_USERNAME?.trim() || 'admin',
          displayName: '超级管理员',
          role: 'SUPER_ADMIN',
          passwordHash: hashPassword(process.env.ADMIN_PASSWORD || 'jxhr2025!ChangeMe'),
        },
        {
          username: 'editor',
          displayName: '内容编辑员',
          role: 'EDITOR',
          passwordHash: hashPassword(process.env.EDITOR_PASSWORD || 'Editor2025!Pass'),
        },
      ],
    });
    console.log('已初始化默认超级管理员（admin）与编辑员（editor）账号。');
  }

  console.log('数据库初始化完成！已写入产品、新闻与门店数据。');
}

main()
  .catch((err) => {
    console.error('数据库初始化失败:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
