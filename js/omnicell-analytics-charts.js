(function () {
  "use strict";

  var root = document.documentElement;
  var palette = {
    green: cssVar("--omni-green", "#0ddbb9"),
    greenDark: cssVar("--omni-green-dark", "#087966"),
    greenMid: cssVar("--omni-green-mid", "#0aa88e"),
    yellow: "#fcd53b",
    red: "#ee5b5b",
    ink: "#183a35",
    muted: "#6a7c77",
    grid: "rgba(24, 58, 53, .08)"
  };

  function cssVar(name, fallback) {
    var value = getComputedStyle(root).getPropertyValue(name);
    return value ? value.trim() : fallback;
  }

  function canvasGradient(ctx, top, bottom) {
    var gradient = ctx.createLinearGradient(0, 0, 0, ctx.canvas.height || 300);
    gradient.addColorStop(0, top);
    gradient.addColorStop(1, bottom);
    return gradient;
  }

  function formatNumber(value) {
    return value.toLocaleString ? value.toLocaleString() : value;
  }

  function commonOptions(extra) {
    var options = {
      responsive: true,
      maintainAspectRatio: false,
      legend: {
        labels: {
          boxWidth: 10,
          fontColor: palette.muted,
          fontFamily: "Source Sans Pro, Arial, sans-serif",
          fontSize: 12,
          usePointStyle: true
        }
      },
      tooltips: {
        backgroundColor: "#0f332f",
        borderColor: "rgba(13, 219, 185, .55)",
        borderWidth: 1,
        bodyFontColor: "#f4fffd",
        bodyFontStyle: "600",
        bodySpacing: 6,
        cornerRadius: 6,
        displayColors: true,
        mode: "index",
        intersect: false,
        titleFontColor: "#8dffed",
        titleFontStyle: "700",
        xPadding: 12,
        yPadding: 10
      },
      animation: {
        duration: 900,
        easing: "easeOutQuart"
      }
    };

    return merge(options, extra || {});
  }

  function merge(target, source) {
    Object.keys(source).forEach(function (key) {
      if (source[key] && typeof source[key] === "object" && !Array.isArray(source[key])) {
        target[key] = merge(target[key] || {}, source[key]);
      } else {
        target[key] = source[key];
      }
    });
    return target;
  }

  function register3DChartShadow() {
    if (!window.Chart || register3DChartShadow.done) {
      return;
    }

    Chart.plugins.register({
      beforeDatasetDraw: function (chartInstance) {
        var ctx = chartInstance.chart.ctx;
        ctx.save();
        ctx.shadowColor = "rgba(15, 58, 52, .18)";
        ctx.shadowBlur = 12;
        ctx.shadowOffsetX = 7;
        ctx.shadowOffsetY = 10;
      },
      afterDatasetDraw: function (chartInstance) {
        chartInstance.chart.ctx.restore();
      }
    });

    register3DChartShadow.done = true;
  }

  function renderAdminPerformanceChart() {
    var canvas = document.getElementById("omniAdminPerformanceChart");
    if (!canvas || !window.Chart) {
      return;
    }

    var ctx = canvas.getContext("2d");
    var labels = ["07 AM", "08 AM", "09 AM", "10 AM", "11 AM", "12 PM", "01 PM", "02 PM"];
    var insights = [
      "Low delay risk. Morning pass opened cleanly.",
      "Peak first-pass volume. Coverage was adequate.",
      "Verification queue elevated. Monitor IV checks.",
      "Largest gap versus schedule. Rebalance before repeat cycle.",
      "Lowest volume window. Good time for catch-up verification.",
      "Coverage stable during lunch-hour pass.",
      "Next scheduled peak. Add float nurse coverage.",
      "Watch next insulin cycle and late-risk recurrence."
    ];

    new Chart(ctx, {
      type: "bar",
      data: {
        labels: labels,
        datasets: [
          {
            label: "Scheduled",
            data: [14, 27, 22, 24, 12, 19, 29, 17],
            backgroundColor: "rgba(252, 213, 59, .55)",
            borderColor: "#d49a00",
            borderWidth: 1,
            yAxisID: "volume"
          },
          {
            label: "Administered",
            data: [12, 24, 20, 17, 10, 18, 14, 11],
            backgroundColor: canvasGradient(ctx, "rgba(13, 219, 185, .82)", "rgba(8, 121, 102, .72)"),
            borderColor: palette.greenDark,
            borderWidth: 1,
            yAxisID: "volume"
          },
          {
            label: "On-time %",
            data: [96, 94, 91, 84, 88, 93, 86, 87],
            borderColor: palette.greenDark,
            borderWidth: 3,
            fill: false,
            lineTension: .32,
            pointBackgroundColor: "#ffffff",
            pointBorderColor: palette.greenDark,
            pointBorderWidth: 2,
            pointRadius: 4,
            type: "line",
            yAxisID: "rate"
          }
        ]
      },
      options: commonOptions({
        tooltips: {
          callbacks: {
            afterBody: function (items) {
              return insights[items[0].index];
            },
            label: function (item, data) {
              var dataset = data.datasets[item.datasetIndex];
              var suffix = dataset.yAxisID === "rate" ? "%" : " doses";
              return dataset.label + ": " + formatNumber(item.yLabel) + suffix;
            }
          }
        },
        scales: {
          xAxes: [{
            gridLines: { color: "transparent" },
            ticks: { fontColor: palette.muted }
          }],
          yAxes: [
            {
              id: "volume",
              position: "left",
              ticks: { beginAtZero: true, fontColor: palette.muted, maxTicksLimit: 5 },
              gridLines: { color: palette.grid }
            },
            {
              id: "rate",
              position: "right",
              ticks: { min: 70, max: 100, callback: function (value) { return value + "%"; }, fontColor: palette.muted, maxTicksLimit: 4 },
              gridLines: { drawOnChartArea: false }
            }
          ]
        }
      })
    });
  }

  function renderAlertSeverityChart() {
    var canvas = document.getElementById("omniAlertSeverityChart");
    if (!canvas || !window.Chart) {
      return;
    }

    var ctx = canvas.getContext("2d");
    var labels = ["Late administration", "Dose verification", "Patient transfer", "Inventory mismatch"];
    var context = [
      "7 alerts. Insulin timing and IV verification are the main drivers.",
      "5 alerts. Most need a second nurse sign-off.",
      "4 alerts. Schedules retained but unit handoff must be confirmed.",
      "2 alerts. Both are cabinet reconciliation issues."
    ];

    new Chart(ctx, {
      type: "doughnut",
      data: {
        labels: labels,
        datasets: [{
          data: [7, 5, 4, 2],
          backgroundColor: [palette.red, palette.yellow, palette.greenDark, palette.green],
          borderColor: "#ffffff",
          borderWidth: 3,
          hoverBorderColor: "#ffffff"
        }]
      },
      options: commonOptions({
        cutoutPercentage: 68,
        legend: { position: "right" },
        tooltips: {
          callbacks: {
            label: function (item, data) {
              var value = data.datasets[0].data[item.index];
              return data.labels[item.index] + ": " + value + " alerts";
            },
            afterLabel: function (item) {
              return context[item.index];
            }
          }
        }
      })
    });
  }

  function renderNurseCapacityChart() {
    var canvas = document.getElementById("omniNurseCapacityChart");
    if (!canvas || !window.Chart) {
      return;
    }

    var ctx = canvas.getContext("2d");
    var labels = ["Patel", "Ali", "Jackson", "Rivera"];
    var insights = [
      "Capacity available for one verification task.",
      "Above target load. Recommend moving IV checks.",
      "Moderate pressure with one dose due soon.",
      "Healthy capacity and no late tasks."
    ];

    new Chart(ctx, {
      type: "horizontalBar",
      data: {
        labels: labels,
        datasets: [
          {
            label: "Capacity used",
            data: [76, 94, 82, 68],
            backgroundColor: [palette.green, palette.red, palette.yellow, palette.greenMid],
            borderColor: [palette.greenDark, "#b42323", "#d49a00", palette.greenDark],
            borderWidth: 1
          },
          {
            label: "Late risk",
            data: [0, 2, 1, 0],
            backgroundColor: "rgba(238, 91, 91, .25)",
            borderColor: palette.red,
            borderWidth: 1
          }
        ]
      },
      options: commonOptions({
        tooltips: {
          callbacks: {
            afterBody: function (items) {
              return insights[items[0].index];
            },
            label: function (item, data) {
              var dataset = data.datasets[item.datasetIndex];
              var suffix = dataset.label === "Capacity used" ? "% capacity" : " late-risk tasks";
              return dataset.label + ": " + item.xLabel + suffix;
            }
          }
        },
        scales: {
          xAxes: [{
            ticks: { beginAtZero: true, max: 100, callback: function (value) { return value + "%"; }, fontColor: palette.muted },
            gridLines: { color: palette.grid }
          }],
          yAxes: [{
            ticks: { fontColor: palette.muted },
            gridLines: { color: "transparent" }
          }]
        }
      })
    });
  }

  function renderPatientRiskProChart() {
    var canvas = document.getElementById("patientRiskProChart");
    if (!canvas || !window.Chart) {
      return;
    }

    var ctx = canvas.getContext("2d");
    new Chart(ctx, {
      type: "line",
      data: {
        labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun", "Today"],
        datasets: [
          {
            label: "High-risk patients",
            data: [8, 9, 10, 13, 12, 16, 15, 17],
            borderColor: palette.red,
            backgroundColor: "rgba(238, 91, 91, .12)",
            borderWidth: 3,
            fill: true,
            lineTension: .32,
            pointBackgroundColor: "#ffffff",
            pointBorderColor: palette.red,
            pointBorderWidth: 2,
            pointRadius: 4
          },
          {
            label: "Active med orders",
            data: [118, 121, 125, 132, 129, 138, 135, 142],
            borderColor: palette.greenDark,
            backgroundColor: "rgba(13, 219, 185, .12)",
            borderWidth: 3,
            fill: true,
            lineTension: .32,
            pointBackgroundColor: "#ffffff",
            pointBorderColor: palette.greenDark,
            pointBorderWidth: 2,
            pointRadius: 4,
            yAxisID: "orders"
          }
        ]
      },
      options: commonOptions({
        tooltips: {
          callbacks: {
            afterBody: function (items) {
              return items[0].index >= 5 ? "Weekend transfer activity increased medication complexity." : "Trend remains within expected weekday operating range.";
            }
          }
        },
        scales: {
          xAxes: [{ gridLines: { color: "transparent" }, ticks: { fontColor: palette.muted } }],
          yAxes: [
            { id: "risk", position: "left", ticks: { beginAtZero: true, fontColor: palette.muted, maxTicksLimit: 5 }, gridLines: { color: palette.grid } },
            { id: "orders", position: "right", ticks: { min: 100, fontColor: palette.muted, maxTicksLimit: 5 }, gridLines: { drawOnChartArea: false } }
          ]
        }
      })
    });
  }

  function renderAdministrationFlowProChart() {
    var canvas = document.getElementById("administrationFlowProChart");
    if (!canvas || !window.Chart) {
      return;
    }

    var ctx = canvas.getContext("2d");
    new Chart(ctx, {
      type: "bar",
      data: {
        labels: ["07 AM", "08 AM", "09 AM", "10 AM", "11 AM", "12 PM", "01 PM", "02 PM"],
        datasets: [
          { label: "Scheduled", data: [14, 27, 22, 24, 12, 19, 29, 17], backgroundColor: "rgba(252, 213, 59, .58)", borderColor: "#d49a00", borderWidth: 1 },
          { label: "Given", data: [12, 24, 20, 17, 10, 18, 14, 11], backgroundColor: canvasGradient(ctx, "rgba(13, 219, 185, .84)", "rgba(8, 121, 102, .72)"), borderColor: palette.greenDark, borderWidth: 1 },
          { label: "Late", data: [0, 1, 1, 3, 0, 0, 2, 0], backgroundColor: "rgba(238, 91, 91, .65)", borderColor: palette.red, borderWidth: 1 }
        ]
      },
      options: commonOptions({
        tooltips: {
          callbacks: {
            afterBody: function (items) {
              return items[0].index === 3 ? "10 AM produced the largest operating gap and should be reviewed." : "Hourly volume includes administered, scheduled, and late-dose pressure.";
            },
            label: function (item, data) {
              return data.datasets[item.datasetIndex].label + ": " + item.yLabel + " doses";
            }
          }
        },
        scales: {
          xAxes: [{ stacked: false, gridLines: { color: "transparent" }, ticks: { fontColor: palette.muted } }],
          yAxes: [{ ticks: { beginAtZero: true, fontColor: palette.muted, maxTicksLimit: 5 }, gridLines: { color: palette.grid } }]
        }
      })
    });
  }

  function renderAlertsRootCauseProChart() {
    var canvas = document.getElementById("alertsRootCauseProChart");
    if (!canvas || !window.Chart) {
      return;
    }

    var ctx = canvas.getContext("2d");
    new Chart(ctx, {
      type: "horizontalBar",
      data: {
        labels: ["Late administration", "Dose verification", "Patient transfer", "Inventory mismatch"],
        datasets: [
          { label: "Critical weight", data: [7, 4, 1, 0], backgroundColor: "rgba(238, 91, 91, .72)", borderColor: palette.red, borderWidth: 1 },
          { label: "Warning / info", data: [0, 1, 3, 2], backgroundColor: "rgba(13, 219, 185, .66)", borderColor: palette.greenDark, borderWidth: 1 }
        ]
      },
      options: commonOptions({
        tooltips: {
          callbacks: {
            afterBody: function (items) {
              return items[0].index === 0 ? "Late administrations should be cleared before handoff." : "Use root cause to route the alert to the correct owner.";
            }
          }
        },
        scales: {
          xAxes: [{ stacked: true, ticks: { beginAtZero: true, fontColor: palette.muted, maxTicksLimit: 5 }, gridLines: { color: palette.grid } }],
          yAxes: [{ stacked: true, ticks: { fontColor: palette.muted }, gridLines: { color: "transparent" } }]
        }
      })
    });
  }

  function renderNurseCapacityProChart() {
    var canvas = document.getElementById("nurseCapacityProChart");
    if (!canvas || !window.Chart) {
      return;
    }

    var ctx = canvas.getContext("2d");
    new Chart(ctx, {
      type: "bar",
      data: {
        labels: ["Patel", "Ali", "Jackson", "Rivera"],
        datasets: [
          { label: "Assigned tasks", data: [14, 13, 11, 9], backgroundColor: canvasGradient(ctx, "rgba(13, 219, 185, .84)", "rgba(8, 121, 102, .70)"), borderColor: palette.greenDark, borderWidth: 1 },
          { label: "Late-risk tasks", data: [0, 2, 1, 0], backgroundColor: "rgba(238, 91, 91, .70)", borderColor: palette.red, borderWidth: 1 },
          { label: "Capacity %", data: [76, 94, 82, 68], borderColor: palette.yellow, borderWidth: 3, fill: false, lineTension: .25, pointRadius: 4, type: "line", yAxisID: "capacity" }
        ]
      },
      options: commonOptions({
        tooltips: {
          callbacks: {
            afterBody: function (items) {
              return items[0].index === 1 ? "Nurse Ali is above target load. Move two IV checks." : "Capacity remains within the workable range.";
            }
          }
        },
        scales: {
          xAxes: [{ gridLines: { color: "transparent" }, ticks: { fontColor: palette.muted } }],
          yAxes: [
            { id: "tasks", position: "left", ticks: { beginAtZero: true, fontColor: palette.muted, maxTicksLimit: 5 }, gridLines: { color: palette.grid } },
            { id: "capacity", position: "right", ticks: { min: 50, max: 100, callback: function (value) { return value + "%"; }, fontColor: palette.muted, maxTicksLimit: 5 }, gridLines: { drawOnChartArea: false } }
          ]
        }
      })
    });
  }

  function renderReportsSafetyProChart() {
    var canvas = document.getElementById("reportsSafetyProChart");
    if (!canvas || !window.Chart) {
      return;
    }

    var ctx = canvas.getContext("2d");
    new Chart(ctx, {
      type: "line",
      data: {
        labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun", "Today"],
        datasets: [
          { label: "Safety score", data: [88, 89, 90, 92, 91, 93, 93, 94], borderColor: palette.greenDark, backgroundColor: "rgba(13, 219, 185, .12)", borderWidth: 3, fill: true, lineTension: .32, pointBackgroundColor: "#ffffff", pointBorderColor: palette.greenDark, pointBorderWidth: 2, pointRadius: 4 },
          { label: "On-time rate", data: [85, 86, 88, 90, 89, 91, 90, 91], borderColor: palette.yellow, backgroundColor: "rgba(252, 213, 59, .12)", borderWidth: 3, fill: true, lineTension: .32, pointBackgroundColor: "#ffffff", pointBorderColor: "#d49a00", pointBorderWidth: 2, pointRadius: 4 },
          { label: "Target", data: [95, 95, 95, 95, 95, 95, 95, 95], borderColor: "rgba(24, 58, 53, .35)", borderDash: [6, 6], borderWidth: 2, fill: false, pointRadius: 0 }
        ]
      },
      options: commonOptions({
        tooltips: {
          callbacks: {
            afterBody: function (items) {
              return items[0].index === 7 ? "Current safety score is strong, but on-time rate is still under target." : "Trend combines safety score and medication pass reliability.";
            },
            label: function (item, data) {
              return data.datasets[item.datasetIndex].label + ": " + item.yLabel + "%";
            }
          }
        },
        scales: {
          xAxes: [{ gridLines: { color: "transparent" }, ticks: { fontColor: palette.muted } }],
          yAxes: [{ ticks: { min: 80, max: 100, callback: function (value) { return value + "%"; }, fontColor: palette.muted, maxTicksLimit: 5 }, gridLines: { color: palette.grid } }]
        }
      })
    });
  }

  function shade(hex, amount) {
    var color = hex.replace("#", "");
    var number = parseInt(color, 16);
    var r = Math.max(0, Math.min(255, (number >> 16) + amount));
    var g = Math.max(0, Math.min(255, ((number >> 8) & 0x00ff) + amount));
    var b = Math.max(0, Math.min(255, (number & 0x0000ff) + amount));
    return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
  }

  function polygon(ctx, points, color) {
    ctx.beginPath();
    points.forEach(function (point, index) {
      if (index === 0) {
        ctx.moveTo(point.x, point.y);
      } else {
        ctx.lineTo(point.x, point.y);
      }
    });
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  }

  function draw3DRiskChart() {
    var canvas = document.getElementById("omni3dRiskChart");
    if (!canvas) {
      return;
    }

    var wrap = canvas.parentElement;
    var ctx = canvas.getContext("2d");
    var tooltip = getCanvasTooltip();
    var bars = [];
    var data = [
      { unit: "ICU", score: 92, alerts: 7, late: 3, color: palette.red, note: "Highest risk: 7 high-acuity patients and 3 late administrations." },
      { unit: "Oncology", score: 78, alerts: 5, late: 1, color: palette.yellow, note: "PCA verification queue is the dominant pressure point." },
      { unit: "Cardiology", score: 54, alerts: 2, late: 0, color: palette.greenMid, note: "Stable unit. Watch next beta-blocker vitals review." },
      { unit: "Med-Surg", score: 67, alerts: 4, late: 3, color: palette.greenDark, note: "Insulin timing is the primary late-dose driver." }
    ];

    function resize() {
      var rect = wrap.getBoundingClientRect();
      var ratio = window.devicePixelRatio || 1;
      canvas.width = Math.max(320, rect.width) * ratio;
      canvas.height = Math.max(260, rect.height) * ratio;
      canvas.style.width = Math.max(320, rect.width) + "px";
      canvas.style.height = Math.max(260, rect.height) + "px";
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    }

    function draw(progress) {
      var width = canvas.clientWidth;
      var height = canvas.clientHeight;
      var baseY = height - 70;
      var floorLeft = 64;
      var floorRight = width - 54;
      var depth = 30;
      var barWidth = Math.max(38, Math.min(62, (floorRight - floorLeft) / 8));
      var gap = (floorRight - floorLeft - (barWidth * data.length)) / Math.max(1, data.length - 1);
      bars = [];
      ctx.clearRect(0, 0, width, height);

      polygon(ctx, [
        { x: floorLeft - 30, y: baseY + depth },
        { x: floorRight, y: baseY + depth },
        { x: floorRight + 46, y: baseY },
        { x: floorLeft + 16, y: baseY }
      ], "rgba(8, 121, 102, .07)");

      ctx.strokeStyle = "rgba(8, 121, 102, .16)";
      ctx.lineWidth = 1;
      for (var i = 0; i < 6; i += 1) {
        var y = baseY + depth - (i * 30);
        ctx.beginPath();
        ctx.moveTo(floorLeft - 30, y);
        ctx.lineTo(floorRight, y);
        ctx.lineTo(floorRight + 46, y - depth);
        ctx.stroke();
      }

      data.forEach(function (item, index) {
        var x = floorLeft + index * (barWidth + gap);
        var heightValue = (item.score / 100) * 190 * progress;
        var y = baseY - heightValue;
        var right = x + barWidth;
        var back = depth;

        polygon(ctx, [
          { x: x, y: y },
          { x: right, y: y },
          { x: right + back, y: y - back },
          { x: x + back, y: y - back }
        ], shade(item.color, 28));

        polygon(ctx, [
          { x: right, y: y },
          { x: right + back, y: y - back },
          { x: right + back, y: baseY - back },
          { x: right, y: baseY }
        ], shade(item.color, -34));

        polygon(ctx, [
          { x: x, y: y },
          { x: right, y: y },
          { x: right, y: baseY },
          { x: x, y: baseY }
        ], item.color);

        ctx.fillStyle = "#183a35";
        ctx.font = "800 13px Source Sans Pro, Arial, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(item.score, x + barWidth / 2, y - 12);
        ctx.fillStyle = "#60746e";
        ctx.font = "700 12px Source Sans Pro, Arial, sans-serif";
        ctx.fillText(item.unit, x + barWidth / 2 + 12, baseY + 34);

        bars.push({
          x: x,
          y: y - back,
          width: barWidth + back,
          height: heightValue + back,
          item: item
        });
      });
    }

    function animate() {
      var start = performance.now();
      function step(now) {
        var progress = Math.min(1, (now - start) / 900);
        draw(1 - Math.pow(1 - progress, 3));
        if (progress < 1) {
          requestAnimationFrame(step);
        }
      }
      requestAnimationFrame(step);
    }

    canvas.addEventListener("mousemove", function (event) {
      var rect = canvas.getBoundingClientRect();
      var x = event.clientX - rect.left;
      var y = event.clientY - rect.top;
      var match = bars.find(function (bar) {
        return x >= bar.x && x <= bar.x + bar.width && y >= bar.y && y <= bar.y + bar.height;
      });

      if (!match) {
        tooltip.classList.remove("is-visible");
        return;
      }

      tooltip.innerHTML = "<strong>" + match.item.unit + " risk score: " + match.item.score + "</strong><span>" + match.item.alerts + " open alerts, " + match.item.late + " late administrations. " + match.item.note + "</span>";
      tooltip.style.transform = "translate3d(" + (event.clientX + 16) + "px, " + (event.clientY + 16) + "px, 0)";
      tooltip.classList.add("is-visible");
    });

    canvas.addEventListener("mouseleave", function () {
      tooltip.classList.remove("is-visible");
    });

    resize();
    animate();
    window.addEventListener("resize", function () {
      resize();
      draw(1);
    });
  }

  function getCanvasTooltip() {
    var tooltip = document.querySelector(".chartjs-tooltip");
    if (!tooltip) {
      tooltip = document.createElement("div");
      tooltip.className = "chartjs-tooltip";
      document.body.appendChild(tooltip);
    }
    return tooltip;
  }

  function init() {
    register3DChartShadow();
    renderAdminPerformanceChart();
    renderAlertSeverityChart();
    renderNurseCapacityChart();
    renderPatientRiskProChart();
    renderAdministrationFlowProChart();
    renderAlertsRootCauseProChart();
    renderNurseCapacityProChart();
    renderReportsSafetyProChart();
    draw3DRiskChart();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
