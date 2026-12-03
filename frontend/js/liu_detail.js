/*
 * 姓名：刘馨月 | 学号：24001011127 |
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：产品详情页交互，详情渲染、收藏、浏览历史、相关推荐与 AI 配方助手
 */
(function () {
  'use strict';

  var liuFavoriteKey = 'liu_favorite_list';
  var liuHistoryKey = 'liu_view_history';
  var liuProduct = null;
  var liuAiRequesting = false;
  var liuProductId = parseInt(new URLSearchParams(window.location.search).get('id'), 10);

  function liuGetFavoriteIds() {
    var liuList = liuGetStorage(liuFavoriteKey, []);
    if (!Array.isArray(liuList)) {
      return [];
    }
    return liuList.map(function (liuId) {
      return Number(liuId);
    });
  }

  function liuUpdateFavoriteButton() {
    var liuButton = document.getElementById('liuFavoriteBtn');
    var liuText = document.getElementById('liuFavoriteText');
    var liuIsFavorite = liuGetFavoriteIds().indexOf(Number(liuProductId)) > -1;

    liuButton.classList.toggle('liu-favorite-active', liuIsFavorite);
    liuButton.setAttribute('aria-pressed', liuIsFavorite ? 'true' : 'false');
    liuText.textContent = liuIsFavorite ? '已收藏' : '收藏';
  }

  function liuToggleFavorite() {
    var liuIds = liuGetFavoriteIds();
    var liuIndex = liuIds.indexOf(Number(liuProductId));

    if (liuIndex > -1) {
      liuIds.splice(liuIndex, 1);
    } else {
      liuIds.push(Number(liuProductId));
    }

    liuSetStorage(liuFavoriteKey, liuIds);
    liuUpdateFavoriteButton();
    console.log('收藏列表已更新：', liuIds);
  }

  function liuWriteHistory() {
    var liuHistory = liuGetStorage(liuHistoryKey, []);
    var liuNewHistory = [];

    if (!Array.isArray(liuHistory)) {
      liuHistory = [];
    }

    // 同一产品只保留最近一次浏览
    liuHistory.forEach(function (liuItem) {
      if (Number(liuItem && liuItem.productId) !== Number(liuProduct.id)) {
        liuNewHistory.push(liuItem);
      }
    });

    liuNewHistory.unshift({
      productId: Number(liuProduct.id),
      categoryId: Number(liuProduct.category_id),
      viewTimeStamp: Date.now()
    });

    liuSetStorage(liuHistoryKey, liuNewHistory.slice(0, 50));
    console.log('浏览历史已更新：', liuNewHistory.slice(0, 50));
  }

  function liuRenderDetail() {
    document.getElementById('liuDetailImg').src = liuAssetUrl(liuProduct.cover_img);
    document.getElementById('liuDetailImg').alt = liuProduct.name;
    document.getElementById('liuDetailName').textContent = liuProduct.name;
    document.getElementById('liuDetailPrice').textContent = Number(liuProduct.price || 0).toFixed(2);
    document.getElementById('liuDetailMaterial').textContent = liuProduct.material || '详见门店说明';
    document.getElementById('liuDetailBakeTemp').textContent = liuProduct.bake_temp || '详见产品说明';
    document.getElementById('liuDetailCreateTime').textContent = liuProduct.create_time || '-';
    document.getElementById('liuDetailDescription').textContent = liuProduct.description || '暂无产品描述';
    document.getElementById('liuDetailCategoryLink').textContent = liuProduct.category_name || '未分类';
    document.getElementById('liuDetailCategoryLink').href = './list.html?categoryId=' + encodeURIComponent(liuProduct.category_id);
    document.getElementById('liuDetailCrumb').innerHTML = '<a href="./list.html">全部产品</a> / ' + liuEscapeHtml(liuProduct.category_name || '未分类');
    document.getElementById('liuAiProductName').textContent = liuProduct.name;
    document.getElementById('liuDetailNew').hidden = Number(liuProduct.is_new) !== 1;

    document.title = liuProduct.name + ' | 麦香面包房';
    document.getElementById('liuDetailLoading').hidden = true;
    document.getElementById('liuDetail').hidden = false;
    document.getElementById('liuRelatedSection').hidden = false;

    liuUpdateFavoriteButton();
    liuWriteHistory();
  }

  function liuLoadRelated() {
    liuRequest('/api/product/list?page=1&size=100')
      .then(function (liuData) {
        var liuProductList = (liuData && liuData.list) || [];
        var liuRecommendList = liuGetRecommend(liuProductList, liuProduct.id);

        console.log('详情页相关推荐：', liuRecommendList);
        liuRenderProductGrid(liuRecommendList, document.getElementById('liuRelatedGrid'), '暂无相关推荐');
      })
      .catch(function (liuError) {
        console.error('详情页推荐加载失败：', liuError);
        document.getElementById('liuRelatedGrid').innerHTML = '<div class="liu-empty">推荐加载失败</div>';
      });
  }

  function liuLoadDetail() {
    var liuLoading = document.getElementById('liuDetailLoading');

    if (!isFinite(liuProductId) || liuProductId <= 0) {
      console.error('产品详情参数 id 不合法：', window.location.search);
      liuLoading.textContent = '产品参数不正确，请返回列表重新选择';
      return;
    }

    liuRequest('/api/product/detail?id=' + encodeURIComponent(liuProductId))
      .then(function (liuData) {
        liuProduct = liuData;
        console.log('产品详情数据：', liuProduct);
        liuRenderDetail();
        liuLoadRelated();
      })
      .catch(function (liuError) {
        console.error('产品详情加载失败：', liuError);
        liuLoading.textContent = '产品加载失败：' + (liuError.message || '请稍后重试');
      });
  }

  /* ========== AI 配方助手 ========== */
  function liuOpenAiModal() {
    if (!liuProduct) {
      console.error('产品信息尚未加载完成，无法打开 AI 配方助手');
      return;
    }
    document.getElementById('liuAiModal').classList.add('liu-show');
    document.body.classList.add('liu-modal-open');
    document.getElementById('liuAiQuestion').focus();
  }

  function liuCloseAiModal() {
    document.getElementById('liuAiModal').classList.remove('liu-show');
    document.body.classList.remove('liu-modal-open');
  }

  function liuSetAiLoading(liuLoading) {
    var liuButton = document.getElementById('liuAiGenerate');
    var liuLoadingNode = document.getElementById('liuAiLoading');

    liuButton.disabled = liuLoading;
    liuButton.textContent = liuLoading ? '正在生成…' : '生成配方';
    liuLoadingNode.hidden = !liuLoading;
  }

  function liuGenerateRecipe() {
    var liuQuestion = document.getElementById('liuAiQuestion').value.trim();
    var liuErrorNode = document.getElementById('liuAiError');
    var liuResultBox = document.getElementById('liuAiResultBox');
    var liuResultNode = document.getElementById('liuAiResult');

    if (liuAiRequesting || !liuProduct) {
      return;
    }

    liuAiRequesting = true;
    liuErrorNode.hidden = true;
    liuErrorNode.textContent = '';
    liuResultBox.hidden = true;
    liuResultNode.textContent = '';
    liuSetAiLoading(true);

    liuRequest('/api/ai/bakeassistant', {
      method: 'POST',
      body: {
        productName: liuProduct.name,
        userQuestion: liuQuestion
      }
    })
      .then(function (liuData) {
        liuResultNode.textContent = (liuData && liuData.aiAnswer) || 'AI 暂未返回内容，请稍后重试。';
        liuResultBox.hidden = false;
        console.log('AI 配方生成成功：', liuData);
      })
      .catch(function (liuError) {
        liuErrorNode.textContent = liuError.message || 'AI 服务暂时不可用，请稍后再试';
        liuErrorNode.hidden = false;
        console.error('AI 配方生成失败：', liuError);
      })
      .then(function () {
        liuAiRequesting = false;
        liuSetAiLoading(false);
      });
  }

  document.getElementById('liuFavoriteBtn').addEventListener('click', liuToggleFavorite);
  document.getElementById('liuAiBtn').addEventListener('click', liuOpenAiModal);
  document.getElementById('liuAiClose').addEventListener('click', liuCloseAiModal);
  document.getElementById('liuAiGenerate').addEventListener('click', liuGenerateRecipe);
  document.getElementById('liuAiModal').addEventListener('click', function (liuEvent) {
    if (liuEvent.target === document.getElementById('liuAiModal')) {
      liuCloseAiModal();
    }
  });
  document.addEventListener('keydown', function (liuEvent) {
    if (liuEvent.key === 'Escape') {
      liuCloseAiModal();
    }
  });

  liuLoadDetail();
})();
