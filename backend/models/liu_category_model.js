/**
 * 姓名：刘馨月 | 学号：24001011127 |
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：烘焙产品分类数据访问层
 */
const liuDbPool = require('../config/liu_db');

/**
 * 前台分类列表，带该分类下的产品数量
 */
async function liuFindCategoriesWithCount() {
  const [liuRows] = await liuDbPool.query(
    `SELECT c.id, c.cat_name, c.sort, COUNT(p.id) AS product_count
     FROM liu_category c
     LEFT JOIN liu_product p ON p.category_id = c.id
     GROUP BY c.id, c.cat_name, c.sort
     ORDER BY c.sort ASC, c.id ASC`
  );
  return liuRows.map(function (liuRow) {
    return {
      id: liuRow.id,
      cat_name: liuRow.cat_name,
      sort: liuRow.sort,
      product_count: Number(liuRow.product_count)
    };
  });
}

/**
 * 后台分页查询分类，kw 匹配分类名称
 */
async function liuAdminFindCategories(options) {
  const liuWhere = [];
  const liuParams = [];

  if (options.kw) {
    liuWhere.push('c.cat_name LIKE ?');
    liuParams.push('%' + options.kw + '%');
  }

  const liuWhereSql = liuWhere.length ? ' WHERE ' + liuWhere.join(' AND ') : '';

  const [liuCountRows] = await liuDbPool.query(
    'SELECT COUNT(*) AS total FROM liu_category c' + liuWhereSql,
    liuParams
  );

  const [liuRows] = await liuDbPool.query(
    `SELECT c.id, c.cat_name, c.sort, COUNT(p.id) AS product_count
     FROM liu_category c
     LEFT JOIN liu_product p ON p.category_id = c.id` +
      liuWhereSql +
      ' GROUP BY c.id, c.cat_name, c.sort ORDER BY c.sort ASC, c.id ASC LIMIT ? OFFSET ?',
    liuParams.concat([options.size, options.offset])
  );

  return {
    total: Number(liuCountRows[0].total),
    list: liuRows.map(function (liuRow) {
      return {
        id: liuRow.id,
        cat_name: liuRow.cat_name,
        sort: liuRow.sort,
        product_count: Number(liuRow.product_count)
      };
    })
  };
}

/**
 * 按 id 查询分类
 */
async function liuFindCategoryById(liuId) {
  const [liuRows] = await liuDbPool.query(
    'SELECT id, cat_name, sort FROM liu_category WHERE id = ? LIMIT 1',
    [liuId]
  );
  return liuRows.length ? liuRows[0] : null;
}

/**
 * 新增分类，返回新分类 id
 */
async function liuInsertCategory(liuData) {
  const [liuResult] = await liuDbPool.query(
    'INSERT INTO liu_category (cat_name, sort) VALUES (?, ?)',
    [liuData.cat_name, liuData.sort]
  );
  return liuResult.insertId;
}

/**
 * 更新分类，返回受影响行数
 */
async function liuUpdateCategory(liuId, liuData) {
  const liuSet = [];
  const liuParams = [];

  if (liuData.cat_name !== undefined) {
    liuSet.push('cat_name = ?');
    liuParams.push(liuData.cat_name);
  }
  if (liuData.sort !== undefined) {
    liuSet.push('sort = ?');
    liuParams.push(liuData.sort);
  }

  if (!liuSet.length) {
    return 0;
  }

  liuParams.push(liuId);
  const [liuResult] = await liuDbPool.query(
    'UPDATE liu_category SET ' + liuSet.join(', ') + ' WHERE id = ?',
    liuParams
  );
  return liuResult.affectedRows;
}

/**
 * 统计某分类下的产品数量
 */
async function liuCountProductsInCategory(liuId) {
  const [liuRows] = await liuDbPool.query(
    'SELECT COUNT(*) AS total FROM liu_product WHERE category_id = ?',
    [liuId]
  );
  return Number(liuRows[0].total);
}

/**
 * 删除分类，返回受影响行数
 */
async function liuDeleteCategory(liuId) {
  const [liuResult] = await liuDbPool.query(
    'DELETE FROM liu_category WHERE id = ?',
    [liuId]
  );
  return liuResult.affectedRows;
}

module.exports = {
  liuFindCategoriesWithCount,
  liuAdminFindCategories,
  liuFindCategoryById,
  liuInsertCategory,
  liuUpdateCategory,
  liuCountProductsInCategory,
  liuDeleteCategory
};
