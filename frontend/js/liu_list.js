/*
 * 姓名：刘馨月 | 学号：24001011127 |
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：产品列表页交互，读取 URL 分类、分类切换、搜索过滤与分页
 */
(function () {
  'use strict';

  var liuState = {
    categoryId: '',
    kw: '',
    page: 1,
    size: 8
  };
  var liuInitialParams = new URLSearchParams(window.location.search);

  liuState.categoryId = liuInitialParams.get('categoryId') || '';
  liuState.kw = (liuInitialParams.get('kw') || '').trim();
  liuState.page = parseInt(liuInitialParams.get('page'), 10) || 1;
  if (liuState.page < 1) {
    liuState.page = 1;
  }

  function liuUpdateUrl() {
    var liuParams = new URLSearchParams();
    if (liuState.categoryId) {
      liuParams.set('categoryId', liuState.categoryId);
    }
    if (liuState.kw) {
      liuParams.set('kw', liuState.kw);
    }
    if (liuState.page > 1) {
      liuParams.set('page', liuState.page);
    }
    window.history.replaceState(null, '', './list.html' + (liuParams.toString() ? '?' + liuParams.toString() : ''));
  }

  function liuSetActiveTab() {
    var liuTabs = document.querySelectorAll('.liu-cate-tab');
    Array.prototype.forEach.call(liuTabs, function (liuTab) {
      liuTab.classList.toggle('liu-active', (liuTab.getAttribute('data-category') || '') === String(liuState.categoryId));
    });
  }

  function liuRenderTabs(liuCategoryList) {
    var liuTabs = document.getElementById('liuCateTabs');
    var liuTotal = 0;
    var liuHtml = '';

    liuCategoryList.forEach(function (liuCategory) {
      liuTotal = liuTotal + Number(liuCategory.product_count || 0);
    });

    liuHtml += '<button class="liu-cate-tab" type="button" data-category="">全部<span class="liu-cate-tab-count">' + liuTotal + '</span></button>';
    liuCategoryList.forEach(function (liuCategory) {
      liuHtml += '<button class="liu-cate-tab" type="button" data-category="' + liuCategory.id + '">' +
        liuEscapeHtml(liuCategory.cat_name) +
        '<span class="liu-cate-tab-count">' + Number(liuCategory.product_count || 0) + '</span>' +
        '</button>';
    });

    liuTabs.innerHTML = liuHtml;
    liuSetActiveTab();

    Array.prototype.forEach.call(liuTabs.querySelectorAll('.liu-cate-tab'), function (liuTab) {
      liuTab.addEventListener('click', function () {
        liuState.categoryId = liuTab.getAttribute('data-category') || '';
        liuState.kw = '';
        liuState.page = 1;
        document.getElementById('liuListKeyword').value = '';
        liuSetActiveTab();
        liuLoadProducts();
      });
    });
  }

  function liuLoadCategories() {
    liuRequest('/api/category/list')
      .then(function (liuData) {
        var liuCategoryList = (liuData && liuData.list) || [];
        console.log('列表页分类数据：', liuCategoryList);
        liuRenderTabs(liuCategoryList);
      })
      .catch(function (liuError) {
        console.error('列表页分类加载失败：', liuError);
        document.getElementById('liuCateTabs').innerHTML = '<span class="liu-list-tip">分类加载失败</span>';
      });
  }

  function liuRenderPager(liuTotal) {
    var liuPager = document.getElementById('liuPager');
    var liuTotalPages = Math.max(1, Math.ceil(liuTotal / liuState.size));
    var liuHtml = '';
    var liuPage = 1;

    liuPager.innerHTML = '';

    if (liuTotalPages <= 1) {
      return;
    }

    liuHtml += '<button class="liu-pager-btn" type="button" data-page="' + (liuState.page - 1) + '"' + (liuState.page <= 1 ? ' disabled' : '') + '>上一页</button>';
    for (liuPage = 1; liuPage <= liuTotalPages; liuPage = liuPage + 1) {
      liuHtml += '<button class="liu-pager-btn' + (liuPage === liuState.page ? ' liu-active' : '') + '" type="button" data-page="' + liuPage + '">' + liuPage + '</button>';
    }
    liuHtml += '<button class="liu-pager-btn" type="button" data-page="' + (liuState.page + 1) + '"' + (liuState.page >= liuTotalPages ? ' disabled' : '') + '>下一页</button>';
    liuHtml += '<span class="liu-pager-info">第 ' + liuState.page + ' / ' + liuTotalPages + ' 页</span>';

    liuPager.innerHTML = liuHtml;

    Array.prototype.forEach.call(liuPager.querySelectorAll('.liu-pager-btn'), function (liuButton) {
      liuButton.addEventListener('click', function () {
        var liuTargetPage = parseInt(liuButton.getAttribute('data-page'), 10);

        if (!isFinite(liuTargetPage) || liuTargetPage < 1 || liuTargetPage > liuTotalPages) {
          return;
        }
        liuState.page = liuTargetPage;
        liuLoadProducts();
      });
    });
  }

  function liuLoadProducts() {
    var liuGrid = document.getElementById('liuProductGrid');
    var liuCount = document.getElementById('liuListCount');
    var liuUrl = '';

    liuGrid.innerHTML = '<div class="liu-loading">正在加载产品…</div>';
    liuUpdateUrl();

    if (liuState.kw) {
      liuUrl = '/api/product/search?kw=' + encodeURIComponent(liuState.kw) +
        '&page=' + liuState.page + '&size=' + liuState.size;
    } else {
      liuUrl = '/api/product/list?page=' + liuState.page + '&size=' + liuState.size +
        (liuState.categoryId ? '&categoryId=' + encodeURIComponent(liuState.categoryId) : '');
    }

    liuRequest(liuUrl)
      .then(function (liuData) {
        var liuList = (liuData && liuData.list) || [];
        var liuTotal = Number((liuData && liuData.total) || 0);

        console.log('列表页产品数据：', liuData);
        liuCount.innerHTML = '共 <strong>' + liuTotal + '</strong> 件产品' +
          (liuState.kw ? ' · 关键词「' + liuEscapeHtml(liuState.kw) + '」' : '');
        liuRenderProductGrid(liuList, liuGrid, '没有找到符合条件的产品');
        liuRenderPager(liuTotal);
      })
      .catch(function (liuError) {
        console.error('列表页产品加载失败：', liuError);
        liuCount.textContent = '共 0 件产品';
        liuGrid.innerHTML = '<div class="liu-empty">产品加载失败，请确认后端服务已启动</div>';
        document.getElementById('liuPager').innerHTML = '';
      });
  }

  document.getElementById('liuListSearchForm').addEventListener('submit', function (liuEvent) {
    liuEvent.preventDefault();

    liuState.kw = document.getElementById('liuListKeyword').value.trim();
    liuState.categoryId = '';
    liuState.page = 1;
    liuSetActiveTab();
    liuLoadProducts();
  });

  // 搜索框回显 URL 中的关键词（如果从搜索页跳转过来）
  document.getElementById('liuListKeyword').value = liuState.kw;

  liuLoadCategories();
  liuLoadProducts();
})();
