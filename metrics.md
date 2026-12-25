---
layout: page
title: Metrics
permalink: /metrics/
---
The final list of RSE impact metrics from the [ERIS workshop 2026]({{ '/workshop/' | relative_url }}), as written up in the workshop report. Hover over a chart for details, or jump to the [full catalogue](#catalogue).

<div class="viz-root" id="metrics-viz">
  <div class="stat-row" id="stats"></div>

  <section class="viz-block">
    <h2>Metrics per area</h2>
    <div id="chart-areas"></div>
  </section>

  <section class="viz-block">
    <h2>Who holds the data?</h2>
    <p class="viz-sub">Number of metrics that rely on each data holder. A metric can have several.</p>
    <div id="chart-holders"></div>
  </section>

  <section class="viz-block">
    <h2>How the metrics relate</h2>
    <p class="viz-sub">Links come from the "related metrics" in the report. Hover over a metric to see its links; click to open its card.</p>
    <div id="chart-network"></div>
  </section>

  <section class="viz-block" id="catalogue">
    <h2>Catalogue</h2>
    <div class="filters" id="filters" role="group" aria-label="Filter by area"></div>
    <div class="cards" id="cards"></div>
  </section>

  <div class="viz-tip" id="viz-tip" role="tooltip" hidden></div>
</div>

<script>window.ERIS_METRICS = {{ site.data.metrics | jsonify }};</script>
<script src="{{ '/assets/js/metrics.js' | relative_url }}"></script>
