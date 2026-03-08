import React from 'react';
import { Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

function AdminAnalyticsPage() {
  const data = {
    labels: ['BCA', 'MCA', 'BTech CSE', 'BTech ECE'],
    datasets: [
      {
        label: 'Average Placement Score (placeholder)',
        data: [60, 70, 80, 65],
        backgroundColor: '#0d6efd'
      }
    ]
  };

  return (
    <div className="container-fluid">
      <h1 className="h3 mb-3">Analytics (Placeholder)</h1>
      <div className="card bg-black border-secondary rounded-4">
        <div className="card-body">
          <Bar data={data} />
        </div>
      </div>
    </div>
  );
}

export default AdminAnalyticsPage;

