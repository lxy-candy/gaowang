/**
 * 姓名：刘馨月 | 学号：24001011127 |
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：烘焙产品数据访问层（前台查询 + 后台管理 + 分类统计）
 */
const liuDbPool = require('../config/liu_db');

const LIU_PRODUCT_SELECT = `
  SELECT p.id, p.name, p.cover_img, p.price, p.category_id,
         c.cat_name AS category_name, p.material, p.bake_temp, p.description,
         p.is_new, DATE_FORMAT(p.create_time, '%Y-%m-%d %H:%i:%s') AS create_time
  FROM liu_product p
  LEFT JOIN liu_category c ON p.category_id = c.id`;

/**
 * 把数据库行转换成前端使用的产品对象
 */
function liuFormatProduct(liuRow) {
  if (!liuRow) {
    return null;
  }
  return {
    id: liuRow.id,
    name: liuRow.name,
    cover_img: liuRow.cover_img,
    price: Number(liuRow.price),
    category_id: liuRow.category_id,
    category_name: liuRow.category_name || '',
    material: liuRow.material || '',
    bake_temp: liuRow.bake_temp || '',
    description: liuRow.description || '',
    is_new: Number(liuRow.is_new),
    create_time: liuRow.create_time
  };
}

/**
 * 分页查询产品列表，categoryId 为空表示全部，按 id 倒序
 */
async function liuFindProducts(options) {
  const liuCategoryId = options.categoryId;
  const liuWhere = [];
  const liuParams = [];

  if (liuCategoryId) {
    liuWhere.push('p.category_id = ?');
    liuParams.push(liuCategoryId);
  }

  const liuWhereSql = liuWhere.length ? ' WHERE ' + liuWhere.join(' AND ') : '';

  const [liuCountRows] = await liuDbPool.query(
    'SELECT COUNT(*) AS total FROM liu_product p' + liuWhereSql,
    liuParams
  );
  const [liuRows] = await liuDbPool.query(
    LIU_PRODUCT_SELECT + liuWhereSql + ' ORDER BY p.id DESC LIMIT ? OFFSET ?',
    liuParams.concat([options.size, options.offset])
  );

  return {
    total: Number(liuCountRows[0].total),
    list: liuRows.map(liuFormatProduct)
  };
}

/**
 * 按 id 查询产品详情
 */
async function liuFindProductById(liuId) {
  const [liuRows] = await liuDbPool.query(
    LIU_PRODUCT_SELECT + ' WHERE p.id = ? LIMIT 1',
    [liuId]
  );
  return liuRows.length ? liuFormatProduct(liuRows[0]) : null;
}

/**
 * 关键词模糊搜索（名称 / 原料 / 描述）
 */
async function liuSearchProducts(options) {
  const liuLike = '%' + options.kw + '%';
  const liuWhereSql = ' WHERE (p.name LIKE ? OR p.material LIKE ? OR p.description LIKE ?)';
  const liuWhereParams = [liuLike, liuLike, liuLike];

  const [liuCountRows] = await liuDbPool.query(
    'SELECT COUNT(*) AS total FROM liu_product p' + liuWhereSql,
    liuWhereParams
  );
  const [liuRows] = await liuDbPool.query(
    LIU_PRODUCT_SELECT + liuWhereSql + ' ORDER BY p.id DESC LIMIT ? OFFSET ?',
    liuWhereParams.concat([options.size, options.offset])
  );

  return {
    total: Number(liuCountRows[0].total),
    list: liuRows.map(liuFormatProduct)
  };
}

/**
 * 后台分页查询产品，kw 只匹配产品名称
 */
async function liuAdminFindProducts(options) {
  const liuWhere = [];
  const liuParams = [];

  if (options.kw) {
    liuWhere.push('p.name LIKE ?');
    liuParams.push('%' + options.kw + '%');
  }

  const liuWhereSql = liuWhere.length ? ' WHERE ' + liuWhere.join(' AND ') : '';

  const [liuCountRows] = await liuDbPool.query(
    'SELECT COUNT(*) AS total FROM liu_product p' + liuWhereSql,
    liuParams
  );
  const [liuRows] = await liuDbPool.query(
    LIU_PRODUCT_SELECT + liuWhereSql + ' ORDER BY p.id DESC LIMIT ? OFFSET ?',
    liuParams.concat([options.size, options.offset])
  );

  return {
    total: Number(liuCountRows[0].total),
    list: liuRows.map(liuFormatProduct)
  };
}

/**
 * 新增产品，返回新产品 id
 */
async function liuInsertProduct(liuData) {
  const [liuResult] = await liuDbPool.query(
    `INSERT INTO liu_product
       (name, cover_img, price, category_id, material, bake_temp, description, is_new)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      liuData.name,
      liuData.cover_img,
      liuData.price,
      liuData.category_id,
      liuData.material,
      liuData.bake_temp,
      liuData.description,
      liuData.is_new
    ]
  );
  return liuResult.insertId;
}

/**
 * 更新产品，只更新传入的字段，返回受影响行数
 */
async function liuUpdateProduct(liuId, liuData) {
  const liuFieldMap = {
    name: 'name',
    cover_img: 'cover_img',
    price: 'price',
    category_id: 'category_id',
    material: 'material',
    bake_temp: 'bake_temp',
    description: 'description',
    is_new: 'is_new'
  };
  const liuSet = [];
  const liuParams = [];

  Object.keys(liuFieldMap).forEach(function (liuKey) {
    if (liuData[liuKey] !== undefined) {
      liuSet.push(liuFieldMap[liuKey] + ' = ?');
      liuParams.push(liuData[liuKey]);
    }
  });

  if (!liuSet.length) {
    return 0;
  }

  liuParams.push(liuId);
  const [liuResult] = await liuDbPool.query(
    'UPDATE liu_product SET ' + liuSet.join(', ') + ' WHERE id = ?',
    liuParams
  );
  return liuResult.affectedRows;
}

/**
 * 删除产品，返回受影响行数
 */
async function liuDeleteProduct(liuId) {
  const [liuResult] = await liuDbPool.query(
    'DELETE FROM liu_product WHERE id = ?',
    [liuId]
  );
  return liuResult.affectedRows;
}

/**
 * 统计各分类下的产品数量（含 0 的分类，按 sort 升序）
 */
async function liuCountProductsByCategory() {
  const [liuRows] = await liuDbPool.query(
    `SELECT c.cat_name AS name, COUNT(p.id) AS value
     FROM liu_category c
     LEFT JOIN liu_product p ON p.category_id = c.id
     GROUP BY c.id, c.cat_name, c.sort
     ORDER BY c.sort ASC, c.id ASC`
  );
  return liuRows.map(function (liuRow) {
    return { name: liuRow.name, value: Number(liuRow.value) };
  });
}

module.exports = {
  liuFindProducts,
  liuFindProductById,
  liuSearchProducts,
  liuAdminFindProducts,
  liuInsertProduct,
  liuUpdateProduct,
  liuDeleteProduct,
  liuCountProductsByCategory
};
