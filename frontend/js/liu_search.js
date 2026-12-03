/*
 * 姓名：刘馨月 | 学号：24001011127 |
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：搜索页交互，关键词检索、结果渲染、空状态、搜索历史与分页
 */
(function () {
  'use strict';

  var liuSearchHistoryKey = 'liu_search_history';
  var liuState = {
    kw: '',
    page: 1,
    size: 8
  };
  var liuParams = new URLSearchParams(window.location.search);

  liuState.kw = (liuParams.get('kw') || '').trim();
  liuState.page = parseInt(liuParams.get('page'), 10) || 1;

  function liuReadHistory() {
    var liuList = liuGetStorage(liuSearchHistoryKey, []);
    if (!Array.isArray(liuList)) {
      return [];
    }
    return liuList.filter(function (liuItem) {
      return typeof liuItem === 'string' && liuItem.trim();
    });
  }

  function liuAddHistory(liuKeyword) {
    var liuList = liuReadHistory().filter(function (liuItem) {
      return liuItem !== liuKeyword;
    });

    liuList.unshift(liuKeyword);
    liuSetStorage(liuSearchHistoryKey, liuList.slice(0, 10));
  }

  function liuRenderHistory() {
    var liuBox = document.getElementById('liuSearchHistoryBox');
    var liuList = liuReadHistory();
    var liuHtml = '<span class="liu-search-history-label">搜索历史：</span>';

    if (!liuList.length) {
      liuBox.innerHTML = liuHtml + '<span class="liu-search-tip">暂无搜索历史</span>';
      return;
    }

    liuList.forEach(function (liuKeyword) {
      liuHtml += '<button class="liu-search-chip" type="button" data-keyword="' + liuEscapeHtml(liuKeyword) + '">' + liuEscapeHtml(liuKeyword) + '</button>';
    });
    liuHtml += '<button class="liu-search-clear" id="liuSearchClear" type="button">清空历史</button>';
    liuBox.innerHTML = liuHtml;

    Array.prototype.forEach.call(liuBox.querySelectorAll('.liu-search-chip'), function (liuChip) {
      liuChip.addEventListener('click', function () {
        var liuKeyword = liuChip.getAttribute('data-keyword');
        document.getElementById('liuSearchInput').value = liuKeyword;
        liuDoSearch(liuKeyword, 1);
      });
    });

    document.getElementById('liuSearchClear').addEventListener('click', function () {
      localStorage.removeItem(liuSearchHistoryKey);
      console.log('搜索历史已清空');
      liuRenderHistory();
    });
  }

  function liuUpdateUrl() {
    var liuUrlParams = new URLSearchParams();
    if (liuState.kw) {
      liuUrlParams.set('kw', liuState.kw);
    }
    if (liuState.page > 1) {
      liuUrlParams.set('page', liuState.page);
    }
    window.history.replaceState(null, '', './search.html' + (liuUrlParams.toString() ? '?' + liuUrlParams.toString() : ''));
  }

  function liuRenderPager(liuTotal) {
    var liuPager = document.getElementById('liuSearchPager');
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
        liuDoSearch(liuState.kw, liuTargetPage);
      });
    });
  }

  function liuDoSearch(liuKeyword, liuPage) {
    var liuGrid = document.getElementById('liuSearchGrid');
    var liuCount = document.getElementById('liuSearchCount');

    liuState.kw = (liuKeyword || '').trim();
    liuState.page = liuPage || 1;

    if (!liuState.kw) {
      liuCount.textContent = '请输入关键词后搜索';
      liuGrid.innerHTML = '<div class="liu-empty">输入关键词后，这里会展示搜索结果</div>';
      document.getElementById('liuSearchPager').innerHTML = '';
      liuUpdateUrl();
      return;
    }

    liuAddHistory(liuState.kw);
    liuRenderHistory();
    liuUpdateUrl();
    liuGrid.innerHTML = '<div class="liu-loading">正在搜索「' + liuEscapeHtml(liuState.kw) + '」…</div>';

    liuRequest('/api/product/search?kw=' + encodeURIComponent(liuState.kw) +
      '&page=' + liuState.page + '&size=' + liuState.size)
      .then(function (liuData) {
        var liuList = (liuData && liuData.list) || [];
        var liuTotal = Number((liuData && liuData.total) || 0);

        console.log('搜索结果数据：', liuData);
        liuCount.innerHTML = '找到 <strong>' + liuTotal + '</strong> 件与「' + liuEscapeHtml(liuState.kw) + '」相关的面包';
        liuRenderProductGrid(liuList, liuGrid, '没有找到相关面包，换个关键词试试');
        liuRenderPager(liuTotal);
      })
      .catch(function (liuError) {
        console.error('搜索产品失败：', liuError);
        liuCount.textContent = '搜索失败';
        liuGrid.innerHTML = '<div class="liu-empty">搜索失败，请确认后端服务已启动</div>';
        document.getElementById('liuSearchPager').innerHTML = '';
      });
  }

  document.getElementById('liuSearchForm').addEventListener('submit', function (liuEvent) {
    liuEvent.preventDefault();
    liuDoSearch(document.getElementById('liuSearchInput').value, 1);
  });

  liuRenderHistory();

  if (liuState.kw) {
    document.getElementById('liuSearchInput').value = liuState.kw;
    liuDoSearch(liuState.kw, liuState.page);
  }
})();
