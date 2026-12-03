/*
 * 姓名：刘馨月 | 学号：24001011127 |
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：后台分类管理逻辑：列表加载、搜索、分页、新增/编辑弹窗、删除二次确认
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
    editingId: null
  };

  var liuTbody = document.getElementById('liuCategoryTbody');
  var liuKwInput = document.getElementById('liuCategoryKw');
  var liuPageInfo = document.getElementById('liuCategoryPageInfo');
  var liuPageNums = document.getElementById('liuCategoryNums');
  var liuPrevBtn = document.getElementById('liuCategoryPrev');
  var liuNextBtn = document.getElementById('liuCategoryNext');
  var liuMask = document.getElementById('liuCategoryMask');
  var liuForm = document.getElementById('liuCategoryForm');
  var liuModalTitle = document.getElementById('liuCategoryModalTitle');
  var liuSubmitBtn = document.getElementById('liuCategorySubmitBtn');
  var liuNameInput = document.getElementById('liuFormCatName');
  var liuSortInput = document.getElementById('liuFormCatSort');

  /* ---------------------------- 列表渲染 ---------------------------- */

  function liuFindCategory(liuId) {
    var liuFound = null;
    liuState.list.forEach(function (liuItem) {
      if (String(liuItem.id) === String(liuId)) {
        liuFound = liuItem;
      }
    });
    return liuFound;
  }

  function liuRenderTable() {
    if (!liuState.list.length) {
      liuTbody.innerHTML = '<tr><td colspan="5" class="liu-admin-empty">暂无符合条件的分类数据</td></tr>';
      return;
    }

    liuTbody.innerHTML = liuState.list
      .map(function (liuItem) {
        return (
          '<tr>' +
          '<td>' + liuItem.id + '</td>' +
          '<td><strong class="liu-admin-name">' + window.liuAdminEscapeHtml(liuItem.cat_name) + '</strong></td>' +
          '<td>' + liuItem.sort + '</td>' +
          '<td>' + liuItem.product_count + ' 个产品</td>' +
          '<td><div class="liu-admin-row-actions">' +
          '<button class="liu-admin-link-btn" type="button" data-liu-action="edit" data-id="' + liuItem.id + '">编辑</button>' +
          '<button class="liu-admin-link-btn liu-is-danger" type="button" data-liu-action="delete" data-id="' + liuItem.id + '">删除</button>' +
          '</div></td>' +
          '</tr>'
        );
      })
      .join('');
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
      '/api/admin/category/list?page=' + liuState.page +
      '&size=' + liuState.size +
      '&kw=' + encodeURIComponent(liuState.kw);

    return window
      .liuAdminFetch(liuUrl)
      .then(function (liuData) {
        liuState.total = Number(liuData.total) || 0;
        liuState.list = liuData.list || [];
        liuRenderTable();
        liuRenderPager();
        console.log('分类列表数据：', liuData);
      })
      .catch(function (liuError) {
        console.error('分类列表加载失败：', liuError);
        liuTbody.innerHTML = '<tr><td colspan="5" class="liu-admin-empty">分类数据加载失败</td></tr>';
        window.liuAdminToast('分类列表加载失败：' + liuError.message, 'error');
      });
  }

  /* ---------------------------- 弹窗 ---------------------------- */

  function liuOpenModal(liuCategory) {
    liuState.editingId = liuCategory ? liuCategory.id : null;
    liuModalTitle.textContent = liuCategory ? '编辑分类' : '新增分类';
    liuNameInput.value = liuCategory ? liuCategory.cat_name || '' : '';
    liuSortInput.value = liuCategory ? liuCategory.sort : '';

    liuMask.classList.add('liu-is-open');
    document.body.style.overflow = 'hidden';
    window.setTimeout(function () {
      liuNameInput.focus();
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

    var liuName = liuNameInput.value.trim();
    if (!liuName) {
      window.liuAdminToast('请填写分类名称', 'error');
      liuNameInput.focus();
      return;
    }

    var liuSortText = liuSortInput.value.trim();
    var liuSort = 0;
    if (liuSortText !== '') {
      liuSort = Number(liuSortText);
      if (!isFinite(liuSort) || Math.floor(liuSort) !== liuSort) {
        window.liuAdminToast('排序值必须为整数', 'error');
        liuSortInput.focus();
        return;
      }
    }

    var liuIsEdit = liuState.editingId !== null;
    var liuUrl = liuIsEdit ? '/api/admin/category/' + liuState.editingId : '/api/admin/category/add';

    window.liuAdminSetLoading(liuSubmitBtn, true, '保存中…');
    window
      .liuAdminFetch(liuUrl, {
        method: liuIsEdit ? 'PUT' : 'POST',
        body: { cat_name: liuName, sort: liuSort }
      })
      .then(function () {
        window.liuAdminToast(liuIsEdit ? '分类修改成功' : '分类新增成功', 'success');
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
    var liuCategory = liuFindCategory(liuId);
    if (!liuCategory) {
      return;
    }

    window.liuAdminConfirm('确定要删除分类「' + liuCategory.cat_name + '」吗？', '删除分类').then(function (liuConfirmed) {
      if (!liuConfirmed) {
        return;
      }
      window
        .liuAdminFetch('/api/admin/category/' + liuId, { method: 'DELETE' })
        .then(function () {
          window.liuAdminToast('分类删除成功', 'success');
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

  document.getElementById('liuCategoryAddBtn').addEventListener('click', function () {
    liuOpenModal(null);
  });
  document.getElementById('liuCategorySearchBtn').addEventListener('click', liuHandleSearch);
  document.getElementById('liuCategoryResetBtn').addEventListener('click', function () {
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
      liuOpenModal(liuFindCategory(liuId));
    } else {
      liuHandleDelete(liuId);
    }
  });

  document.getElementById('liuCategoryModalClose').addEventListener('click', liuCloseModal);
  document.getElementById('liuCategoryCancelBtn').addEventListener('click', liuCloseModal);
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

  liuLoadList();
})();
