import {
  createChart,
  CrosshairMode,
  LineStyle,
  type IChartApi,
  type ISeriesApi,
  type SeriesMarker,
  type Time,
} from 'lightweight-charts';
import type { AppState, ComputedMonthlyPoint } from '../types';
import { formatJalaliAxisTick, formatShortTomanAxis } from '../engine/jalali';
import { getBaseYearLabel } from '../engine/inflation';

const COLORS = {
  paper: '#ffffff',
  grid: '#ece8df',
  rule: '#ded9ce',
  ink: '#1a1917',
  inkMuted: '#6b665d',
  teal: '#0f5c5c',
  tealTop: 'rgba(15, 92, 92, 0.16)',
  tealBottom: 'rgba(15, 92, 92, 0.01)',
  crimson: '#b83227',
  crimsonTop: 'rgba(184, 50, 39, 0.10)',
  crimsonBottom: 'rgba(184, 50, 39, 0.01)',
  ochre: '#a66f14',
};

export class ChartManager {
  private container: HTMLElement;
  private chart: IChartApi;
  private activeSeries: Array<ISeriesApi<'Area'> | ISeriesApi<'Line'> | ISeriesApi<'Candlestick'>> = [];
  private dataByTime = new Map<string, ComputedMonthlyPoint>();
  private jalaliByTime = new Map<string, string>();
  private latestPoint: ComputedMonthlyPoint | null = null;
  private resizeObserver: ResizeObserver;
  private onHoverPoint: (point: ComputedMonthlyPoint) => void;

