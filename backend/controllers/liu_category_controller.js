/**
 * 姓名：刘馨月 | 学号：24001011127 |
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：前台产品分类接口控制器
 */
const { liuSuccess, liuFail } = require('../utils/liu_response');
const liuCategoryModel = require('../models/liu_category_model');

/**
 * GET /api/category/list
 */
async function liuGetCategoryList(req, res) {
  try {
    const liuList = await liuCategoryModel.liuFindCategoriesWithCount();
    return liuSuccess(res, { list: liuList }, '获取分类列表成功');
  } catch (liuError) {
    console.error('获取分类列表失败：', liuError.message);
    return liuFail(res, 500, '获取分类列表失败');
  }
}

module.exports = {
  liuGetCategoryList
};
