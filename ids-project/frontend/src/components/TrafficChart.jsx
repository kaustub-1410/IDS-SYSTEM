import React, { useRef, useEffect } from 'react';
import Chart from 'chart.js/auto';
import { motion } from 'framer-motion';

const TrafficChart = ({ data = {} }) => {
  const chartRef = useRef(null);
  const chartInstance = useRef(null);

  useEffect(() => {
    if (chartRef.current) {
      // Destroy previous chart instance if it exists
      if (chartInstance.current) {
        chartInstance.current.destroy();
      }

      const ctx = chartRef.current.getContext('2d');
      
      // Prepare data for the chart
      const labels = Object.keys(data);
      const values = Object.values(data);
      
      // Generate colors based on attack types
      const backgroundColors = labels.map((_, index) => {
        const hue = (index * 137.508) % 360; // Golden angle approximation
        return `hsl(${hue}, 70%, 60%)`;
      });

      chartInstance.current = new Chart(ctx, {
        type: 'bar',
        data: {
          labels,
          datasets: [
            {
              label: 'Number of Attacks',
              data: values,
              backgroundColor: backgroundColors,
              borderColor: backgroundColors.map(color => color.replace('0.8', '1')),
              borderWidth: 1,
              borderRadius: 4,
              hoverBackgroundColor: backgroundColors.map(color => color.replace('0.8', '0.6')),
              hoverBorderColor: backgroundColors.map(color => color.replace('0.8', '1')),
              hoverBorderWidth: 2,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          animation: {
            duration: 1000,
            easing: 'easeInOutQuart',
          },
          plugins: {
            legend: {
              display: false,
            },
            tooltip: {
              backgroundColor: 'rgba(17, 24, 39, 0.9)',
              titleFont: { size: 14, weight: 'bold' },
              bodyFont: { size: 13 },
              padding: 12,
              cornerRadius: 8,
              displayColors: false,
              callbacks: {
                label: function(context) {
                  return `${context.parsed.y} attacks`;
                },
              },
            },
          },
          scales: {
            x: {
              grid: {
                display: false,
                drawBorder: false,
              },
              ticks: {
                color: '#9ca3af',
                font: {
                  size: 11,
                },
              },
            },
            y: {
              beginAtZero: true,
              grid: {
                color: 'rgba(255, 255, 255, 0.05)',
                drawBorder: false,
              },
              ticks: {
                color: '#9ca3af',
                font: {
                  size: 11,
                },
                callback: function(value) {
                  if (value % 1 === 0) {
                    return value;
                  }
                },
              },
            },
          },
        },
      });
    }

    // Cleanup function
    return () => {
      if (chartInstance.current) {
        chartInstance.current.destroy();
      }
    };
  }, [data]);

  return (
    <motion.div 
      className="w-full h-80 relative"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="absolute inset-0 p-4">
        <canvas ref={chartRef} />
      </div>
      {Object.keys(data).length === 0 && (
        <div className="absolute inset-0 flex items-center justify-center text-gray-500">
          No attack data available
        </div>
      )}
    </motion.div>
  );
};

export default TrafficChart;
