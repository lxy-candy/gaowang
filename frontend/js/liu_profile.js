/*
 * 姓名：刘馨月 | 学号：24001011127 |
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：个人中心交互，校验登录态、渲染用户信息、收藏、浏览历史与退出登录
 */
(function () {
  'use strict';

  var liuToken = localStorage.getItem('liu_token');

  if (!liuToken) {
    console.log('当前未登录，跳转到登录页');
    window.location.replace('./login.html?redirect=./profile.html');
    return;
  }

  function liuPadNumber(liuNumber) {
    return liuNumber < 10 ? '0' + liuNumber : String(liuNumber);
  }

  function liuFormatTime(liuTimeStamp) {
    var liuDate = new Date(Number(liuTimeStamp));

    if (isNaN(liuDate.getTime())) {
      return '时间未知';
    }
    return liuDate.getFullYear() + '-' + liuPadNumber(liuDate.getMonth() + 1) + '-' +
      liuPadNumber(liuDate.getDate()) + ' ' + liuPadNumber(liuDate.getHours()) + ':' +
      liuPadNumber(liuDate.getMinutes());
  }

  function liuRenderUser(liuUser) {
    var liuName = liuUser.username || '麦香会员';
    var liuRoleText = liuUser.role === 'admin' ? '管理员' : '普通会员';

    document.getElementById('liuProfileAvatar').textContent = liuName.charAt(0).toUpperCase();
    document.getElementById('liuProfileName').textContent = liuName;
    document.getElementById('liuProfileEmail').textContent = liuUser.email || '未填写邮箱';
    document.getElementById('liuProfileRole').textContent = liuRoleText;
    document.getElementById('liuProfileId').textContent = liuUser.id;
    document.getElementById('liuProfileCreateTime').textContent = liuUser.create_time || '-';
    document.title = liuName + ' 的个人中心 | 麦香面包房';
  }

  function liuLoadUserInfo() {
    liuRequest('/api/user/info')
      .then(function (liuUser) {
        console.log('个人中心用户信息：', liuUser);
        liuRenderUser(liuUser);
        liuSetStorage('liu_user', {
          id: liuUser.id,
          username: liuUser.username,
          email: liuUser.email,
          role: liuUser.role
        });
      })
      .catch(function (liuError) {
        console.error('个人中心用户信息加载失败：', liuError);
        if (liuError.code === 401) {
          window.location.replace('./login.html?redirect=./profile.html');
          return;
        }
        document.getElementById('liuProfileName').textContent = '信息加载失败';
        document.getElementById('liuProfileEmail').textContent = liuError.message || '请稍后重试';
      });
  }

  function liuLoadFavorites() {
    var liuGrid = document.getElementById('liuFavGrid');
    var liuIds = liuGetStorage('liu_favorite_list', []);

    if (!Array.isArray(liuIds)) {
      liuIds = [];
    }
    liuIds = liuIds.map(function (liuId) {
      return Number(liuId);
    }).filter(function (liuId) {
      return isFinite(liuId);
    });

    document.getElementById('liuProfileFavCount').textContent = liuIds.length;
    document.getElementById('liuFavBadge').textContent = liuIds.length + ' 件';

    if (!liuIds.length) {
      liuGrid.innerHTML = '<div class="liu-profile-empty">还没有收藏面包，去产品列表看看吧。</div>';
      return;
    }

    Promise.all(liuIds.map(function (liuId) {
      return liuRequest('/api/product/detail?id=' + encodeURIComponent(liuId)).catch(function (liuError) {
        console.error('收藏产品加载失败[' + liuId + ']：', liuError);
        return null;
      });
    })).then(function (liuProductList) {
      var liuValidList = liuProductList.filter(function (liuProduct) {
        return Boolean(liuProduct);
      });

      console.log('个人中心收藏产品：', liuValidList);
      liuRenderProductGrid(liuValidList, liuGrid, '收藏的产品暂时不可用');
    });
  }

  function liuLoadHistory() {
    var liuList = document.getElementById('liuHistoryList');
    var liuHistory = liuGetStorage('liu_view_history', []);
    var liuUniqueList = [];
    var liuSeen = {};

    if (!Array.isArray(liuHistory)) {
      liuHistory = [];
    }

    liuHistory.sort(function (liuFirst, liuSecond) {
      return Number(liuSecond.viewTimeStamp || 0) - Number(liuFirst.viewTimeStamp || 0);
    });

    liuHistory.forEach(function (liuItem) {
      var liuProductId = Number(liuItem && liuItem.productId);

      if (isFinite(liuProductId) && !liuSeen[liuProductId]) {
        liuSeen[liuProductId] = true;
        liuUniqueList.push(liuItem);
      }
    });

    liuUniqueList = liuUniqueList.slice(0, 8);
    document.getElementById('liuProfileHistoryCount').textContent = liuHistory.length;
    document.getElementById('liuHistoryBadge').textContent = liuUniqueList.length + ' 条';

    if (!liuUniqueList.length) {
      liuList.innerHTML = '<div class="liu-profile-empty">还没有浏览记录，去逛逛新鲜出炉的面包吧。</div>';
      return;
    }

    Promise.all(liuUniqueList.map(function (liuItem) {
      return liuRequest('/api/product/detail?id=' + encodeURIComponent(liuItem.productId))
        .then(function (liuProduct) {
          return { liuProduct: liuProduct, liuViewTimeStamp: liuItem.viewTimeStamp };
        })
        .catch(function (liuError) {
          console.error('浏览历史产品加载失败[' + liuItem.productId + ']：', liuError);
          return null;
        });
    })).then(function (liuRecordList) {
      var liuHtml = '';

      liuRecordList = liuRecordList.filter(function (liuRecord) {
        return Boolean(liuRecord);
      });

      console.log('个人中心浏览历史：', liuRecordList);

      if (!liuRecordList.length) {
        liuList.innerHTML = '<div class="liu-profile-empty">浏览记录中的产品暂时不可用。</div>';
        return;
      }

      liuRecordList.forEach(function (liuRecord) {
        var liuProduct = liuRecord.liuProduct;

        liuHtml += '' +
          '<a class="liu-history-item" href="./detail.html?id=' + encodeURIComponent(liuProduct.id) + '">' +
            '<span class="liu-history-thumb"><img src="' + liuEscapeHtml(liuAssetUrl(liuProduct.cover_img)) + '" alt="' + liuEscapeHtml(liuProduct.name) + '" loading="lazy"></span>' +
            '<span class="liu-history-info">' +
              '<span class="liu-history-name">' + liuEscapeHtml(liuProduct.name) + '</span>' +
              '<span class="liu-history-meta">' + liuEscapeHtml(liuProduct.category_name || '未分类') +
                ' · 浏览于 ' + liuFormatTime(liuRecord.liuViewTimeStamp) + '</span>' +
            '</span>' +
            '<span class="liu-history-price">' + Number(liuProduct.price || 0).toFixed(2) + '</span>' +
          '</a>';
      });

      liuList.innerHTML = liuHtml;
    });
  }

  document.getElementById('liuProfileLogout').addEventListener('click', function () {
    window.liuLogout(true);
  });

  liuLoadUserInfo();
  liuLoadFavorites();
  liuLoadHistory();
})();
