import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Globe, AlertTriangle, Shield, Activity, BarChart2, Upload } from 'react-feather';
import axios from 'axios';
import NetworkGlobe from './NetworkGlobe';
import TrafficChart from './TrafficChart';
import AlertTable from './AlertTable';

const Dashboard = () => {
  const [alerts, setAlerts] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    normal: 0,
    attacks: 0,
    attackTypes: {},
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchAlerts();
    const interval = setInterval(fetchAlerts, 5000); // Poll every 5 seconds
    return () => clearInterval(interval);
  }, []);

  const fetchAlerts = async () => {
    try {
      const [alertsRes, statsRes] = await Promise.all([
        axios.get('/api/logs?limit=10'),
        axios.get('/api/stats'),
      ]);
      setAlerts(alertsRes.data);
      setStats(statsRes.data);
      setIsLoading(false);
    } catch (error) {
      console.error('Error fetching data:', error);
    }
  };

  const handleFileUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    try {
      await axios.post('/api/predict/batch', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      fetchAlerts(); // Refresh alerts after upload
    } catch (error) {
      console.error('Error uploading file:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100">
      {/* Header */}
      <header className="bg-gray-800 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 py-4 sm:px-6 lg:px-8 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-cyan-400">Intrusion Detection System</h1>
          <div className="flex items-center space-x-4">
            <div className="relative">
              <label className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-cyan-600 hover:bg-cyan-700 cursor-pointer">
                <Upload className="h-4 w-4 mr-2" />
                Upload PCAP
                <input
                  type="file"
                  accept=".pcap,.csv"
                  className="hidden"
                  onChange={handleFileUpload}
                />
              </label>
            </div>
            <div className="h-8 w-8 rounded-full bg-cyan-600 flex items-center justify-center">
              <span className="text-sm font-medium">AD</span>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 mb-8">
          <StatCard
            title="Total Traffic"
            value={stats.total}
            icon={<Activity className="h-6 w-6" />}
            color="indigo"
          />
          <StatCard
            title="Normal Traffic"
            value={stats.normal}
            icon={<Shield className="h-6 w-6" />}
            color="green"
          />
          <StatCard
            title="Attack Traffic"
            value={stats.attacks}
            icon={<AlertTriangle className="h-6 w-6" />}
            color="red"
          />
          <StatCard
            title="Attack Types"
            value={Object.keys(stats.attackTypes).length}
            icon={<BarChart2 className="h-6 w-6" />}
            color="yellow"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* 3D Globe Visualization */}
          <div className="lg:col-span-2 bg-gray-800 rounded-lg shadow-lg p-4">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-medium text-gray-200">Global Traffic</h2>
              <div className="flex items-center space-x-2 text-sm text-gray-400">
                <span className="inline-block w-3 h-3 rounded-full bg-cyan-500"></span>
                <span>Normal</span>
                <span className="inline-block w-3 h-3 rounded-full bg-red-500 ml-2"></span>
                <span>Attack</span>
              </div>
            </div>
            <div className="h-96 rounded-lg overflow-hidden">
              <NetworkGlobe alerts={alerts} />
            </div>
          </div>

          {/* Recent Alerts */}
          <div className="bg-gray-800 rounded-lg shadow-lg p-4">
            <h2 className="text-lg font-medium text-gray-200 mb-4">Recent Alerts</h2>
            <AlertTable alerts={alerts} isLoading={isLoading} />
          </div>
        </div>

        {/* Traffic Analysis */}
        <div className="bg-gray-800 rounded-lg shadow-lg p-4">
          <h2 className="text-lg font-medium text-gray-200 mb-4">Traffic Analysis</h2>
          <TrafficChart data={stats.attackTypes} />
        </div>
      </main>
    </div>
  );
};

const StatCard = ({ title, value, icon, color }) => {
  const colors = {
    indigo: 'bg-indigo-500',
    green: 'bg-green-500',
    red: 'bg-red-500',
    yellow: 'bg-yellow-500',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-gray-800 rounded-lg shadow-lg p-6"
    >
      <div className="flex items-center">
        <div className={`p-3 rounded-full ${colors[color]} bg-opacity-10`}>
          {React.cloneElement(icon, { className: `h-6 w-6 ${colors[color]}` })}
        </div>
        <div className="ml-4">
          <p className="text-sm font-medium text-gray-400">{title}</p>
          <p className="text-2xl font-semibold text-gray-100">{value}</p>
        </div>
      </div>
    </motion.div>
  );
};

export default Dashboard;
