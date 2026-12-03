/*
 * 姓名：刘馨月 | 学号：24001011127 |
 * 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 说明：后台仪表盘逻辑：加载统计接口数据并渲染 ECharts 图表与统计卡片
 */

(function () {
  'use strict';

  if (!window.liuAdminGuard()) {
    return;
  }

  var liuUser = window.liuAdminGetUser();
  var liuWelcomeNode = document.getElementById('liuAdminWelcome');
  var liuProductNode = document.getElementById('liuStatProduct');
  var liuCategoryNode = document.getElementById('liuStatCategory');
  var liuCategoryChartBox = document.getElementById('liuCategoryChart');
  var liuRegisterChartBox = document.getElementById('liuRegisterChart');
  var liuCategoryChart = null;
  var liuRegisterChart = null;

  if (liuWelcomeNode && liuUser && liuUser.username) {
    liuWelcomeNode.textContent = liuUser.username;
  }

  function liuShowChartEmpty(liuBox, liuMessage) {
    if (!liuBox) {
      return;
    }
    liuBox.innerHTML = '<div class="liu-admin-chart-empty">' + window.liuAdminEscapeHtml(liuMessage) + '</div>';
  }

  /**
   * 各分类产品数量柱状图
   */
  function liuRenderCategoryChart(liuList) {
    if (!window.echarts) {
      console.error('ECharts 未加载，无法渲染分类图表');
      liuShowChartEmpty(liuCategoryChartBox, '图表库加载失败');
      return;
    }
    if (!liuList || !liuList.length) {
      liuShowChartEmpty(liuCategoryChartBox, '暂无分类统计数据');
      return;
    }

    liuCategoryChart = window.echarts.init(liuCategoryChartBox);
    var liuNames = liuList.map(function (liuItem) {
      return liuItem.name;
    });
    var liuValues = liuList.map(function (liuItem) {
      return Number(liuItem.value) || 0;
    });

    liuCategoryChart.setOption({
      color: ['#c47a3d'],
      grid: { left: 14, right: 18, top: 40, bottom: 10, containLabel: true },
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
        backgroundColor: '#fffdf9',
        borderColor: '#ecdcc8',
        textStyle: { color: '#4a3323' }
      },
      xAxis: {
        type: 'category',
        data: liuNames,
        axisTick: { show: false },
        axisLine: { lineStyle: { color: '#e7d5c0' } },
        axisLabel: {
          color: '#8a715a',
          interval: 0,
          rotate: liuNames.length > 6 ? 24 : 0
        }
      },
      yAxis: {
        type: 'value',
        minInterval: 1,
        axisLabel: { color: '#8a715a' },
        splitLine: { lineStyle: { color: '#f2e5d5' } }
      },
      series: [
        {
          name: '产品数量',
          type: 'bar',
          barWidth: '46%',
          data: liuValues,
          itemStyle: {
            borderRadius: [8, 8, 0, 0],
            color: new window.echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: '#d99a5c' },
              { offset: 1, color: '#b96f33' }
            ])
          },
          label: { show: true, position: 'top', color: '#7a5a3c', fontSize: 12 }
        }
      ]
    });
  }

  /**
   * 近 7 天注册用户折线图
   */
  function liuRenderRegisterChart(liuList) {
    if (!window.echarts) {
      console.error('ECharts 未加载，无法渲染注册趋势图');
      liuShowChartEmpty(liuRegisterChartBox, '图表库加载失败');
      return;
    }
    if (!liuList || !liuList.length) {
      liuShowChartEmpty(liuRegisterChartBox, '暂无注册统计数据');
      return;
    }

    liuRegisterChart = window.echarts.init(liuRegisterChartBox);
    var liuDates = liuList.map(function (liuItem) {
      return String(liuItem.date || '').slice(5);
    });
    var liuValues = liuList.map(function (liuItem) {
      return Number(liuItem.value) || 0;
    });

    liuRegisterChart.setOption({
      grid: { left: 14, right: 22, top: 40, bottom: 10, containLabel: true },
      tooltip: {
        trigger: 'axis',
        backgroundColor: '#fffdf9',
        borderColor: '#ecdcc8',
        textStyle: { color: '#4a3323' }
      },
      xAxis: {
        type: 'category',
        boundaryGap: false,
        data: liuDates,
        axisTick: { show: false },
        axisLine: { lineStyle: { color: '#e7d5c0' } },
        axisLabel: { color: '#8a715a' }
      },
      yAxis: {
        type: 'value',
        minInterval: 1,
        axisLabel: { color: '#8a715a' },
        splitLine: { lineStyle: { color: '#f2e5d5' } }
      },
      series: [
        {
          name: '新增注册',
          type: 'line',
          smooth: true,
          symbol: 'circle',
          symbolSize: 7,
          data: liuValues,
          lineStyle: { width: 3, color: '#b96f33' },
          itemStyle: { color: '#c47a3d', borderColor: '#fffdf9', borderWidth: 2 },
          areaStyle: {
            color: new window.echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: 'rgba(196, 122, 61, 0.32)' },
              { offset: 1, color: 'rgba(196, 122, 61, 0.02)' }
            ])
          },
          label: { show: true, position: 'top', color: '#8a6a4c', fontSize: 12 }
        }
      ]
    });
  }

  function liuLoadDashboard() {
    Promise.all([
      window.liuAdminFetch('/api/admin/stat/data'),
      window.liuAdminFetch('/api/admin/product/list?page=1&size=1'),
      window.liuAdminFetch('/api/admin/category/list?page=1&size=1')
    ])
      .then(function (liuResultList) {
        var liuStatData = liuResultList[0] || {};
        var liuProductData = liuResultList[1] || {};
        var liuCategoryData = liuResultList[2] || {};

        if (liuProductNode) {
          liuProductNode.textContent = Number(liuProductData.total) || 0;
        }
        if (liuCategoryNode) {
          liuCategoryNode.textContent = Number(liuCategoryData.total) || 0;
        }

        liuRenderCategoryChart(liuStatData.categoryStat || []);
        liuRenderRegisterChart(liuStatData.registerStat || []);
        console.log('仪表盘统计数据：', liuStatData);
      })
      .catch(function (liuError) {
        console.error('仪表盘数据加载失败：', liuError);
        window.liuAdminToast('数据加载失败：' + liuError.message, 'error');
        liuShowChartEmpty(liuCategoryChartBox, '数据加载失败');
        liuShowChartEmpty(liuRegisterChartBox, '数据加载失败');
      });
  }

  window.addEventListener('resize', function () {
    if (liuCategoryChart) {
      liuCategoryChart.resize();
    }
    if (liuRegisterChart) {
      liuRegisterChart.resize();
    }
  });

  liuLoadDashboard();
})();
