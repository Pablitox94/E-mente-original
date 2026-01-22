
function createScatterPlot(dataArray, options = {}) {
    const ctx = document.getElementById('chart-canvas').getContext('2d');
    if (window.chart) window.chart.destroy();

    const scatterData = dataArray.map((value, index) => ({
        x: index + 1,
        y: value
    }));

    const defaultOptions = {
        pointBackgroundColor: '#4361ee',
        pointRadius: 6,
        showMeanLine: true,
        showMedianLine: true,
        showTrendLine: false,
        title: 'Gráfico de Dispersión'
    };

    const config = { ...defaultOptions, ...options };

    const sortedData = [...dataArray].sort((a, b) => a - b);
    const mean = dataArray.reduce((sum, val) => sum + val, 0) / dataArray.length;
    const median = sortedData.length % 2 === 0 ? 
        (sortedData[sortedData.length/2 - 1] + sortedData[sortedData.length/2]) / 2 :
        sortedData[Math.floor(sortedData.length/2)];

    window.chart = new Chart(ctx, {
        type: 'scatter',
        data: {
            datasets: [{
                label: 'Datos',
                data: scatterData,
                backgroundColor: config.pointBackgroundColor,
                pointRadius: config.pointRadius,
                showLine: false
            }]
        },
        options: {
            responsive: true,
            plugins: {
                title: {
                    display: true,
                    text: config.title,
                    font: {
                        size: 16,
                        weight: 'bold'
                    }
                },
                legend: {
                    display: false
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            return `Valor: ${context.parsed.y}`;
                        }
                    }
                },
                annotation: {
                    annotations: {
                        meanLine: config.showMeanLine ? {
                            type: 'line',
                            yMin: mean,
                            yMax: mean,
                            borderColor: 'red',
                            borderWidth: 2,
                            borderDash: [6, 6],
                            label: {
                                content: `Media: ${mean.toFixed(2)}`,
                                enabled: true,
                                position: 'right'
                            }
                        } : {},
                        medianLine: config.showMedianLine ? {
                            type: 'line',
                            yMin: median,
                            yMax: median,
                            borderColor: 'green',
                            borderWidth: 2,
                            label: {
                                content: `Mediana: ${median.toFixed(2)}`,
                                enabled: true,
                                position: 'left'
                            }
                        } : {},
                        trendLine: config.showTrendLine ? {
                            type: 'line',
                            borderColor: 'orange',
                            borderWidth: 2,
                            scaleID: 'y',
                            value: (ctx) => {
                                const xVals = ctx.chart.data.datasets[0].data.map(d => d.x);
                                const yVals = ctx.chart.data.datasets[0].data.map(d => d.y);
                                const slope = calculateSlope(xVals, yVals);
                                const intercept = calculateIntercept(xVals, yVals, slope);
                                return xVals.map(x => slope * x + intercept);
                            }
                        } : {}
                    }
                }
            },
            scales: {
                x: {
                    title: {
                        display: true,
                        text: 'Índice del dato',
                        font: {
                            weight: 'bold'
                        }
                    },
                    min: 0,
                    max: dataArray.length + 1
                },
                y: {
                    title: {
                        display: true,
                        text: 'Valor',
                        font: {
                            weight: 'bold'
                        }
                    },
                    beginAtZero: false
                }
            }
        }
    });
}


