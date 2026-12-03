/*
 * 姓名：刘馨月 | 学号：24001011127 |
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：首页交互，banner 轮播、分类与产品动态渲染、个性化推荐
 */
(function () {
  'use strict';

  var liuBannerIndex = 0;
  var liuBannerTimer = 0;
  var liuBannerSlides = [];
  var liuBannerDots = [];
  var liuAllProducts = [];

  /* ========== Banner 轮播 ========== */
  function liuShowBanner(liuIndex) {
    var liuTotal = liuBannerSlides.length;

    if (!liuTotal) {
      return;
    }
    liuBannerIndex = (liuIndex + liuTotal) % liuTotal;

    Array.prototype.forEach.call(liuBannerSlides, function (liuSlide, liuSlideIndex) {
      liuSlide.classList.toggle('liu-active', liuSlideIndex === liuBannerIndex);
    });
    Array.prototype.forEach.call(liuBannerDots, function (liuDot, liuDotIndex) {
      liuDot.classList.toggle('liu-active', liuDotIndex === liuBannerIndex);
    });
  }

  function liuStartBannerAuto() {
    window.clearInterval(liuBannerTimer);
    liuBannerTimer = window.setInterval(function () {
      liuShowBanner(liuBannerIndex + 1);
    }, 4000);
  }

  function liuInitBanner() {
    var liuPrev = document.getElementById('liuBannerPrev');
    var liuNext = document.getElementById('liuBannerNext');
    var liuBanner = document.getElementById('liuBanner');

    liuBannerSlides = document.querySelectorAll('.liu-banner-slide');
    liuBannerDots = document.querySelectorAll('.liu-banner-dot');

    if (!liuBannerSlides.length) {
      return;
    }

    liuPrev.addEventListener('click', function () {
      liuShowBanner(liuBannerIndex - 1);
      liuStartBannerAuto();
    });

    liuNext.addEventListener('click', function () {
      liuShowBanner(liuBannerIndex + 1);
      liuStartBannerAuto();
    });

    Array.prototype.forEach.call(liuBannerDots, function (liuDot) {
      liuDot.addEventListener('click', function () {
        liuShowBanner(Number(liuDot.getAttribute('data-index')) || 0);
        liuStartBannerAuto();
      });
    });

    if (liuBanner) {
      liuBanner.addEventListener('mouseenter', function () {
        window.clearInterval(liuBannerTimer);
      });
      liuBanner.addEventListener('mouseleave', function () {
        liuStartBannerAuto();
      });
    }

    liuStartBannerAuto();
  }

  /* ========== 分类快捷入口 ========== */
  function liuRenderCategories(liuCategoryList) {
    var liuGrid = document.getElementById('liuCategoryGrid');
    var liuHtml = '';

    if (!liuGrid) {
      return;
    }

    if (!liuCategoryList.length) {
      liuGrid.innerHTML = '<div class="liu-empty">暂无分类</div>';
      return;
    }

    liuCategoryList.forEach(function (liuCategory) {
      liuHtml += '' +
        '<a class="liu-cate-card" href="./list.html?categoryId=' + encodeURIComponent(liuCategory.id) + '">' +
          '<span class="liu-cate-icon">' +
            '<svg class="liu-icon" viewBox="0 0 24 24" aria-hidden="true"><use href="./fonts/liu-icons.svg#liu-icon-bread"></use></svg>' +
          '</span>' +
          '<span class="liu-cate-name">' + liuEscapeHtml(liuCategory.cat_name) + '</span>' +
          '<span class="liu-cate-count">' + Number(liuCategory.product_count || 0) + ' 款</span>' +
        '</a>';
    });

    liuGrid.innerHTML = liuHtml;
  }

  function liuLoadCategories() {
    liuRequest('/api/category/list')
      .then(function (liuData) {
        var liuCategoryList = (liuData && liuData.list) || [];
        console.log('首页分类数据：', liuCategoryList);
        liuRenderCategories(liuCategoryList);
      })
      .catch(function (liuError) {
        console.error('首页分类加载失败：', liuError);
        var liuGrid = document.getElementById('liuCategoryGrid');
        if (liuGrid) {
          liuGrid.innerHTML = '<div class="liu-empty">分类加载失败，请稍后重试</div>';
        }
      });
  }

  /* ========== 产品与推荐 ========== */
  function liuLoadProducts() {
    liuRequest('/api/product/list?page=1&size=100')
      .then(function (liuData) {
        var liuNewGrid = document.getElementById('liuNewGrid');
        var liuHotGrid = document.getElementById('liuHotGrid');
        var liuRecommendGrid = document.getElementById('liuRecommendGrid');
        var liuNewList = [];
        var liuHotList = [];
        var liuRecommendList = [];

        liuAllProducts = (liuData && liuData.list) || [];
        console.log('首页产品数据：', liuData);

        liuNewList = liuAllProducts.filter(function (liuProduct) {
          return Number(liuProduct.is_new) === 1;
        }).slice(0, 4);

        if (!liuNewList.length) {
          liuNewList = liuAllProducts.slice(0, 4);
        }

        liuHotList = liuAllProducts.slice(0, 4);
        liuRecommendList = liuGetRecommend(liuAllProducts, 0);

        liuRenderProductGrid(liuNewList, liuNewGrid, '暂无新品');
        liuRenderProductGrid(liuHotList, liuHotGrid, '暂无热销产品');
        liuRenderProductGrid(liuRecommendList, liuRecommendGrid, '暂无推荐，先去看看面包吧');
      })
      .catch(function (liuError) {
        console.error('首页产品加载失败：', liuError);
        ['liuNewGrid', 'liuHotGrid', 'liuRecommendGrid'].forEach(function (liuId) {
          var liuNode = document.getElementById(liuId);
          if (liuNode) {
            liuNode.innerHTML = '<div class="liu-empty">产品加载失败，请确认后端服务已启动</div>';
          }
        });
      });
  }

  liuInitBanner();
  liuLoadCategories();
  liuLoadProducts();
})();
