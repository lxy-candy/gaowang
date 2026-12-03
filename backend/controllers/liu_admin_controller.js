/**
 * 姓名：刘馨月 | 学号：24001011127 |
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：后台管理接口控制器（产品、分类、用户、统计数据），全部需 admin 权限
 */
const bcrypt = require('bcryptjs');
const { liuSuccess, liuFail, liuParsePage } = require('../utils/liu_response');
const liuProductModel = require('../models/liu_product_model');
const liuCategoryModel = require('../models/liu_category_model');
const liuUserModel = require('../models/liu_user_model');

const LIU_USERNAME_REG = /^[A-Za-z0-9_]{3,20}$/;
const LIU_EMAIL_REG = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function liuReadString(liuValue) {
  return typeof liuValue === 'string' ? liuValue.trim() : '';
}

function liuFormatDate(liuDate) {
  const liuYear = liuDate.getFullYear();
  const liuMonth = String(liuDate.getMonth() + 1).padStart(2, '0');
  const liuDay = String(liuDate.getDate()).padStart(2, '0');
  return liuYear + '-' + liuMonth + '-' + liuDay;
}

/* ------------------------------ 产品管理 ------------------------------ */

/**
 * GET /api/admin/product/list?page=1&size=8&kw=
 */
async function liuAdminProductList(req, res) {
  try {
    const liuPaging = liuParsePage(req.query);
    const liuKeyword = liuReadString(req.query.kw);

    const liuData = await liuProductModel.liuAdminFindProducts({
      kw: liuKeyword,
      offset: liuPaging.offset,
      size: liuPaging.size
    });

    return liuSuccess(res, liuData, '获取产品列表成功');
  } catch (liuError) {
    console.error('后台获取产品列表失败：', liuError.message);
    return liuFail(res, 500, '获取产品列表失败');
  }
}

/**
 * POST /api/admin/product/add
 */
async function liuAdminProductAdd(req, res) {
  try {
    const liuBody = req.body || {};
    const liuName = liuReadString(liuBody.name);
    if (!liuName) {
      return liuFail(res, 400, '产品名称不能为空');
    }

    const liuPrice = Number(liuBody.price);
    if (!Number.isFinite(liuPrice) || liuPrice < 0) {
      return liuFail(res, 400, '产品价格不合法');
    }

    let liuCategoryId = null;
    if (liuBody.category_id !== undefined && liuBody.category_id !== null && liuBody.category_id !== '') {
      liuCategoryId = parseInt(liuBody.category_id, 10);
      if (!Number.isFinite(liuCategoryId)) {
        return liuFail(res, 400, '分类 ID 不合法');
      }
    }

    const liuProductId = await liuProductModel.liuInsertProduct({
      name: liuName,
      cover_img: liuReadString(liuBody.cover_img),
      price: liuPrice,
      category_id: liuCategoryId,
      material: liuReadString(liuBody.material),
      bake_temp: liuReadString(liuBody.bake_temp),
      description: liuReadString(liuBody.description),
      is_new: Number(liuBody.is_new) === 1 ? 1 : 0
    });

    const liuProduct = await liuProductModel.liuFindProductById(liuProductId);
    return liuSuccess(res, liuProduct, '新增产品成功');
  } catch (liuError) {
    console.error('新增产品失败：', liuError.message);
    return liuFail(res, 500, '新增产品失败');
  }
}

/**
 * PUT /api/admin/product/:id
 */