  constructor(container: HTMLElement, onHoverPoint: (point: ComputedMonthlyPoint) => void) {
    this.container = container;
    this.onHoverPoint = onHoverPoint;

    this.chart = createChart(container, {
      layout: {
        background: { color: COLORS.paper },
        textColor: COLORS.inkMuted,
        fontFamily: "'IBM Plex Mono', 'Vazirmatn', sans-serif",
        fontSize: 11,
      },
      grid: {
        vertLines: { color: 'transparent' },
        horzLines: { color: COLORS.grid },
      },
      crosshair: {
        mode: CrosshairMode.Normal,
        vertLine: {
          color: '#b8b1a3',
          width: 1,
          style: LineStyle.Dashed,
          labelBackgroundColor: COLORS.ink,
        },
        horzLine: {
          color: '#b8b1a3',
          width: 1,
          style: LineStyle.Dashed,
          labelBackgroundColor: COLORS.ink,
        },
      },
      rightPriceScale: {
        borderColor: COLORS.rule,
        scaleMargins: { top: 0.22, bottom: 0.16 },
      },
      timeScale: {
        borderColor: COLORS.rule,
        timeVisible: false,
        tickMarkFormatter: (time: Time) => formatJalaliAxisTick(String(time), this.jalaliByTime),
      },
      localization: {
        timeFormatter: (time: Time) => {
          const point = this.dataByTime.get(String(time));
          return point ? point.jLabel : String(time);
        },
      },
    });

    this.chart.subscribeCrosshairMove((param) => {
      if (!param || !param.time) {
        if (this.latestPoint) this.onHoverPoint(this.latestPoint);
        return;
      }
      const point = this.dataByTime.get(String(param.time));
      if (point) {
        this.onHoverPoint(point);
      } else if (this.latestPoint) {
        this.onHoverPoint(this.latestPoint);
      }
    });

    this.resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        if (width > 0 && height > 0) {
          this.chart.applyOptions({ width, height });
        }
      }
    });
    this.resizeObserver.observe(this.container);
  }

  private clearSeries(): void {
    for (const s of this.activeSeries) {
      this.chart.removeSeries(s);
    }
    this.activeSeries = [];
  }

  public render(data: ComputedMonthlyPoint[], state: AppState): void {
    this.clearSeries();
    this.dataByTime.clear();
    this.jalaliByTime.clear();

    for (const d of data) {
      this.dataByTime.set(d.time, d);
      this.jalaliByTime.set(d.time, d.jalali);
    }
    this.latestPoint = data.length > 0 ? data[data.length - 1] : null;

    if (state.view === 'usd-candle') {
      this.chart.applyOptions({
        localization: {
          priceFormatter: (price: number) => `$${price.toFixed(2)}`,
          timeFormatter: (time: Time) => this.dataByTime.get(String(time))?.jLabel ?? String(time),
        },
      });
      this.renderUsdCandle(data, state);
    } else if (state.view === 'nominal-vs-indexed') {
      this.chart.applyOptions({
        localization: {
          priceFormatter: (price: number) => formatShortTomanAxis(price),
          timeFormatter: (time: Time) => this.dataByTime.get(String(time))?.jLabel ?? String(time),
        },
      });
      this.renderNominalVsIndexed(data, state);
    } else {
      this.chart.applyOptions({
        localization: {
          priceFormatter: (price: number) => formatShortTomanAxis(price),
          timeFormatter: (time: Time) => this.dataByTime.get(String(time))?.jLabel ?? String(time),
        },
      });
      this.renderRealCpi(data, state);
    }

    if (this.latestPoint) {
      this.onHoverPoint(this.latestPoint);
    }
    this.chart.timeScale().fitContent();
  }

  private buildLoanChangeMarkers(data: ComputedMonthlyPoint[], view: AppState['view']): SeriesMarker<Time>[] {
    const markers: SeriesMarker<Time>[] = [];
    for (let i = 1; i < data.length; i++) {
      if (data[i].loanToman !== data[i - 1].loanToman) {
        const mil = data[i].loanToman >= 1_000_000
          ? `${Number((data[i].loanToman / 1_000_000).toFixed(2))}M`
          : `${Math.round(data[i].loanToman / 1_000)}K`;
        const isSim = Boolean(data[i].isSimulated);
        const isFinal1405 = data[i].acad === '1405-1406' && !isSim;
        // Avoid colliding with the right-axis price badge in nominal-vs-indexed view
        const hideForPriceBadge = view === 'nominal-vs-indexed' && isFinal1405;
        const showLabel =
          !hideForPriceBadge &&
          (isSim ||
            data.length <= 120 ||
            isFinal1405 ||
            ['1390-1391', '1395-1396', '1399-1400'].includes(data[i].acad));
        markers.push({
          time: data[i].time as Time,
          position: 'aboveBar',
          color: isSim ? COLORS.ochre : COLORS.teal,
          shape: 'circle',
          size: 0.55,
          text: showLabel ? (isSim ? `سناریو ${mil}` : mil) : '',
        });
      }
    }
    return markers;
  }

  private renderRealCpi(data: ComputedMonthlyPoint[], state: AppState): void {
    const baseLabel = getBaseYearLabel(state.basePeriod);
    const areaSeries = this.chart.addAreaSeries({
      lineColor: COLORS.teal,
      topColor: COLORS.tealTop,
      bottomColor: COLORS.tealBottom,
      lineWidth: 2,
      priceLineColor: COLORS.teal,
      priceLineStyle: LineStyle.Dotted,
      title: `ارزش واقعی (${baseLabel.shortFa})`,
    });
    areaSeries.setData(data.map((d) => ({ time: d.time as Time, value: d.realValueToman })));
    areaSeries.setMarkers(this.buildLoanChangeMarkers(data, state.view));

    if (data.length > 0) {
      areaSeries.createPriceLine({
        price: data[0].realValueToman,
        color: '#a39c8e',
        lineWidth: 1,
        lineStyle: LineStyle.Dashed,
        axisLabelVisible: true,
        title: `پایه ${baseLabel.shortFa}`,
      });
    }

    const maSeries = this.chart.addLineSeries({
      color: COLORS.ochre,
      lineWidth: 1,
      crosshairMarkerVisible: false,
      lastValueVisible: false,
      priceLineVisible: false,
    });
    maSeries.setData(
      data
        .filter((d) => d.realValueMa12 !== null)
        .map((d) => ({ time: d.time as Time, value: d.realValueMa12 as number }))
    );

    this.activeSeries.push(areaSeries, maSeries);
  }

  private renderNominalVsIndexed(data: ComputedMonthlyPoint[], state: AppState): void {
    const indexedSeries = this.chart.addAreaSeries({
      lineColor: COLORS.crimson,
      topColor: COLORS.crimsonTop,
      bottomColor: COLORS.crimsonBottom,
      lineWidth: 2,
      lineStyle: LineStyle.Dashed,
      priceLineVisible: false,
      title: 'متناسب با تورم',
    });
    indexedSeries.setData(data.map((d) => ({ time: d.time as Time, value: d.indexedLoanToman })));

    const nominalSeries = this.chart.addAreaSeries({
      lineColor: COLORS.teal,
      topColor: COLORS.tealTop,
      bottomColor: COLORS.tealBottom,
      lineWidth: 2,
      priceLineVisible: false,
      title: 'وام مصوب',
    });
    nominalSeries.setData(data.map((d) => ({ time: d.time as Time, value: d.loanToman })));
    nominalSeries.setMarkers(this.buildLoanChangeMarkers(data, state.view));

    this.activeSeries.push(indexedSeries, nominalSeries);
  }

  private renderUsdCandle(data: ComputedMonthlyPoint[], state: AppState): void {
    const candleSeries = this.chart.addCandlestickSeries({
      upColor: COLORS.teal,
      downColor: COLORS.crimson,
      borderVisible: false,
      wickUpColor: COLORS.teal,
      wickDownColor: COLORS.crimson,
      priceLineColor: COLORS.inkMuted,
    });
    candleSeries.setData(
      data.map((d) => ({
        time: d.time as Time,
        open: d.pairOpen,
        high: d.pairHigh,
        low: d.pairLow,
        close: d.pairClose,
      }))
    );
    candleSeries.setMarkers(this.buildLoanChangeMarkers(data, state.view));

    const maSeries = this.chart.addLineSeries({
      color: COLORS.ochre,
      lineWidth: 1,
      crosshairMarkerVisible: false,
      lastValueVisible: false,
      priceLineVisible: false,
    });
    maSeries.setData(
      data
        .filter((d) => d.pairMa12 !== null)
        .map((d) => ({ time: d.time as Time, value: d.pairMa12 as number }))
    );

    this.activeSeries.push(candleSeries, maSeries);
  }

  public fitContent(): void {
    this.chart.timeScale().fitContent();
  }

  public exportPng(title: string, subtitle: string): void {
    const chartCanvas = this.chart.takeScreenshot();
    const paddingTop = 82;
    const paddingBottom = 42;
    const sidePad = 24;
    const out = document.createElement('canvas');
    out.width = chartCanvas.width + sidePad * 2;
    out.height = chartCanvas.height + paddingTop + paddingBottom;

    const ctx = out.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#f6f4ef';
    ctx.fillRect(0, 0, out.width, out.height);

    // Top archival hairline
    ctx.fillStyle = '#0f5c5c';
    ctx.fillRect(sidePad, 16, out.width - sidePad * 2, 3);

    ctx.direction = 'rtl';
    ctx.textAlign = 'right';
    ctx.fillStyle = '#1a1917';
    ctx.font = 'bold 19px Vazirmatn, sans-serif';
    ctx.fillText(title, out.width - sidePad, 44);

    ctx.fillStyle = '#5a564e';
    ctx.font = '13px Vazirmatn, sans-serif';
    ctx.fillText(subtitle, out.width - sidePad, 68);

    // Inner white sheet border
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(sidePad - 1, paddingTop - 1, chartCanvas.width + 2, chartCanvas.height + 2);
    ctx.strokeStyle = '#ded9ce';
    ctx.lineWidth = 1;
    ctx.strokeRect(sidePad - 0.5, paddingTop - 0.5, chartCanvas.width + 1, chartCanvas.height + 1);
    ctx.drawImage(chartCanvas, sidePad, paddingTop);

    ctx.direction = 'ltr';
    ctx.textAlign = 'left';
    ctx.fillStyle = '#8a8479';
    ctx.font = '11px "IBM Plex Mono", monospace';
    ctx.fillText('github.com/MoeinEMB/iran-student-loan-index  ·  CBI CPI & TGJU  ·  CC BY 4.0', sidePad, out.height - 16);

    const link = document.createElement('a');
    link.download = `iran-student-loan-index-${Date.now()}.png`;
    link.href = out.toDataURL('image/png');
    link.click();
  }

  public destroy(): void {
    this.resizeObserver.disconnect();
    this.chart.remove();
  }
}
