'use client';

import { useState, useEffect } from 'react';

interface Video {
  id: string;
  name: string;
  path: string;
  startTime?: string;
  endTime?: string;
}

interface VideoCardProps {
  video: Video;
  onUpdate: (id: string, startTime: string, endTime: string) => void;
  onRemove: (id: string) => void;
}

export default function VideoCard({ video, onUpdate, onRemove }: VideoCardProps) {
  const [startTime, setStartTime] = useState(video.startTime || '00:00:00');
  const [endTime, setEndTime] = useState(video.endTime || '00:00:00');

  useEffect(() => {
    if (startTime && endTime && (startTime !== '00:00:00' || endTime !== '00:00:00')) {
      onUpdate(video.id, startTime, endTime);
    }
  }, [startTime, endTime, video.id, onUpdate]);

  const formatTimeInput = (value: string): string => {
    // إزالة جميع الأحرف غير الرقمية
    const numbers = value.replace(/\D/g, '');
    
    // تحديد الطول إلى 6 أرقام كحد أقصى (hhmmss)
    const limitedNumbers = numbers.slice(0, 6);
    
    // إضافة الأصفار في البداية إذا لزم الأمر
    const paddedNumbers = limitedNumbers.padStart(6, '0');
    
    // تقسيم إلى ساعات ودقائق وثواني
    const hours = paddedNumbers.slice(0, 2);
    const minutes = paddedNumbers.slice(2, 4);
    const seconds = paddedNumbers.slice(4, 6);
    
    // التحقق من صحة القيم
    const validHours = Math.min(parseInt(hours), 23).toString().padStart(2, '0');
    const validMinutes = Math.min(parseInt(minutes), 59).toString().padStart(2, '0');
    const validSeconds = Math.min(parseInt(seconds), 59).toString().padStart(2, '0');
    
    return `${validHours}:${validMinutes}:${validSeconds}`;
  };

  const handleStartTimeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatTimeInput(e.target.value);
    setStartTime(formatted);
  };

  const handleEndTimeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatTimeInput(e.target.value);
    setEndTime(formatted);
  };

  const calculateDuration = (): string => {
    if (!startTime || !endTime || startTime === '00:00:00' || endTime === '00:00:00') {
      return 'غير محدد';
    }

    const [startH, startM, startS] = startTime.split(':').map(Number);
    const [endH, endM, endS] = endTime.split(':').map(Number);

    const startTotalSeconds = startH * 3600 + startM * 60 + startS;
    const endTotalSeconds = endH * 3600 + endM * 60 + endS;

    if (endTotalSeconds <= startTotalSeconds) {
      return 'وقت غير صحيح';
    }

    const durationSeconds = endTotalSeconds - startTotalSeconds;
    const hours = Math.floor(durationSeconds / 3600);
    const minutes = Math.floor((durationSeconds % 3600) / 60);
    const seconds = durationSeconds % 60;

    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  const isReady = startTime !== '00:00:00' && endTime !== '00:00:00' && calculateDuration() !== 'وقت غير صحيح';

  return (
    <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-gray-200/50 shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden group">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-4 text-white relative">
        <div className="flex items-start justify-between">
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-lg truncate mb-1">{video.name}</h3>
            <p className="text-blue-100 text-sm opacity-90">
              {video.path.length > 50 ? `...${video.path.slice(-47)}` : video.path}
            </p>
          </div>
          <button
            onClick={() => onRemove(video.id)}
            className="ml-3 p-2 hover:bg-white/20 rounded-xl transition-colors cursor-pointer flex-shrink-0"
            title="حذف الفيديو"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="p-6 space-y-6">
        {/* Time Inputs */}
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              وقت البداية
            </label>
            <div className="relative">
              <input
                type="text"
                value={startTime}
                onChange={handleStartTimeChange}
                placeholder="00:00:00"
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors text-center font-mono text-lg bg-gray-50 hover:bg-white"
                maxLength={8}
              />
              <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
                <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
            <p className="text-xs text-gray-500 mt-1">صيغة: ساعة:دقيقة:ثانية (مثال: 01:30:45)</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              وقت النهاية
            </label>
            <div className="relative">
              <input
                type="text"
                value={endTime}
                onChange={handleEndTimeChange}
                placeholder="00:00:00"
                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors text-center font-mono text-lg bg-gray-50 hover:bg-white"
                maxLength={8}
              />
              <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
                <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
            <p className="text-xs text-gray-500 mt-1">صيغة: ساعة:دقيقة:ثانية (مثال: 02:15:30)</p>
          </div>
        </div>

        {/* Duration Display */}
        <div className="bg-gray-50 rounded-xl p-4">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-gray-700">مدة المقطع:</span>
            <span className={`font-mono text-lg font-semibold ${
              calculateDuration() === 'وقت غير صحيح' 
                ? 'text-red-600' 
                : calculateDuration() === 'غير محدد'
                ? 'text-gray-400'
                : 'text-green-600'
            }`}>
              {calculateDuration()}
            </span>
          </div>
        </div>

        {/* Status */}
        <div className="flex items-center justify-center">
          <div className={`inline-flex items-center px-4 py-2 rounded-full text-sm font-medium ${
            isReady
              ? 'bg-green-100 text-green-800 border border-green-200'
              : 'bg-yellow-100 text-yellow-800 border border-yellow-200'
          }`}>
            <div className={`w-2 h-2 rounded-full mr-2 ${
              isReady ? 'bg-green-500' : 'bg-yellow-500'
            }`}></div>
            {isReady ? 'جاهز للاستخراج' : 'يحتاج إعداد'}
          </div>
        </div>
      </div>
    </div>
  );
}