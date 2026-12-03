/*
 * 姓名：刘馨月 | 学号：24001011127 |
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：后台产品管理逻辑：列表加载、搜索、分页、新增/编辑弹窗、删除二次确认
 */

(function () {
  'use strict';

  if (!window.liuAdminGuard()) {
    return;
  }

  var liuState = {
    page: 1,
    size: 8,
    kw: '',
    total: 0,
    list: [],
    categories: [],
    editingId: null
  };

  var liuTbody = document.getElementById('liuProductTbody');
  var liuKwInput = document.getElementById('liuProductKw');
  var liuPageInfo = document.getElementById('liuProductPageInfo');
  var liuPageNums = document.getElementById('liuProductNums');
  var liuPrevBtn = document.getElementById('liuProductPrev');
  var liuNextBtn = document.getElementById('liuProductNext');
  var liuMask = document.getElementById('liuProductMask');
  var liuForm = document.getElementById('liuProductForm');
  var liuModalTitle = document.getElementById('liuProductModalTitle');
  var liuSubmitBtn = document.getElementById('liuProductSubmitBtn');
  var liuCategorySelect = document.getElementById('liuFormCategory');

  /* ---------------------------- 工具函数 ---------------------------- */

  function liuCoverUrl(liuPath) {
    if (!liuPath) {
      return '';
    }
    if (/^(https?:)?\/\//i.test(liuPath) || liuPath.indexOf('data:') === 0) {
      return liuPath;
    }
    if (liuPath.indexOf('../') === 0 || liuPath.charAt(0) === '/') {
      return liuPath;
    }
    return '../' + liuPath.replace(/^\.\//, '');
  }

  function liuFindProduct(liuId) {
    var liuFound = null;
    liuState.list.forEach(function (liuItem) {
      if (String(liuItem.id) === String(liuId)) {
        liuFound = liuItem;
      }
    });
    return liuFound;
  }

  /* ---------------------------- 分类下拉 ---------------------------- */

  function liuLoadCategories() {
    return window
      .liuAdminFetch('/api/category/list')
      .then(function (liuData) {
        liuState.categories = (liuData && liuData.list) || [];
        var liuOptions = ['<option value="">未分类</option>'];
        liuState.categories.forEach(function (liuItem) {
          liuOptions.push('<option value="' + liuItem.id + '">' + window.liuAdminEscapeHtml(liuItem.cat_name) + '</option>');
        });
        liuCategorySelect.innerHTML = liuOptions.join('');
      })
      .catch(function (liuError) {
        console.error('分类下拉加载失败：', liuError);
        window.liuAdminToast('分类下拉加载失败：' + liuError.message, 'error');
      });
  }

  /* ---------------------------- 列表渲染 ---------------------------- */

  function liuRenderTable() {
    if (!liuState.list.length) {
      liuTbody.innerHTML = '<tr><td colspan="8" class="liu-admin-empty">暂无符合条件的产品数据</td></tr>';
      return;
    }

    var liuRows = liuState.list.map(function (liuItem) {
      var liuCover = liuCoverUrl(liuItem.cover_img);
      var liuCoverHtml = liuCover
        ? '<img class="liu-admin-thumb" src="' + window.liuAdminEscapeHtml(liuCover) + '" alt="' + window.liuAdminEscapeHtml(liuItem.name) + '">'
        : '<span class="liu-admin-thumb-empty">无图</span>';
      var liuNewHtml = Number(liuItem.is_new) === 1
        ? '<span class="liu-admin-badge liu-is-new">新品</span>'
        : '<span class="liu-admin-badge liu-is-normal">常规</span>';
      var liuCategoryHtml = liuItem.category_name
        ? window.liuAdminEscapeHtml(liuItem.category_name)
        : '<span class="liu-admin-muted">未分类</span>';

      return (
        '<tr>' +
        '<td>' + liuItem.id + '</td>' +
        '<td>' + liuCoverHtml + '</td>' +
        '<td><strong class="liu-admin-name">' + window.liuAdminEscapeHtml(liuItem.name) + '</strong></td>' +
        '<td>' + liuCategoryHtml + '</td>' +
        '<td>￥' + (Number(liuItem.price) || 0).toFixed(2) + '</td>' +
        '<td>' + liuNewHtml + '</td>' +
        '<td class="liu-admin-time">' + window.liuAdminEscapeHtml(liuItem.create_time || '') + '</td>' +
        '<td><div class="liu-admin-row-actions">' +
        '<button class="liu-admin-link-btn" type="button" data-liu-action="edit" data-id="' + liuItem.id + '">编辑</button>' +
        '<button class="liu-admin-link-btn liu-is-danger" type="button" data-liu-action="delete" data-id="' + liuItem.id + '">删除</button>' +
        '</div></td>' +
        '</tr>'
      );
    });

    liuTbody.innerHTML = liuRows.join('');

    Array.prototype.forEach.call(liuTbody.querySelectorAll('img.liu-admin-thumb'), function (liuImg) {
      liuImg.addEventListener('error', function () {
        liuImg.parentNode.innerHTML = '<span class="liu-admin-thumb-empty">加载失败</span>';
      });
    });
  }

  function liuRenderPager() {
    var liuTotalPages = Math.max(1, Math.ceil(liuState.total / liuState.size));

    liuPageInfo.textContent = '共 ' + liuState.total + ' 条 · 第 ' + liuState.page + ' / ' + liuTotalPages + ' 页';
    liuPrevBtn.disabled = liuState.page <= 1;
    liuNextBtn.disabled = liuState.page >= liuTotalPages;

    var liuStart = Math.max(1, Math.min(liuState.page - 2, liuTotalPages - 4));
    var liuEnd = Math.min(liuTotalPages, liuStart + 4);
    var liuParts = [];

    if (liuStart > 1) {
      liuParts.push('<button class="liu-admin-page-btn" type="button" data-page="1">1</button>');
      if (liuStart > 2) {
        liuParts.push('<span class="liu-admin-page-ellipsis">…</span>');
      }
    }
    for (var liuIndex = liuStart; liuIndex <= liuEnd; liuIndex++) {
      liuParts.push(
        '<button class="liu-admin-page-btn' + (liuIndex === liuState.page ? ' liu-is-active' : '') +
        '" type="button" data-page="' + liuIndex + '">' + liuIndex + '</button>'
      );
    }
    if (liuEnd < liuTotalPages) {
      if (liuEnd < liuTotalPages - 1) {
        liuParts.push('<span class="liu-admin-page-ellipsis">…</span>');
      }
      liuParts.push('<button class="liu-admin-page-btn" type="button" data-page="' + liuTotalPages + '">' + liuTotalPages + '</button>');
    }

    liuPageNums.innerHTML = liuParts.join('');
  }

  function liuLoadList() {
    var liuUrl =
      '/api/admin/product/list?page=' + liuState.page +
      '&size=' + liuState.size +
      '&kw=' + encodeURIComponent(liuState.kw);

    return window
      .liuAdminFetch(liuUrl)
      .then(function (liuData) {
        liuState.total = Number(liuData.total) || 0;
        liuState.list = liuData.list || [];
        liuRenderTable();
        liuRenderPager();
        console.log('产品列表数据：', liuData);
      })
      .catch(function (liuError) {
        console.error('产品列表加载失败：', liuError);
        liuTbody.innerHTML = '<tr><td colspan="8" class="liu-admin-empty">产品数据加载失败</td></tr>';
        window.liuAdminToast('产品列表加载失败：' + liuError.message, 'error');
      });
  }

  /* ---------------------------- 弹窗 ---------------------------- */

  function liuOpenModal(liuProduct) {
    liuState.editingId = liuProduct ? liuProduct.id : null;
    liuModalTitle.textContent = liuProduct ? '编辑产品' : '新增产品';

    document.getElementById('liuFormName').value = liuProduct ? liuProduct.name || '' : '';
    document.getElementById('liuFormPrice').value = liuProduct ? liuProduct.price : '';
    document.getElementById('liuFormCover').value = liuProduct ? liuProduct.cover_img || '' : '';
    document.getElementById('liuFormMaterial').value = liuProduct ? liuProduct.material || '' : '';
    document.getElementById('liuFormBake').value = liuProduct ? liuProduct.bake_temp || '' : '';
    document.getElementById('liuFormDesc').value = liuProduct ? liuProduct.description || '' : '';
    document.getElementById('liuFormIsNew').checked = liuProduct ? Number(liuProduct.is_new) === 1 : false;
    liuCategorySelect.value = liuProduct && liuProduct.category_id ? String(liuProduct.category_id) : '';

    liuMask.classList.add('liu-is-open');
    document.body.style.overflow = 'hidden';
    window.setTimeout(function () {
      document.getElementById('liuFormName').focus();
    }, 60);
  }

  function liuCloseModal() {
    liuMask.classList.remove('liu-is-open');
    document.body.style.overflow = '';
    liuForm.reset();
    liuState.editingId = null;
  }

  function liuHandleSubmit(liuEvent) {
    liuEvent.preventDefault();

    var liuName = document.getElementById('liuFormName').value.trim();
    var liuPriceText = document.getElementById('liuFormPrice').value.trim();
    var liuPrice = Number(liuPriceText);

    if (!liuName) {
      window.liuAdminToast('请填写产品名称', 'error');
      document.getElementById('liuFormName').focus();
      return;
    }
    if (liuPriceText === '' || !isFinite(liuPrice) || liuPrice < 0) {
      window.liuAdminToast('请填写合法价格（不小于 0）', 'error');
      document.getElementById('liuFormPrice').focus();
      return;
    }

    var liuPayload = {
      name: liuName,
      cover_img: document.getElementById('liuFormCover').value.trim(),
      price: liuPrice,
      category_id: liuCategorySelect.value === '' ? null : Number(liuCategorySelect.value),
      material: document.getElementById('liuFormMaterial').value.trim(),
      bake_temp: document.getElementById('liuFormBake').value.trim(),
      description: document.getElementById('liuFormDesc').value.trim(),
      is_new: document.getElementById('liuFormIsNew').checked ? 1 : 0
    };

    var liuIsEdit = liuState.editingId !== null;
    var liuUrl = liuIsEdit ? '/api/admin/product/' + liuState.editingId : '/api/admin/product/add';

    window.liuAdminSetLoading(liuSubmitBtn, true, '保存中…');
    window
      .liuAdminFetch(liuUrl, {
        method: liuIsEdit ? 'PUT' : 'POST',
        body: liuPayload
      })
      .then(function () {
        window.liuAdminToast(liuIsEdit ? '产品修改成功' : '产品新增成功', 'success');
        liuCloseModal();
        if (!liuIsEdit) {
          liuState.page = 1;
        }
        return liuLoadList();
      })
      .catch(function (liuError) {
        window.liuAdminToast((liuIsEdit ? '修改失败：' : '新增失败：') + liuError.message, 'error');
      })
      .then(function () {
        window.liuAdminSetLoading(liuSubmitBtn, false);
      });
  }

  function liuHandleDelete(liuId) {
    var liuProduct = liuFindProduct(liuId);
    if (!liuProduct) {
      return;
    }

    window.liuAdminConfirm('确定要删除产品「' + liuProduct.name + '」吗？删除后无法恢复。', '删除产品').then(function (liuConfirmed) {
      if (!liuConfirmed) {
        return;
      }
      window
        .liuAdminFetch('/api/admin/product/' + liuId, { method: 'DELETE' })
        .then(function () {
          window.liuAdminToast('产品删除成功', 'success');
          if (liuState.list.length === 1 && liuState.page > 1) {
            liuState.page -= 1;
          }
          return liuLoadList();
        })
        .catch(function (liuError) {
          window.liuAdminToast('删除失败：' + liuError.message, 'error');
        });
    });
  }

  /* ---------------------------- 事件绑定 ---------------------------- */

  function liuHandleSearch() {
    liuState.kw = liuKwInput.value.trim();
    liuState.page = 1;
    liuLoadList();
  }

  document.getElementById('liuProductAddBtn').addEventListener('click', function () {
    liuOpenModal(null);
  });
  document.getElementById('liuProductSearchBtn').addEventListener('click', liuHandleSearch);
  document.getElementById('liuProductResetBtn').addEventListener('click', function () {
    liuKwInput.value = '';
    liuState.kw = '';
    liuState.page = 1;
    liuLoadList();
  });
  liuKwInput.addEventListener('keydown', function (liuEvent) {
    if (liuEvent.key === 'Enter') {
      liuHandleSearch();
    }
  });

  liuPrevBtn.addEventListener('click', function () {
    if (liuState.page > 1) {
      liuState.page -= 1;
      liuLoadList();
    }
  });
  liuNextBtn.addEventListener('click', function () {
    var liuTotalPages = Math.max(1, Math.ceil(liuState.total / liuState.size));
    if (liuState.page < liuTotalPages) {
      liuState.page += 1;
      liuLoadList();
    }
  });
  liuPageNums.addEventListener('click', function (liuEvent) {
    var liuPage = liuEvent.target.getAttribute('data-page');
    if (liuPage) {
      liuState.page = Number(liuPage);
      liuLoadList();
    }
  });

  liuTbody.addEventListener('click', function (liuEvent) {
    var liuButton = liuEvent.target.closest('[data-liu-action]');
    if (!liuButton) {
      return;
    }
    var liuId = liuButton.getAttribute('data-id');
    if (liuButton.getAttribute('data-liu-action') === 'edit') {
      liuOpenModal(liuFindProduct(liuId));
    } else {
      liuHandleDelete(liuId);
    }
  });

  document.getElementById('liuProductModalClose').addEventListener('click', liuCloseModal);
  document.getElementById('liuProductCancelBtn').addEventListener('click', liuCloseModal);
  liuMask.addEventListener('click', function (liuEvent) {
    if (liuEvent.target === liuMask) {
      liuCloseModal();
    }
  });
  document.addEventListener('keydown', function (liuEvent) {
    if (liuEvent.key === 'Escape' && liuMask.classList.contains('liu-is-open')) {
      liuCloseModal();
    }
  });
  liuForm.addEventListener('submit', liuHandleSubmit);

  /* ---------------------------- 初始化 ---------------------------- */

  liuLoadCategories().then(function () {
    return liuLoadList();
  });
})();
