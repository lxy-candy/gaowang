/*
 * 姓名：刘馨月 | 学号：24001011127 |
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：全站公共脚本，统一请求封装、登录态渲染、导航吸顶、返回顶部、商品卡片渲染
 */
(function () {
  'use strict';

  var liuTokenKey = 'liu_token';
  var liuUserKey = 'liu_user';

  /**
   * HTML 转义，避免拼接商品数据时破坏结构
   */
  function liuEscapeHtml(liuValue) {
    return String(liuValue === undefined || liuValue === null ? '' : liuValue)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /**
   * 本地图片地址统一加 ./ 前缀
   */
  function liuAssetUrl(liuPath) {
    if (!liuPath) {
      return './images/product-1.jpg';
    }
    if (liuPath.charAt(0) === '/') {
      return liuPath;
    }
    return './' + liuPath.replace(/^\.\//, '');
  }

  /**
   * 统一 fetch 封装：自动携带 token，统一 JSON 解析与错误日志
   */
  function liuRequest(liuUrl, liuOptions) {
    var liuConfig = liuOptions ? Object.assign({}, liuOptions) : {};
    var liuHeaders = Object.assign({}, liuConfig.headers || {});
    var liuToken = localStorage.getItem(liuTokenKey);

    if (liuToken) {
      liuHeaders.Authorization = 'Bearer ' + liuToken;
    }
    if (liuConfig.body && typeof liuConfig.body !== 'string') {
      liuHeaders['Content-Type'] = 'application/json';
      liuConfig.body = JSON.stringify(liuConfig.body);
    }
    liuConfig.headers = liuHeaders;
    if (!liuConfig.method) {
      liuConfig.method = 'GET';
    }

    return fetch(liuUrl, liuConfig)
      .then(function (liuResponse) {
        return liuResponse.json();
      })
      .then(function (liuResult) {
        console.log('接口响应[' + liuUrl + ']：', liuResult);
        if (liuResult.code === 401) {
          localStorage.removeItem(liuTokenKey);
          localStorage.removeItem(liuUserKey);
          console.log('登录状态已失效，已清除本地登录信息');
        }
        if (liuResult.code !== 0) {
          var liuError = new Error(liuResult.msg || '请求失败');
          liuError.code = liuResult.code;
          liuError.data = liuResult.data;
          console.error('接口错误[' + liuUrl + ']：', liuResult);
          throw liuError;
        }
        return liuResult.data;
      })
      .catch(function (liuError) {
        if (!liuError || typeof liuError.code !== 'number') {
          console.error('网络请求失败[' + liuUrl + ']：', liuError);
        }
        throw liuError;
      });
  }

  /**
   * 读取本地 JSON 数据
   */
  function liuGetStorage(liuKey, liuDefaultValue) {
    try {
      var liuRaw = localStorage.getItem(liuKey);
      if (!liuRaw) {
        return liuDefaultValue;
      }
      var liuParsed = JSON.parse(liuRaw);
      return liuParsed === null || liuParsed === undefined ? liuDefaultValue : liuParsed;
    } catch (liuError) {
      console.error('读取本地存储失败[' + liuKey + ']：', liuError);
      return liuDefaultValue;
    }
  }

  /**
   * 写入本地 JSON 数据
   */
  function liuSetStorage(liuKey, liuValue) {
    try {
      localStorage.setItem(liuKey, JSON.stringify(liuValue));
      return true;
    } catch (liuError) {
      console.error('写入本地存储失败[' + liuKey + ']：', liuError);
      return false;
    }
  }

  /**
   * 读取当前登录用户
   */
  function liuGetUser() {
    var liuUser = liuGetStorage(liuUserKey, null);
    if (!liuUser || typeof liuUser !== 'object') {
      return null;
    }
    return liuUser;
  }

  /**
   * 生成单个商品卡片 HTML
   */
  function liuRenderProductCard(liuProduct) {
    var liuIsNew = Number(liuProduct.is_new) === 1;
    var liuName = liuEscapeHtml(liuProduct.name);
    var liuCategory = liuEscapeHtml(liuProduct.category_name || '未分类');
    var liuMaterial = liuEscapeHtml(liuProduct.material || '精选原料');
    var liuPrice = Number(liuProduct.price || 0).toFixed(2);
    var liuImage = liuEscapeHtml(liuAssetUrl(liuProduct.cover_img));

    return '' +
      '<a class="liu-product-card" href="./detail.html?id=' + encodeURIComponent(liuProduct.id) + '">' +
        '<div class="liu-product-cover">' +
          '<img src="' + liuImage + '" alt="' + liuName + '" loading="lazy">' +
          (liuIsNew ? '<span class="liu-product-new">新品</span>' : '') +
        '</div>' +
        '<div class="liu-product-body">' +
          '<h3 class="liu-product-name">' + liuName + '</h3>' +
          '<p class="liu-product-meta">' + liuCategory + '</p>' +
          '<p class="liu-product-meta">原料：' + liuMaterial + '</p>' +
          '<p class="liu-product-price">' + liuPrice + '</p>' +
        '</div>' +
      '</a>';
  }

  /**
   * 渲染商品网格，空数据时展示空状态
   */
  function liuRenderProductGrid(liuList, liuContainer, liuEmptyText) {
    if (!liuContainer) {
      return;
    }
    if (!liuList || !liuList.length) {
      liuContainer.innerHTML = '<div class="liu-empty">' + liuEscapeHtml(liuEmptyText || '暂无产品') + '</div>';
      return;
    }
    liuContainer.innerHTML = liuList.map(liuRenderProductCard).join('');
  }

  /**
   * 表单提示信息
   */
  function liuShowFormMsg(liuNode, liuType, liuText) {
    if (!liuNode) {
      return;
    }
    liuNode.className = 'liu-form-msg liu-show ' + (liuType === 'success' ? 'liu-form-msg-success' : 'liu-form-msg-error');
    liuNode.textContent = liuText;
  }

  /**
   * 页头登录态渲染
   */
  function liuRenderHeaderAuth() {
    var liuAuthBox = document.getElementById('liuHeaderAuth');
    var liuUser = liuGetUser();

    if (!liuAuthBox) {
      return;
    }

    if (liuUser && liuUser.username) {
      liuAuthBox.innerHTML = '' +
        '<span class="liu-header-user">你好，<a href="./profile.html">' + liuEscapeHtml(liuUser.username) + '</a></span>' +
        '<button class="liu-btn liu-btn-ghost" id="liuHeaderLogout" type="button">退出</button>';
      document.getElementById('liuHeaderLogout').addEventListener('click', function () {
        liuLogout(true);
      });
    } else {
      liuAuthBox.innerHTML = '' +
        '<a class="liu-btn liu-btn-ghost" href="./login.html">登录</a>' +
        '<a class="liu-btn liu-btn-primary" href="./register.html">注册</a>';
    }
  }

  /**
   * 退出登录
   */
  function liuLogout(liuRedirect) {
    localStorage.removeItem(liuTokenKey);
    localStorage.removeItem(liuUserKey);
    console.log('用户已退出登录');
    if (liuRedirect) {
      window.location.href = './index.html';
    } else {
      liuRenderHeaderAuth();
    }
  }

  /**
   * 导航当前页高亮
   */
  function liuMarkActiveNav() {
    var liuCurrent = window.location.pathname.split('/').pop() || 'index.html';
    var liuLinkList = document.querySelectorAll('.liu-nav-link');

    Array.prototype.forEach.call(liuLinkList, function (liuLink) {
      var liuHref = (liuLink.getAttribute('href') || '').split('/').pop();
      if (liuHref === liuCurrent) {
        liuLink.classList.add('liu-active');
      }
    });
  }

  /**
   * 滚动监听：导航吸顶阴影 + 返回顶部显示
   */
  function liuBindScroll() {
    var liuHeader = document.getElementById('liuHeader');
    var liuBackTop = document.getElementById('liuBackTop');

    function liuHandleScroll() {
      var liuTop = window.pageYOffset || document.documentElement.scrollTop || 0;

      if (liuHeader) {
        liuHeader.classList.toggle('liu-header-scrolled', liuTop > 10);
      }
      if (liuBackTop) {
        liuBackTop.classList.toggle('liu-show', liuTop > 320);
      }
    }

    window.addEventListener('scroll', liuHandleScroll, false);
    liuHandleScroll();
  }

  /**
   * 创建返回顶部按钮
   */
  function liuCreateBackTop() {
    if (document.getElementById('liuBackTop')) {
      return;
    }

    var liuButton = document.createElement('button');
    liuButton.id = 'liuBackTop';
    liuButton.className = 'liu-backtop';
    liuButton.type = 'button';
    liuButton.setAttribute('aria-label', '返回顶部');
    liuButton.innerHTML = '<svg class="liu-icon" viewBox="0 0 24 24" aria-hidden="true"><use href="./fonts/liu-icons.svg#liu-icon-top"></use></svg>';
    liuButton.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    document.body.appendChild(liuButton);
  }

  window.liuEscapeHtml = liuEscapeHtml;
  window.liuAssetUrl = liuAssetUrl;
  window.liuRequest = liuRequest;
  window.liuGetStorage = liuGetStorage;
  window.liuSetStorage = liuSetStorage;
  window.liuGetUser = liuGetUser;
  window.liuRenderProductCard = liuRenderProductCard;
  window.liuRenderProductGrid = liuRenderProductGrid;
  window.liuShowFormMsg = liuShowFormMsg;
  window.liuRenderHeaderAuth = liuRenderHeaderAuth;
  window.liuLogout = liuLogout;

  document.addEventListener('DOMContentLoaded', function () {
    liuCreateBackTop();
    liuRenderHeaderAuth();
    liuMarkActiveNav();
    liuBindScroll();
  });
})();
