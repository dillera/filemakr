import React, { useEffect, useState } from 'react';
import { Info, Server, Code, Heart } from 'lucide-react';

interface SystemInfo {
  platform: string;
  userAgent: string;
  language: string;
  timezone: string;
  screenResolution: string;
}

interface ApiStatus {
  success: boolean;
  message: string;
  timestamp: string;
  responseTime?: number;
}

interface PackageInfo {
  version: string;
  name: string;
}

export const About: React.FC = () => {
  const [systemInfo, setSystemInfo] = useState<SystemInfo | null>(null);
  const [apiStatus, setApiStatus] = useState<ApiStatus | null>(null);
  const [packageInfo, setPackageInfo] = useState<PackageInfo | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Gather system information
    const sysInfo: SystemInfo = {
      platform: navigator.platform,
      userAgent: navigator.userAgent,
      language: navigator.language,
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      screenResolution: `${screen.width} x ${screen.height}`,
    };
    setSystemInfo(sysInfo);

    // Get package version
    fetch('/package.json')
      .then(response => response.json())
      .then(data => setPackageInfo(data))
      .catch(() => {
        // Fallback version info
        setPackageInfo({ name: 'FileMakr', version: '1.5.0' });
      });

    // Check API status
    checkApiStatus();
    setIsLoading(false);
  }, []);

  const checkApiStatus = async () => {
    const startTime = Date.now();
    try {
      const response = await fetch('http://localhost:3001/api/health');
      const endTime = Date.now();
      const data = await response.json();
      
      setApiStatus({
        ...data,
        responseTime: endTime - startTime
      });
    } catch (error) {
      setApiStatus({
        success: false,
        message: 'API connection failed',
        timestamp: new Date().toISOString(),
        responseTime: undefined
      });
    }
  };

  const refreshApiStatus = () => {
    setApiStatus(null);
    checkApiStatus();
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-gray-600">Loading system information...</div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-8">
      {/* Header */}
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-bold text-gray-900">About FileMakr</h1>
        <p className="text-lg text-gray-600 max-w-2xl mx-auto">
          A modern web-based database application inspired by FileMaker Pro, 
          built with React, TypeScript, Node.js, Express, and SQLite.
        </p>
      </div>

      {/* Version Information */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex items-center space-x-2 mb-4">
          <Info className="h-5 w-5 text-blue-600" />
          <h2 className="text-xl font-semibold text-gray-900">Version Information</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <span className="font-medium text-gray-700">Application:</span>
            <span className="ml-2 text-gray-600">{packageInfo?.name || 'FileMakr'}</span>
          </div>
          <div>
            <span className="font-medium text-gray-700">Version:</span>
            <span className="ml-2 text-gray-600">{packageInfo?.version || '1.5.0'}</span>
          </div>
          <div>
            <span className="font-medium text-gray-700">Build Date:</span>
            <span className="ml-2 text-gray-600">{new Date().toLocaleDateString()}</span>
          </div>
          <div>
            <span className="font-medium text-gray-700">Environment:</span>
            <span className="ml-2 text-gray-600">Development</span>
          </div>
        </div>
      </div>

      {/* API Status */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <Server className="h-5 w-5 text-green-600" />
            <h2 className="text-xl font-semibold text-gray-900">API Status</h2>
          </div>
          <button
            onClick={refreshApiStatus}
            className="px-3 py-1 text-sm bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
          >
            Refresh
          </button>
        </div>
        
        {apiStatus ? (
          <div className="space-y-3">
            <div className="flex items-center space-x-2">
              <div className={`w-3 h-3 rounded-full ${apiStatus.success ? 'bg-green-500' : 'bg-red-500'}`}></div>
              <span className="font-medium text-gray-700">Status:</span>
              <span className={`${apiStatus.success ? 'text-green-600' : 'text-red-600'}`}>
                {apiStatus.success ? 'Online' : 'Offline'}
              </span>
            </div>
            <div>
              <span className="font-medium text-gray-700">Message:</span>
              <span className="ml-2 text-gray-600">{apiStatus.message}</span>
            </div>
            <div>
              <span className="font-medium text-gray-700">Last Check:</span>
              <span className="ml-2 text-gray-600">
                {new Date(apiStatus.timestamp).toLocaleString()}
              </span>
            </div>
            {apiStatus.responseTime && (
              <div>
                <span className="font-medium text-gray-700">Response Time:</span>
                <span className="ml-2 text-gray-600">{apiStatus.responseTime}ms</span>
              </div>
            )}
          </div>
        ) : (
          <div className="text-gray-600">Checking API status...</div>
        )}
      </div>

      {/* System Information */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex items-center space-x-2 mb-4">
          <Code className="h-5 w-5 text-purple-600" />
          <h2 className="text-xl font-semibold text-gray-900">System Information</h2>
        </div>
        {systemInfo && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <span className="font-medium text-gray-700">Platform:</span>
              <span className="ml-2 text-gray-600">{systemInfo.platform}</span>
            </div>
            <div>
              <span className="font-medium text-gray-700">Language:</span>
              <span className="ml-2 text-gray-600">{systemInfo.language}</span>
            </div>
            <div>
              <span className="font-medium text-gray-700">Timezone:</span>
              <span className="ml-2 text-gray-600">{systemInfo.timezone}</span>
            </div>
            <div>
              <span className="font-medium text-gray-700">Screen:</span>
              <span className="ml-2 text-gray-600">{systemInfo.screenResolution}</span>
            </div>
          </div>
        )}
      </div>

      {/* Technology Stack */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex items-center space-x-2 mb-4">
          <Code className="h-5 w-5 text-indigo-600" />
          <h2 className="text-xl font-semibold text-gray-900">Technology Stack</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h3 className="font-medium text-gray-700 mb-2">Frontend</h3>
            <ul className="text-gray-600 space-y-1">
              <li>• React with TypeScript</li>
              <li>• Vite build tool</li>
              <li>• Tailwind CSS</li>
              <li>• React Query</li>
              <li>• React Router</li>
            </ul>
          </div>
          <div>
            <h3 className="font-medium text-gray-700 mb-2">Backend</h3>
            <ul className="text-gray-600 space-y-1">
              <li>• Node.js with Express</li>
              <li>• SQLite3 database</li>
              <li>• RESTful API design</li>
              <li>• JSON metadata storage</li>
              <li>• CORS and security middleware</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Credits */}
      <div className="bg-gray-50 rounded-lg p-6 text-center">
        <div className="flex items-center justify-center space-x-2 mb-2">
          <Heart className="h-5 w-5 text-red-500" />
          <span className="text-lg font-semibold text-gray-900">Built with passion</span>
        </div>
        <div className="text-gray-600">
          <p>Designed by <span className="font-medium text-blue-600">DillerNet</span></p>
          <p>Built by <span className="font-medium text-purple-600">Claude AI</span></p>
          <p className="mt-2 text-sm">
            Open source project inspired by FileMaker Pro, 
            bringing modern web technologies to database application development.
          </p>
        </div>
      </div>
    </div>
  );
};

export default About;