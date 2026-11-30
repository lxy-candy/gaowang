/*
 * 姓名：刘馨月 | 学号：24001011127 |
 * 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 说明：首页 canvas 粒子背景动画、导航数量统计与后端连通检测
 */
(function () {
  'use strict';

  var liuCanvas = document.getElementById('liuBgCanvas');
  if (!liuCanvas) {
    console.error('未找到背景画布元素 #liuBgCanvas');
    return;
  }

  var liuCtx = liuCanvas.getContext('2d');
  var liuColorList = ['110, 231, 255', '167, 139, 250', '255, 134, 200'];
  var liuLinkDistance = 140;
  var liuPointerDistance = 190;
  var liuWidth = 0;
  var liuHeight = 0;
  var liuParticleList = [];
  var liuPointer = { liuX: -9999, liuY: -9999 };
  var liuFrameId = 0;
  var liuResizeTimer = 0;
  var liuReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 按屏幕面积生成粒子，避免粒子过多导致卡顿
  function liuCreateParticles() {
    var liuCount = Math.min(120, Math.max(36, Math.round((liuWidth * liuHeight) / 15000)));
    var liuIndex = 0;
    liuParticleList = [];

    for (liuIndex = 0; liuIndex < liuCount; liuIndex = liuIndex + 1) {
      liuParticleList.push({
        liuX: Math.random() * liuWidth,
        liuY: Math.random() * liuHeight,
        liuVx: (Math.random() - 0.5) * 0.36,
        liuVy: (Math.random() - 0.5) * 0.36,
        liuRadius: Math.random() * 1.6 + 0.6,
        liuColor: liuColorList[Math.floor(Math.random() * liuColorList.length)]
      });
    }
  }

  function liuResizeCanvas() {
    var liuDpr = window.devicePixelRatio || 1;
    liuWidth = window.innerWidth;
    liuHeight = window.innerHeight;
    liuCanvas.width = Math.round(liuWidth * liuDpr);
    liuCanvas.height = Math.round(liuHeight * liuDpr);
    liuCanvas.style.width = liuWidth + 'px';
    liuCanvas.style.height = liuHeight + 'px';
    // 高分屏下按设备像素比缩放，避免粒子发虚
    liuCtx.setTransform(liuDpr, 0, 0, liuDpr, 0, 0);
    liuCreateParticles();
  }

  function liuDrawFrame() {
    var liuIndex = 0;
    var liuOuter = 0;
    var liuInner = 0;

    liuCtx.clearRect(0, 0, liuWidth, liuHeight);

    // 绘制粒子并更新位置
    for (liuIndex = 0; liuIndex < liuParticleList.length; liuIndex = liuIndex + 1) {
      var liuParticle = liuParticleList[liuIndex];

      if (!liuReducedMotion) {
        liuParticle.liuX = liuParticle.liuX + liuParticle.liuVx;
        liuParticle.liuY = liuParticle.liuY + liuParticle.liuVy;
      }

      if (liuParticle.liuX < -30) {
        liuParticle.liuX = liuWidth + 30;
      }
      if (liuParticle.liuX > liuWidth + 30) {
        liuParticle.liuX = -30;
      }
      if (liuParticle.liuY < -30) {
        liuParticle.liuY = liuHeight + 30;
      }
      if (liuParticle.liuY > liuHeight + 30) {
        liuParticle.liuY = -30;
      }

      liuCtx.beginPath();
      liuCtx.arc(liuParticle.liuX, liuParticle.liuY, liuParticle.liuRadius, 0, Math.PI * 2);
      liuCtx.fillStyle = 'rgba(' + liuParticle.liuColor + ', 0.85)';
      liuCtx.fill();
    }

    // 粒子之间的连线
    for (liuOuter = 0; liuOuter < liuParticleList.length; liuOuter = liuOuter + 1) {
      for (liuInner = liuOuter + 1; liuInner < liuParticleList.length; liuInner = liuInner + 1) {
        var liuFirst = liuParticleList[liuOuter];
        var liuSecond = liuParticleList[liuInner];
        var liuDx = liuFirst.liuX - liuSecond.liuX;
        var liuDy = liuFirst.liuY - liuSecond.liuY;
        var liuDistance = Math.sqrt(liuDx * liuDx + liuDy * liuDy);

        if (liuDistance < liuLinkDistance) {
          liuCtx.beginPath();
          liuCtx.moveTo(liuFirst.liuX, liuFirst.liuY);
          liuCtx.lineTo(liuSecond.liuX, liuSecond.liuY);
          liuCtx.strokeStyle = 'rgba(130, 190, 255, ' + ((1 - liuDistance / liuLinkDistance) * 0.32).toFixed(3) + ')';
          liuCtx.lineWidth = 0.7;
          liuCtx.stroke();
        }
      }
    }

    // 鼠标与附近粒子的连线
    for (liuIndex = 0; liuIndex < liuParticleList.length; liuIndex = liuIndex + 1) {
      var liuNearPoint = liuParticleList[liuIndex];
      var liuPointerDx = liuNearPoint.liuX - liuPointer.liuX;
      var liuPointerDy = liuNearPoint.liuY - liuPointer.liuY;
      var liuPointerGap = Math.sqrt(liuPointerDx * liuPointerDx + liuPointerDy * liuPointerDy);

      if (liuPointerGap < liuPointerDistance) {
        liuCtx.beginPath();
        liuCtx.moveTo(liuNearPoint.liuX, liuNearPoint.liuY);
        liuCtx.lineTo(liuPointer.liuX, liuPointer.liuY);
        liuCtx.strokeStyle = 'rgba(255, 134, 200, ' + ((1 - liuPointerGap / liuPointerDistance) * 0.45).toFixed(3) + ')';
        liuCtx.lineWidth = 0.8;
        liuCtx.stroke();
      }
    }

    liuFrameId = window.requestAnimationFrame(liuDrawFrame);
  }

  // 统计导航中已完成的页面数量
  function liuCountPages() {
    var liuCountNode = document.getElementById('liuPageCount');
    var liuLinkList = document.querySelectorAll('.liu-nav-grid a');
    if (liuCountNode) {
      liuCountNode.textContent = '共 ' + liuLinkList.length + ' 个页面';
    }
  }

  // 检测后端服务与数据库状态，结果输出到浏览器控制台
  function liuCheckServer() {
    var liuStateNode = document.getElementById('liuServerState');

    fetch('/api/health')
      .then(function (liuResponse) {
        return liuResponse.json();
      })
      .then(function (liuResult) {
        console.log('后端健康检查结果：', liuResult);
        if (!liuStateNode) {
          return;
        }
        if (liuResult.code === 0) {
          liuStateNode.textContent = '后端服务已连接 · 数据库' + (liuResult.data.database ? '已就绪' : '待初始化');
          liuStateNode.classList.add('liu-server-state-ok');
        } else {
          liuStateNode.textContent = '后端服务响应异常';
        }
      })
      .catch(function (liuError) {
        console.error('后端健康检查失败：', liuError);
        if (liuStateNode) {
          liuStateNode.textContent = '未连接后端服务（端口 1127）';
        }
      });
  }

  window.addEventListener('resize', function () {
    window.clearTimeout(liuResizeTimer);
    liuResizeTimer = window.setTimeout(function () {
      liuResizeCanvas();
    }, 160);
  });

  window.addEventListener('mousemove', function (liuEvent) {
    liuPointer.liuX = liuEvent.clientX;
    liuPointer.liuY = liuEvent.clientY;
  });

  document.addEventListener('mouseleave', function () {
    liuPointer.liuX = -9999;
    liuPointer.liuY = -9999;
  });

  liuResizeCanvas();
  liuDrawFrame();
  liuCountPages();
  liuCheckServer();
})();