async function liuAdminProductUpdate(req, res) {
  try {
    const liuId = parseInt(req.params.id, 10);
    if (!Number.isFinite(liuId)) {
      return liuFail(res, 400, '产品 ID 不合法');
    }

    const liuExisting = await liuProductModel.liuFindProductById(liuId);
    if (!liuExisting) {
      return liuFail(res, 404, '产品不存在');
    }

    const liuBody = req.body || {};
    const liuPatch = {};

    if (liuBody.name !== undefined) {
      const liuName = liuReadString(liuBody.name);
      if (!liuName) {
        return liuFail(res, 400, '产品名称不能为空');
      }
      liuPatch.name = liuName;
    }
    if (liuBody.price !== undefined) {
      const liuPrice = Number(liuBody.price);
      if (!Number.isFinite(liuPrice) || liuPrice < 0) {
        return liuFail(res, 400, '产品价格不合法');
      }
      liuPatch.price = liuPrice;
    }
    if (liuBody.category_id !== undefined) {
      if (liuBody.category_id === null || liuBody.category_id === '') {
        liuPatch.category_id = null;
      } else {
        const liuCategoryId = parseInt(liuBody.category_id, 10);
        if (!Number.isFinite(liuCategoryId)) {
          return liuFail(res, 400, '分类 ID 不合法');
        }
        liuPatch.category_id = liuCategoryId;
      }
    }
    ['cover_img', 'material', 'bake_temp', 'description'].forEach(function (liuKey) {
      if (liuBody[liuKey] !== undefined) {
        liuPatch[liuKey] = liuReadString(liuBody[liuKey]);
      }
    });
    if (liuBody.is_new !== undefined) {
      liuPatch.is_new = Number(liuBody.is_new) === 1 ? 1 : 0;
    }

    if (!Object.keys(liuPatch).length) {
      return liuFail(res, 400, '没有需要修改的字段');
    }

    await liuProductModel.liuUpdateProduct(liuId, liuPatch);
    const liuProduct = await liuProductModel.liuFindProductById(liuId);
    return liuSuccess(res, liuProduct, '修改产品成功');
  } catch (liuError) {
    console.error('修改产品失败：', liuError.message);
    return liuFail(res, 500, '修改产品失败');
  }
}

/**
 * DELETE /api/admin/product/:id
 */
async function liuAdminProductDelete(req, res) {
  try {
    const liuId = parseInt(req.params.id, 10);
    if (!Number.isFinite(liuId)) {
      return liuFail(res, 400, '产品 ID 不合法');
    }

    const liuAffected = await liuProductModel.liuDeleteProduct(liuId);
    if (!liuAffected) {
      return liuFail(res, 404, '产品不存在');
    }

    return liuSuccess(res, { id: liuId }, '删除产品成功');
  } catch (liuError) {
    console.error('删除产品失败：', liuError.message);
    return liuFail(res, 500, '删除产品失败');
  }
}

/* ------------------------------ 分类管理 ------------------------------ */

/**
 * GET /api/admin/category/list?page=1&size=8&kw=
 */
async function liuAdminCategoryList(req, res) {
  try {
    const liuPaging = liuParsePage(req.query);
    const liuKeyword = liuReadString(req.query.kw);

    const liuData = await liuCategoryModel.liuAdminFindCategories({
      kw: liuKeyword,
      offset: liuPaging.offset,
      size: liuPaging.size
    });

    return liuSuccess(res, liuData, '获取分类列表成功');
  } catch (liuError) {
    console.error('后台获取分类列表失败：', liuError.message);
    return liuFail(res, 500, '获取分类列表失败');
  }
}

/**
 * POST /api/admin/category/add
 */
async function liuAdminCategoryAdd(req, res) {
  try {
    const liuBody = req.body || {};
    const liuCatName = liuReadString(liuBody.cat_name);
    if (!liuCatName) {
      return liuFail(res, 400, '分类名称不能为空');
    }

    let liuSort = parseInt(liuBody.sort, 10);
    if (!Number.isFinite(liuSort)) {
      liuSort = 0;
    }

    const liuCategoryId = await liuCategoryModel.liuInsertCategory({
      cat_name: liuCatName,
      sort: liuSort
    });
    const liuCategory = await liuCategoryModel.liuFindCategoryById(liuCategoryId);

    return liuSuccess(res, liuCategory, '新增分类成功');
  } catch (liuError) {
    console.error('新增分类失败：', liuError.message);
    return liuFail(res, 500, '新增分类失败');
  }
}

/**
 * PUT /api/admin/category/:id
 */
async function liuAdminCategoryUpdate(req, res) {
  try {
    const liuId = parseInt(req.params.id, 10);
    if (!Number.isFinite(liuId)) {
      return liuFail(res, 400, '分类 ID 不合法');
    }

    const liuExisting = await liuCategoryModel.liuFindCategoryById(liuId);
    if (!liuExisting) {
      return liuFail(res, 404, '分类不存在');
    }

    const liuBody = req.body || {};
    const liuPatch = {};

    if (liuBody.cat_name !== undefined) {
      const liuCatName = liuReadString(liuBody.cat_name);
      if (!liuCatName) {
        return liuFail(res, 400, '分类名称不能为空');
      }
      liuPatch.cat_name = liuCatName;
    }
    if (liuBody.sort !== undefined) {
      const liuSort = parseInt(liuBody.sort, 10);
      if (!Number.isFinite(liuSort)) {
        return liuFail(res, 400, '排序值不合法');
      }
      liuPatch.sort = liuSort;
    }

    if (!Object.keys(liuPatch).length) {
      return liuFail(res, 400, '没有需要修改的字段');
    }

    await liuCategoryModel.liuUpdateCategory(liuId, liuPatch);
    const liuCategory = await liuCategoryModel.liuFindCategoryById(liuId);

    return liuSuccess(res, liuCategory, '修改分类成功');
  } catch (liuError) {
    console.error('修改分类失败：', liuError.message);
    return liuFail(res, 500, '修改分类失败');
  }
}

