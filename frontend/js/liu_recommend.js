/*
 * 姓名：刘馨月 | 学号：24001011127 |
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：个性化推荐算法，依据浏览历史与收藏记录计算分类兴趣分
 */

/**
 * 推荐算法：同分类浏览 +5，同分类收藏 +8，最近浏览按时效 +3 / +1
 * @param {Array} allProductList 全部产品列表
 * @param {number|string} excludeId 需要排除的产品 id
 * @returns {Array} 推荐的 4 条产品
 */
function liuGetRecommend(allProductList, excludeId) {
  var liuProductList = Array.isArray(allProductList) ? allProductList.slice() : [];
  var liuExcludeId = Number(excludeId);
  var liuHistory = window.liuGetStorage ? window.liuGetStorage('liu_view_history', []) : [];
  var liuFavoriteList = window.liuGetStorage ? window.liuGetStorage('liu_favorite_list', []) : [];
  var liuNow = Date.now();
  var liuBrowseScore = {};
  var liuFavoriteScore = {};
  var liuRecencyScore = {};
  var liuScoredList = [];

  if (!Array.isArray(liuHistory)) {
    liuHistory = [];
  }
  if (!Array.isArray(liuFavoriteList)) {
    liuFavoriteList = [];
  }

  // 浏览历史：每个分类累计浏览分，并记录该分类最近一次浏览的时效分
  liuHistory.forEach(function (liuItem) {
    var liuCategoryId = Number(liuItem && liuItem.categoryId);
    var liuTimeStamp = Number(liuItem && liuItem.viewTimeStamp);
    var liuDays = 0;
    var liuBonus = 0;

    if (!isFinite(liuCategoryId)) {
      return;
    }

    liuBrowseScore[liuCategoryId] = (liuBrowseScore[liuCategoryId] || 0) + 5;

    if (liuTimeStamp > 0) {
      liuDays = (liuNow - liuTimeStamp) / (1000 * 60 * 60 * 24);
      if (liuDays <= 7) {
        liuBonus = 3;
      } else if (liuDays <= 14) {
        liuBonus = 1;
      }
      if (liuBonus > (liuRecencyScore[liuCategoryId] || 0)) {
        liuRecencyScore[liuCategoryId] = liuBonus;
      }
    }
  });

  // 收藏记录：找到收藏产品所属分类，累计收藏分
  liuFavoriteList.forEach(function (liuFavoriteId) {
    var liuTarget = null;

    for (var liuIndex = 0; liuIndex < liuProductList.length; liuIndex = liuIndex + 1) {
      if (Number(liuProductList[liuIndex].id) === Number(liuFavoriteId)) {
        liuTarget = liuProductList[liuIndex];
        break;
      }
    }

    if (liuTarget) {
      var liuCategoryId = Number(liuTarget.category_id);
      liuFavoriteScore[liuCategoryId] = (liuFavoriteScore[liuCategoryId] || 0) + 8;
    }
  });

  liuProductList.forEach(function (liuProduct) {
    var liuCategoryId = Number(liuProduct.category_id);
    var liuScore = 0;

    if (Number(liuProduct.id) === liuExcludeId) {
      return;
    }

    liuScore = (liuBrowseScore[liuCategoryId] || 0) +
      (liuFavoriteScore[liuCategoryId] || 0) +
      (liuRecencyScore[liuCategoryId] || 0);

    liuScoredList.push({
      liuProduct: liuProduct,
      liuScore: liuScore,
      liuRandom: Math.random()
    });
  });

  // 分数降序，同分随机
  liuScoredList.sort(function (liuFirst, liuSecond) {
    if (liuSecond.liuScore !== liuFirst.liuScore) {
      return liuSecond.liuScore - liuFirst.liuScore;
    }
    return liuFirst.liuRandom - liuSecond.liuRandom;
  });

  return liuScoredList.slice(0, 4).map(function (liuItem) {
    return liuItem.liuProduct;
  });
}

window.liuGetRecommend = liuGetRecommend;
