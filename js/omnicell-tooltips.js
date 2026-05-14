(function () {
  "use strict";

  var selectors = [
    ".omni-dashboard [title]",
    ".omni-page [title]",
    ".omni-dashboard svg path",
    ".omni-dashboard svg circle",
    ".omni-page svg path",
    ".omni-page svg circle"
  ].join(",");

  function getTooltipText(element) {
    if (!element) {
      return "";
    }

    var text = element.getAttribute("data-tooltip") || element.getAttribute("title");
    if (!text) {
      var svgTitle = element.querySelector("title");
      text = svgTitle ? svgTitle.textContent : "";
    }

    return text ? text.trim() : "";
  }

  function createTooltip() {
    var tooltip = document.createElement("div");
    tooltip.className = "omni-hover-tooltip";
    tooltip.setAttribute("role", "tooltip");
    document.body.appendChild(tooltip);
    return tooltip;
  }

  function escapeHtml(text) {
    return text
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function setTooltipContent(tooltip, text) {
    var parts = text.split(":");
    if (parts.length > 1 && parts[0].length < 48) {
      tooltip.innerHTML = "<strong>" + escapeHtml(parts.shift()) + "</strong><span>" + escapeHtml(parts.join(":").trim()) + "</span>";
      return;
    }

    tooltip.innerHTML = "<span>" + escapeHtml(text) + "</span>";
  }

  function positionTooltip(tooltip, event) {
    var offset = 16;
    var left = event.clientX + offset;
    var top = event.clientY + offset;
    var bounds = tooltip.getBoundingClientRect();

    if (left + bounds.width > window.innerWidth - 12) {
      left = event.clientX - bounds.width - offset;
    }

    if (top + bounds.height > window.innerHeight - 12) {
      top = event.clientY - bounds.height - offset;
    }

    tooltip.style.transform = "translate3d(" + Math.max(12, left) + "px, " + Math.max(12, top) + "px, 0)";
  }

  function initTooltips() {
    var tooltip = createTooltip();
    var activeText = "";

    document.querySelectorAll(selectors).forEach(function (element) {
      var text = getTooltipText(element);
      if (!text) {
        return;
      }

      if (element.hasAttribute("title")) {
        element.setAttribute("data-native-title", element.getAttribute("title"));
        element.removeAttribute("title");
      }

      element.setAttribute("data-tooltip", text);
      if (!element.hasAttribute("aria-label")) {
        element.setAttribute("aria-label", text);
      }

      element.addEventListener("mouseenter", function (event) {
        activeText = getTooltipText(element);
        setTooltipContent(tooltip, activeText);
        tooltip.classList.add("is-visible");
        positionTooltip(tooltip, event);
      });

      element.addEventListener("mousemove", function (event) {
        if (activeText) {
          positionTooltip(tooltip, event);
        }
      });

      element.addEventListener("mouseleave", function () {
        activeText = "";
        tooltip.classList.remove("is-visible");
      });

      element.addEventListener("focus", function () {
        activeText = getTooltipText(element);
        setTooltipContent(tooltip, activeText);
        tooltip.style.transform = "translate3d(24px, 24px, 0)";
        tooltip.classList.add("is-visible");
      });

      element.addEventListener("blur", function () {
        activeText = "";
        tooltip.classList.remove("is-visible");
      });
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initTooltips);
  } else {
    initTooltips();
  }
})();
