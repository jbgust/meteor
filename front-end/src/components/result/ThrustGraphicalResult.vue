<template>
    <div id="thrust-chart" ref="motorParameters" class="thrust-graphic" />
</template>

<script>
import { mapState } from 'pinia'
import { useComputationStore } from '@/stores/computation.js'
import { mergeCharetResults } from '@/modules/computationUtils.mjs'
import { axisTooltip, CHART_COLORS, chartToolbox, createChart, disposeChart, formatNumber, toCsv } from '@/modules/charts.mjs'

// Curves of the motor computation, in the order of the legend. Each curve has its own value axis: thrust on the
// left, the others on the right. storageName is the English name of the curve: it keeps the localStorage keys of
// the hidden curves whatever the language.
const CURVES = [
    { field: 'kn', nameKey: 'kn', storageName: 'KN', unit: () => '' },
    { field: 'p', nameKey: 'pressure', storageName: 'Chamber pressure', unit: units => units.resultPressureUnit },
    { field: 'm', nameKey: 'massFlowRate', storageName: 'Mass flow rate', unit: units => units.massFluxUnit },
    { field: 'grainMass', nameKey: 'grainMass', storageName: 'Grain mass', unit: units => units.grainMassUnit },
    { field: 'y', nameKey: 'thrust', storageName: 'Thrust', unit: () => 'N', left: true }
]
// space taken by each value axis on the right of the chart
const RIGHT_AXIS_WIDTH = 60

export default {
    name: 'ThrustGraphicalResult',
    props: {
        units: { type: Object, required: true },
        // name of the exported files (image and CSV)
        filePrefix: { type: String, default: 'METEOR' }
    },
    computed: {
        ...mapState(useComputationStore, ['currentComputation', 'previousComputation', 'compareWithPrevious'])
    },
    watch: {
        // rebuild the chart to translate axes, series and toolbox
        '$i18n.locale'() {
            this.render()
        },
        compareWithPrevious() {
            this.render()
        },
        currentComputation() {
            this.render()
        },
        units() {
            this.render()
        },
        filePrefix() {
            this.render()
        }
    },
    mounted() {
        this.render()
    },
    beforeUnmount() {
        disposeChart(this.chart)
        this.chart = null
    },
    methods: {
        // a new chart replaces the previous one (new computation, comparison, units or language)
        render() {
            // this.chart is not reactive on purpose: ECharts objects must not be proxied by Vue
            disposeChart(this.chart)
            this.chart = createChart(this.$refs.motorParameters, this.$i18n.locale)
            this.chart.on('legendselectchanged', event => this.onLegendChange(event.selected))
            if (!this.currentComputation) {
                return
            }
            const series = this.buildSeries()
            this.series = series
            const selected = Object.fromEntries(series.map(item => [item.name, !this.isSerieHidden(item.storageName)]))
            this.chart.setOption({
                color: CHART_COLORS,
                animation: false,
                legend: { bottom: 0, type: 'scroll', selected },
                toolbox: chartToolbox({ t: (...args) => this.$t(...args), fileName: this.filePrefix, csv: () => this.toCsv() }),
                tooltip: axisTooltip({ units: series.map(item => item.unit) }),
                xAxis: {
                    type: 'value',
                    name: this.$t('chart.burnTime'),
                    nameLocation: 'middle',
                    nameGap: 30,
                    min: 'dataMin',
                    max: 'dataMax',
                    axisLabel: { formatter: value => formatNumber(value) }
                },
                ...this.axesLayout(selected),
                series: series.map(item => ({
                    type: 'line',
                    name: item.name,
                    yAxisIndex: item.axisIndex,
                    showSymbol: false,
                    connectNulls: true,
                    color: item.color,
                    lineStyle: { width: 2, type: item.previous ? [8, 4] : 'solid' },
                    data: item.data
                }))
            })
        },
        rows() {
            if (this.compareWithPrevious && this.previousComputation) {
                return mergeCharetResults(this.currentComputation.motorParameters, this.previousComputation.motorParameters)
            }
            return this.currentComputation.motorParameters
        },
        // one series per curve, followed by the same curve of the previous computation when they are compared
        buildSeries() {
            const rows = this.rows()
            const comparing = this.compareWithPrevious && !!this.previousComputation
            const series = []
            CURVES.forEach((curve, axisIndex) => {
                const name = this.$t(`chart.${curve.nameKey}`)
                const color = CHART_COLORS[axisIndex]
                const unit = curve.unit(this.units)
                const points = field => rows.filter(row => row[field] !== undefined && row[field] !== null).map(row => [row.x, row[field]])
                series.push({ name, field: curve.field, storageName: curve.storageName, axisIndex, color, unit, data: points(curve.field) })
                if (comparing) {
                    const field = curve.field + 'Previous'
                    series.push({
                        name: this.$t('chart.previous', { name }),
                        field,
                        storageName: 'Previous ' + curve.storageName,
                        axisIndex,
                        color,
                        unit,
                        previous: true,
                        data: points(field)
                    })
                }
            })
            return series
        },
        // value axes of the curves: the axis of a hidden curve is hidden and the visible right axes are packed
        axesLayout(selected) {
            const visible = CURVES.map((curve, axisIndex) => this.series
                .some(item => item.axisIndex === axisIndex && selected[item.name] !== false))
            let rightOffset = 0
            const yAxis = CURVES.map((curve, axisIndex) => {
                const axis = {
                    type: 'value',
                    show: visible[axisIndex],
                    position: curve.left ? 'left' : 'right',
                    offset: 0,
                    splitLine: { show: !!curve.left },
                    axisLine: { show: true, lineStyle: { color: CHART_COLORS[axisIndex], width: 2 } },
                    axisLabel: { color: CHART_COLORS[axisIndex], formatter: value => formatNumber(value) }
                }
                if (!curve.left && visible[axisIndex]) {
                    axis.offset = rightOffset
                    rightOffset += RIGHT_AXIS_WIDTH
                }
                return axis
            })
            return { yAxis, grid: { left: 70, right: Math.max(20, rightOffset), top: 50, bottom: 80 } }
        },
        onLegendChange(selected) {
            for (const item of this.series || []) {
                localStorage.setItem(this.getHiddenSeriePropertyKey(item.storageName), String(selected[item.name] === false))
            }
            this.chart.setOption(this.axesLayout(selected))
        },
        getHiddenSeriePropertyKey(storageName) {
            const compare = this.compareWithPrevious ? 'cpm_' : ''
            return ('series_' + compare + storageName + '-hidden').replaceAll(' ', '_')
        },
        isSerieHidden(storageName) {
            const keyHiddenChart = localStorage.getItem(this.getHiddenSeriePropertyKey(storageName))
            if (this.compareWithPrevious) {
                const hiddenByDefault = !storageName.includes('Thrust') && !!this.previousComputation
                return keyHiddenChart != null ? keyHiddenChart === 'true' : hiddenByDefault
            }
            return keyHiddenChart === 'true'
        },
        toCsv() {
            const columns = [
                { title: this.$t('chart.burnTime'), value: row => row.x },
                ...this.series.map(item => ({
                    title: item.unit ? `${item.name} (${item.unit})` : item.name,
                    value: row => row[item.field]
                }))
            ]
            return toCsv(columns, this.rows())
        }
    }
}
</script>

<style>
.thrust-graphic {
    width: 100%;
    min-height: 600px;
    height: 600px;
}
</style>