/**
 * DELETE /api/admin/category/:id
 */
async function liuAdminCategoryDelete(req, res) {
  try {
    const liuId = parseInt(req.params.id, 10);
    if (!Number.isFinite(liuId)) {
      return liuFail(res, 400, '分类 ID 不合法');
    }

    const liuExisting = await liuCategoryModel.liuFindCategoryById(liuId);
    if (!liuExisting) {
      return liuFail(res, 404, '分类不存在');
    }

    const liuProductCount = await liuCategoryModel.liuCountProductsInCategory(liuId);
    if (liuProductCount > 0) {
      return liuFail(res, 400, '该分类下存在 ' + liuProductCount + ' 个产品，无法删除');
    }

    await liuCategoryModel.liuDeleteCategory(liuId);
    return liuSuccess(res, { id: liuId }, '删除分类成功');
  } catch (liuError) {
    console.error('删除分类失败：', liuError.message);
    return liuFail(res, 500, '删除分类失败');
  }
}

/* ------------------------------ 用户管理 ------------------------------ */

/**
 * GET /api/admin/user/list?page=1&size=8&kw=
 */
async function liuAdminUserList(req, res) {
  try {
    const liuPaging = liuParsePage(req.query);
    const liuKeyword = liuReadString(req.query.kw);

    const liuData = await liuUserModel.liuAdminFindUsers({
      kw: liuKeyword,
      offset: liuPaging.offset,
      size: liuPaging.size
    });

    return liuSuccess(res, liuData, '获取用户列表成功');
  } catch (liuError) {
    console.error('后台获取用户列表失败：', liuError.message);
    return liuFail(res, 500, '获取用户列表失败');
  }
}

/**
 * POST /api/admin/user/add
 */
async function liuAdminUserAdd(req, res) {
  try {
    const liuBody = req.body || {};
    const liuUsername = liuReadString(liuBody.username);
    const liuPassword = typeof liuBody.password === 'string' ? liuBody.password : '';
    const liuEmail = liuReadString(liuBody.email);
    const liuRole = liuReadString(liuBody.role) || 'user';

    if (!LIU_USERNAME_REG.test(liuUsername)) {
      return liuFail(res, 400, '用户名需为 3-20 位字母、数字或下划线');
    }
    if (liuPassword.length < 6) {
      return liuFail(res, 400, '密码长度不能少于 6 位');
    }
    if (liuEmail && !LIU_EMAIL_REG.test(liuEmail)) {
      return liuFail(res, 400, '邮箱格式不正确');
    }
    if (liuRole !== 'admin' && liuRole !== 'user') {
      return liuFail(res, 400, '角色只能是 admin 或 user');
    }

    const liuExisted = await liuUserModel.liuFindUserByUsername(liuUsername);
    if (liuExisted) {
      return liuFail(res, 1002, '用户名已存在');
    }

    const liuUserId = await liuUserModel.liuInsertUser({
      username: liuUsername,
      password: bcrypt.hashSync(liuPassword, 10),
      email: liuEmail,
      role: liuRole
    });
    const liuUser = await liuUserModel.liuFindUserById(liuUserId);

    return liuSuccess(res, liuUser, '新增用户成功');
  } catch (liuError) {
    if (liuError && liuError.code === 'ER_DUP_ENTRY') {
      return liuFail(res, 1002, '用户名已存在');
    }
    console.error('新增用户失败：', liuError.message);
    return liuFail(res, 500, '新增用户失败');
  }
}

/**
 * PUT /api/admin/user/:id（密码为空则不修改）
 */
