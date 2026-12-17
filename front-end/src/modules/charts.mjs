// Line charts of METEOR (thrust curve, rocket flight, flight comparison), drawn with ECharts.
// Only the parts of ECharts used here are bundled.
import { format, init, registerLocale, use } from 'echarts/core'
import { LineChart } from 'echarts/charts'
import { DataZoomComponent, GridComponent, LegendComponent, ToolboxComponent, TooltipComponent } from 'echarts/components'
import { CanvasRenderer } from 'echarts/renderers'
import langES from 'echarts/lib/i18n/langES.js'
import langFR from 'echarts/lib/i18n/langFR.js'
import langIT from 'echarts/lib/i18n/langIT.js'

use([LineChart, GridComponent, LegendComponent, TooltipComponent, ToolboxComponent, DataZoomComponent, CanvasRenderer])
registerLocale('FR', langFR)
registerLocale('IT', langIT)
registerLocale('ES', langES)

// ECharts texts (toolbox, zoom...) in the language of the application, English is built in
const CHART_LOCALES = { fr: 'FR', it: 'IT', es: 'ES' }

// one color per series, the series of a previous computation reuse the color of the current one
export const CHART_COLORS = ['#5470c6', '#91cc75', '#ee6666', '#fac858', '#73c0de', '#3ba272', '#fc8452', '#9a60b4', '#ea7ccc']

// download icon of the CSV export (material design "file-delimited")
const CSV_ICON = 'path://M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6m1 18h-2v-2h2v2m0-4h-2v-2h2v2m-4 4H9v-2h2v2m0-4H9v-2h2v2m2-6V3.5L18.5 9H13Z'

/** Number rounded to `decimals` digits at most, without trailing zeros: 12.30 → "12.3". */
export function formatNumber(value, decimals = 2) {
    if (value === null || value === undefined || Number.isNaN(Number(value))) {
        return '-'
    }
    return String(Number(Number(value).toFixed(decimals)))
}

/**
 * Creates a chart in `element` and resizes it with its container (a chart created in a hidden tab gets its size
 * once the tab is shown). Returns the ECharts instance, released by disposeChart.
 */
export function createChart(element, locale) {
    const chart = init(element, null, { locale: CHART_LOCALES[locale] || 'EN' })
    if (typeof ResizeObserver !== 'undefined') {
        const observer = new ResizeObserver(() => chart.resize())
        observer.observe(element)
        chart.meteorResizeObserver = observer
    }
    return chart
}

export function disposeChart(chart) {
    if (chart) {
        chart.meteorResizeObserver?.disconnect()
        chart.dispose()
    }
}

/** Escapes a CSV cell: quotes it when it contains a separator, a quote or a line break. */
function csvCell(value) {
    let text = value === null || value === undefined ? '' : String(value)
    // a text starting like a formula (a rocket name, for example) is not run by spreadsheets
    if (typeof value === 'string' && /^[=+\-@\t\r]/.test(text)) {
        text = `'${text}`
    }
    return /[",\n\r]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text
}

/** CSV text of a table: `columns` are [{ title, value: row => cell }]. */
export function toCsv(columns, rows) {
    const lines = [columns.map(column => csvCell(column.title)).join(',')]
    for (const row of rows) {
        lines.push(columns.map(column => csvCell(column.value(row))).join(','))
    }
    return lines.join('\n')
}

function downloadText(fileName, text, type) {
    const url = URL.createObjectURL(new Blob([text], { type }))
    const link = document.createElement('a')
    link.href = url
    link.download = fileName
    link.click()
    URL.revokeObjectURL(url)
}

/**
 * Toolbox of a chart: zoom on a time range, reset, image (PNG) and data (CSV) download.
 * `csv` returns the CSV text of the chart data when the button is clicked.
 */
export function chartToolbox({ t, fileName, csv }) {
    return {
        right: 16,
        feature: {
            dataZoom: { yAxisIndex: 'none' },
            restore: {},
            saveAsImage: { name: fileName, title: t('chart.exportImage'), pixelRatio: 2 },
            myCsv: {
                title: t('chart.exportData'),
                icon: CSV_ICON,
                onclick: () => downloadText(`${fileName}.csv`, csv(), 'text/csv;charset=utf-8')
            }
        }
    }
}

/**
 * Tooltip shared by all the series at the hovered time, with the unit of each series. The tooltip is HTML: the
 * series names (a rocket name, for example) are escaped.
 */
export function axisTooltip({ units, decimals = 2 }) {
    return {
        trigger: 'axis',
        axisPointer: { type: 'line' },
        formatter(params) {
            const items = Array.isArray(params) ? params : [params]
            if (!items.length) {
                return ''
            }
            const time = formatNumber(items[0].value[0], 2)
            const lines = items
                .filter(item => item.value[1] !== null && item.value[1] !== undefined)
                .map(item => `${item.marker}${format.encodeHTML(item.seriesName)}: <b>${formatNumber(item.value[1], decimals)}</b> ${units[item.seriesIndex] || ''}`)
            return [`${time} s`, ...lines].join('<br/>')
        }
    }
}
