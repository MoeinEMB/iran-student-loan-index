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
        background: { color: '#131722' },
        textColor: '#d1d4dc',
        fontFamily: "'JetBrains Mono', 'Vazirmatn', sans-serif",
      },
      grid: {
        vertLines: { color: '#1e222d' },
        horzLines: { color: '#1e222d' },
      },
      crosshair: {
        mode: CrosshairMode.Normal,
        vertLine: {
          color: '#787b86',
          width: 1,
          style: LineStyle.Dashed,
          labelBackgroundColor: '#2962ff',
        },
        horzLine: {
          color: '#787b86',
          width: 1,
          style: LineStyle.Dashed,
          labelBackgroundColor: '#2962ff',
        },
      },
      rightPriceScale: {
        borderColor: '#2a2e39',
        scaleMargins: { top: 0.14, bottom: 0.12 },
      },
      timeScale: {
        borderColor: '#2a2e39',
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
      this.renderUsdCandle(data);
    } else if (state.view === 'nominal-vs-indexed') {
      this.chart.applyOptions({
        localization: {
          priceFormatter: (price: number) => formatShortTomanAxis(price),
          timeFormatter: (time: Time) => this.dataByTime.get(String(time))?.jLabel ?? String(time),
        },
      });
      this.renderNominalVsIndexed(data);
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

  private buildLoanChangeMarkers(data: ComputedMonthlyPoint[]): SeriesMarker<Time>[] {
    const markers: SeriesMarker<Time>[] = [];
    for (let i = 1; i < data.length; i++) {
      if (data[i].loanToman !== data[i - 1].loanToman) {
        const mil = (data[i].loanToman / 1_000_000).toLocaleString('fa-IR', { maximumFractionDigits: 2 });
        markers.push({
          time: data[i].time as Time,
          position: 'aboveBar',
          color: data[i].isSimulated ? '#f59e0b' : '#2962ff',
          shape: 'arrowUp',
          text: data[i].isSimulated ? `شبیه‌سازی ${mil}M` : `وام ${mil}M`,
        });
      }
    }
    return markers;
  }

  private renderRealCpi(data: ComputedMonthlyPoint[], state: AppState): void {
    const baseLabel = getBaseYearLabel(state.basePeriod);
    const areaSeries = this.chart.addAreaSeries({
      lineColor: '#26a69a',
      topColor: 'rgba(38, 166, 154, 0.32)',
      bottomColor: 'rgba(38, 166, 154, 0.02)',
      lineWidth: 2,
      title: `ارزش واقعی (تومان ${baseLabel.shortFa})`,
    });
    areaSeries.setData(data.map((d) => ({ time: d.time as Time, value: d.realValueToman })));
    areaSeries.setMarkers(this.buildLoanChangeMarkers(data));

    if (data.length > 0) {
      areaSeries.createPriceLine({
        price: data[0].realValueToman,
        color: '#787b86',
        lineWidth: 1,
        lineStyle: LineStyle.Dashed,
        axisLabelVisible: true,
        title: `سطح پایه ${baseLabel.fullFa}`,
      });
    }

    const maSeries = this.chart.addLineSeries({
      color: '#f59e0b',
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

  private renderNominalVsIndexed(data: ComputedMonthlyPoint[]): void {
    const indexedSeries = this.chart.addAreaSeries({
      lineColor: '#ef5350',
      topColor: 'rgba(239, 83, 80, 0.22)',
      bottomColor: 'rgba(239, 83, 80, 0.02)',
      lineWidth: 2,
      lineStyle: LineStyle.Dashed,
      title: 'وام متناسب با تورم',
    });
    indexedSeries.setData(data.map((d) => ({ time: d.time as Time, value: d.indexedLoanToman })));

    const nominalSeries = this.chart.addAreaSeries({
      lineColor: '#2962ff',
      topColor: 'rgba(41, 98, 255, 0.30)',
      bottomColor: 'rgba(41, 98, 255, 0.04)',
      lineWidth: 2,
      title: 'وام مصوب پرداختی',
    });
    nominalSeries.setData(data.map((d) => ({ time: d.time as Time, value: d.loanToman })));
    nominalSeries.setMarkers(this.buildLoanChangeMarkers(data));

    this.activeSeries.push(indexedSeries, nominalSeries);
  }

  private renderUsdCandle(data: ComputedMonthlyPoint[]): void {
    const candleSeries = this.chart.addCandlestickSeries({
      upColor: '#26a69a',
      downColor: '#ef5350',
      borderVisible: false,
      wickUpColor: '#26a69a',
      wickDownColor: '#ef5350',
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
    candleSeries.setMarkers(this.buildLoanChangeMarkers(data));

    const maSeries = this.chart.addLineSeries({
      color: '#f59e0b',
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
    const paddingTop = 64;
    const paddingBottom = 34;
    const out = document.createElement('canvas');
    out.width = chartCanvas.width;
    out.height = chartCanvas.height + paddingTop + paddingBottom;

    const ctx = out.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#131722';
    ctx.fillRect(0, 0, out.width, out.height);

    ctx.fillStyle = '#1e222d';
    ctx.fillRect(0, 0, out.width, paddingTop);

    ctx.direction = 'rtl';
    ctx.textAlign = 'right';
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 18px Vazirmatn, sans-serif';
    ctx.fillText(title, out.width - 20, 28);

    ctx.fillStyle = '#9aa0a6';
    ctx.font = '13px Vazirmatn, sans-serif';
    ctx.fillText(subtitle, out.width - 20, 50);

    ctx.drawImage(chartCanvas, 0, paddingTop);

    ctx.direction = 'ltr';
    ctx.textAlign = 'left';
    ctx.fillStyle = '#787b86';
    ctx.font = '12px JetBrains Mono, monospace';
    ctx.fillText('github.com/MoeinEMB/iran-student-loan-index  |  Data: CC BY 4.0', 16, out.height - 12);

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