async function liuAdminUserUpdate(req, res) {
  try {
    const liuId = parseInt(req.params.id, 10);
    if (!Number.isFinite(liuId)) {
      return liuFail(res, 400, '用户 ID 不合法');
    }

    const liuExisting = await liuUserModel.liuFindUserById(liuId);
    if (!liuExisting) {
      return liuFail(res, 404, '用户不存在');
    }

    const liuBody = req.body || {};
    const liuPatch = {};

    if (liuBody.username !== undefined) {
      const liuUsername = liuReadString(liuBody.username);
      if (!LIU_USERNAME_REG.test(liuUsername)) {
        return liuFail(res, 400, '用户名需为 3-20 位字母、数字或下划线');
      }
      liuPatch.username = liuUsername;
    }
    if (liuBody.password !== undefined && liuBody.password !== null && liuBody.password !== '') {
      const liuPassword = String(liuBody.password);
      if (liuPassword.length < 6) {
        return liuFail(res, 400, '密码长度不能少于 6 位');
      }
      liuPatch.password = bcrypt.hashSync(liuPassword, 10);
    }
    if (liuBody.email !== undefined) {
      const liuEmail = liuReadString(liuBody.email);
      if (liuEmail && !LIU_EMAIL_REG.test(liuEmail)) {
        return liuFail(res, 400, '邮箱格式不正确');
      }
      liuPatch.email = liuEmail;
    }
    if (liuBody.role !== undefined) {
      const liuRole = liuReadString(liuBody.role);
      if (liuRole !== 'admin' && liuRole !== 'user') {
        return liuFail(res, 400, '角色只能是 admin 或 user');
      }
      liuPatch.role = liuRole;
    }

    if (!Object.keys(liuPatch).length) {
      return liuFail(res, 400, '没有需要修改的字段');
    }

    await liuUserModel.liuUpdateUser(liuId, liuPatch);
    const liuUser = await liuUserModel.liuFindUserById(liuId);

    return liuSuccess(res, liuUser, '修改用户成功');
  } catch (liuError) {
    if (liuError && liuError.code === 'ER_DUP_ENTRY') {
      return liuFail(res, 1002, '用户名已存在');
    }
    console.error('修改用户失败：', liuError.message);
    return liuFail(res, 500, '修改用户失败');
  }
}

/**
 * DELETE /api/admin/user/:id（禁止删除当前登录管理员自己）
 */
async function liuAdminUserDelete(req, res) {
  try {
    const liuId = parseInt(req.params.id, 10);
    if (!Number.isFinite(liuId)) {
      return liuFail(res, 400, '用户 ID 不合法');
    }

    if (liuId === req.liuUser.id) {
      return liuFail(res, 400, '不能删除当前登录的管理员账号');
    }

    const liuAffected = await liuUserModel.liuDeleteUser(liuId);
    if (!liuAffected) {
      return liuFail(res, 404, '用户不存在');
    }

    return liuSuccess(res, { id: liuId }, '删除用户成功');
  } catch (liuError) {
    console.error('删除用户失败：', liuError.message);
    return liuFail(res, 500, '删除用户失败');
  }
}

/* ------------------------------ 统计数据 ------------------------------ */

/**
 * GET /api/admin/stat/data
 */
async function liuAdminStatData(req, res) {
  try {
    const liuCategoryStat = await liuProductModel.liuCountProductsByCategory();
    const liuRegisterRows = await liuUserModel.liuCountRegisterByDay();

    const liuRegisterMap = {};
    liuRegisterRows.forEach(function (liuRow) {
      liuRegisterMap[liuRow.date] = liuRow.value;
    });

    const liuRegisterStat = [];
    const liuToday = new Date();
    for (let liuIndex = 6; liuIndex >= 0; liuIndex--) {
      const liuDate = new Date(
        liuToday.getFullYear(),
        liuToday.getMonth(),
        liuToday.getDate() - liuIndex
      );
      const liuDateKey = liuFormatDate(liuDate);
      liuRegisterStat.push({
        date: liuDateKey,
        value: liuRegisterMap[liuDateKey] || 0
      });
    }

    return liuSuccess(
      res,
      { categoryStat: liuCategoryStat, registerStat: liuRegisterStat },
      '获取统计数据成功'
    );
  } catch (liuError) {
    console.error('获取统计数据失败：', liuError.message);
    return liuFail(res, 500, '获取统计数据失败');
  }
}

module.exports = {
  liuAdminProductList,
  liuAdminProductAdd,
  liuAdminProductUpdate,
  liuAdminProductDelete,
  liuAdminCategoryList,
  liuAdminCategoryAdd,
  liuAdminCategoryUpdate,
  liuAdminCategoryDelete,
  liuAdminUserList,
  liuAdminUserAdd,
  liuAdminUserUpdate,
  liuAdminUserDelete,
  liuAdminStatData
};