function createBoxPlot(dataArray, options = {}) {
    const ctx = document.getElementById('chart-canvas').getContext('2d');
    if (window.chart) window.chart.destroy();

    const stats = calculateBoxPlotStats(dataArray);
    
    const defaultOptions = {
        boxColor: 'rgba(75, 192, 192, 0.6)',
        medianColor: 'red',
        outlierColor: 'rgba(255, 99, 132, 0.6)',
        title: 'Diagrama de Caja',
        showOutliers: true,
        showMean: true
    };

    const config = { ...defaultOptions, ...options };

    const datasets = [{
        label: 'Datos',
        data: [stats], 
        backgroundColor: config.boxColor,
        borderColor: 'black',
        borderWidth: 1,
        outlierColor: config.outlierColor,
        outlierRadius: 3,
        itemRadius: 0, 
        medianColor: config.medianColor
    }];

    if (config.showMean) {
        const mean = dataArray.reduce((sum, val) => sum + val, 0) / dataArray.length;
        datasets.push({
            label: 'Media',
            data: [{ 
                min: mean,
                q1: mean,
                median: mean,
                q3: mean,
                max: mean,
                mean: mean,
                outliers: []
            }],
            backgroundColor: 'transparent',
            borderColor: 'blue',
            borderWidth: 1,
            borderDash: [6, 6],
            itemStyle: 'line'
        });
    }

    window.chart = new Chart(ctx, {
        type: 'boxplot',
        data: {
            labels: ['Datos'],
            datasets: datasets
        },
        options: {
            responsive: true,
            plugins: {
                title: {
                    display: true,
                    text: config.title,
                    font: {
                        size: 16,
                        weight: 'bold'
                    }
                },
                legend: {
                    display: false
                },
                tooltip: {
                    callbacks: {
                        beforeBody: function(context) {
                            const data = context[0].dataset.data[context[0].dataIndex];
                            return [
                                `Mínimo: ${data.min.toFixed(2)}`,
                                `Q1: ${data.q1.toFixed(2)}`,
                                `Mediana: ${data.median.toFixed(2)}`,
                                `Q3: ${data.q3.toFixed(2)}`,
                                `Máximo: ${data.max.toFixed(2)}`,
                                `Rango intercuartílico: ${(data.q3 - data.q1).toFixed(2)}`,
                                data.outliers.length > 0 ? `Outliers: ${data.outliers.length}` : ''
                            ];
                        }
                    }
                }
            },
            scales: {
                y: {
                    title: {
                        display: true,
                        text: 'Valor',
                        font: {
                            weight: 'bold'
                        }
                    },
                    beginAtZero: false
                }
            }
        }
    });
}



function calculateBoxPlotStats(dataArray) {
    const sorted = [...dataArray].sort((a, b) => a - b);
    const n = sorted.length;
  
    const q1 = calculatePercentile(sorted, 25);
    const median = calculatePercentile(sorted, 50);
    const q3 = calculatePercentile(sorted, 75);
    
    const iqr = q3 - q1;
    
    const lowerLimit = q1 - 1.5 * iqr;
    const upperLimit = q3 + 1.5 * iqr;
    
    const outliers = sorted.filter(x => x < lowerLimit || x > upperLimit);
    
    const min = Math.max(sorted[0], lowerLimit);
    const max = Math.min(sorted[n - 1], upperLimit);
    
    return {
        min: min,
        q1: q1,
        median: median,
        q3: q3,
        max: max,
        mean: dataArray.reduce((sum, val) => sum + val, 0) / n,
        outliers: outliers
    };
}


function calculatePercentile(sortedArray, percentile) {
    if (percentile <= 0) return sortedArray[0];
    if (percentile >= 100) return sortedArray[sortedArray.length - 1];
    
    const position = (sortedArray.length - 1) * percentile / 100;
    const lower = Math.floor(position);
    const fraction = position - lower;
    
    if (lower + 1 >= sortedArray.length) return sortedArray[lower];
    return sortedArray[lower] + fraction * (sortedArray[lower + 1] - sortedArray[lower]);
}


function calculateSlope(xVals, yVals) {
    const n = xVals.length;
    const sumX = xVals.reduce((a, b) => a + b, 0);
    const sumY = yVals.reduce((a, b) => a + b, 0);
    const sumXY = xVals.reduce((a, x, i) => a + x * yVals[i], 0);
    const sumXX = xVals.reduce((a, x) => a + x * x, 0);
    
    return (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
}


function calculateIntercept(xVals, yVals, slope) {
    const n = xVals.length;
    const sumX = xVals.reduce((a, b) => a + b, 0);
    const sumY = yVals.reduce((a, b) => a + b, 0);
    
    return (sumY - slope * sumX) / n;
}

if (typeof Chart !== 'undefined' && !Chart.controllers.boxplot) {
    Chart.register({
        id: 'boxplot',
        beforeInit: function(chart) {
            chart.data.datasets.forEach(function(dataset, datasetIndex) {
            });
        }
    });
}
window.createScatterPlot = createScatterPlot;
window.createBoxPlot = createBoxPlot;
window.calculateBoxPlotStats = calculateBoxPlotStats;
