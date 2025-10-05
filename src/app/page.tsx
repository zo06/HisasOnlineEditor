'use client';

import { useEffect, useState } from 'react';
import VideoExtractor from '@/components/VideoExtractor';

export default function Home() {
  const [isElectron, setIsElectron] = useState(false);

  useEffect(() => {
    setIsElectron(typeof window !== 'undefined' && !!window.electronAPI);
  }, []);

  if (!isElectron) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center p-6">
        <div className="bg-white/80 backdrop-blur-sm rounded-3xl shadow-2xl p-12 max-w-2xl w-full text-center border border-gray-200/50">
          <div className="w-32 h-32 bg-gradient-to-br from-blue-100 to-purple-100 rounded-full flex items-center justify-center mx-auto mb-8">
            <svg className="w-16 h-16 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
            </svg>
          </div>
          
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-6">
            Hisas Online Editor
          </h1>
          
          <div className="space-y-4 text-gray-600 mb-8">
            <p className="text-lg leading-relaxed">
              هذا التطبيق مصمم للعمل مع Electron فقط
            </p>
            <p className="text-base">
              يرجى تشغيل التطبيق من خلال Electron للوصول إلى جميع الميزات
            </p>
          </div>

          <div className="text-center border-t border-gray-200/50 pt-6">
            <p className="text-sm text-gray-500">
              © 2025 Hisas Online Editor. جميع الحقوق محفوظة.
            </p>
          </div>

        </div>
      </div>
    );
  }

  return <VideoExtractor />;
}
