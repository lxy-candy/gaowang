/**
 * 姓名：刘馨月 | 学号：24001011127 |
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：前台产品接口控制器（列表、详情、搜索）
 */
const { liuSuccess, liuFail, liuParsePage } = require('../utils/liu_response');
const liuProductModel = require('../models/liu_product_model');

/**
 * GET /api/product/list?page=1&size=8&categoryId=
 */
async function liuGetProductList(req, res) {
  try {
    const liuPaging = liuParsePage(req.query);
    const liuCategoryId = parseInt(req.query.categoryId, 10);

    const liuData = await liuProductModel.liuFindProducts({
      categoryId: Number.isFinite(liuCategoryId) ? liuCategoryId : null,
      offset: liuPaging.offset,
      size: liuPaging.size
    });

    return liuSuccess(res, liuData, '获取产品列表成功');
  } catch (liuError) {
    console.error('获取产品列表失败：', liuError.message);
    return liuFail(res, 500, '获取产品列表失败');
  }
}

/**
 * GET /api/product/detail?id=1
 */
async function liuGetProductDetail(req, res) {
  try {
    const liuId = parseInt(req.query.id, 10);
    if (!Number.isFinite(liuId)) {
      return liuFail(res, 404, '产品不存在');
    }

    const liuProduct = await liuProductModel.liuFindProductById(liuId);
    if (!liuProduct) {
      return liuFail(res, 404, '产品不存在');
    }

    return liuSuccess(res, liuProduct, '获取产品详情成功');
  } catch (liuError) {
    console.error('获取产品详情失败：', liuError.message);
    return liuFail(res, 500, '获取产品详情失败');
  }
}

/**
 * GET /api/product/search?kw=可颂&page=1&size=8
 */
async function liuSearchProduct(req, res) {
  try {
    const liuPaging = liuParsePage(req.query);
    const liuKeyword = typeof req.query.kw === 'string' ? req.query.kw.trim() : '';

    const liuData = liuKeyword
      ? await liuProductModel.liuSearchProducts({
          kw: liuKeyword,
          offset: liuPaging.offset,
          size: liuPaging.size
        })
      : await liuProductModel.liuFindProducts({
          categoryId: null,
          offset: liuPaging.offset,
          size: liuPaging.size
        });

    return liuSuccess(res, liuData, '搜索产品成功');
  } catch (liuError) {
    console.error('搜索产品失败：', liuError.message);
    return liuFail(res, 500, '搜索产品失败');
  }
}

module.exports = {
  liuGetProductList,
  liuGetProductDetail,
  liuSearchProduct
};
