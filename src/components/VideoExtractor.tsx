'use client';

import { useState, useEffect } from 'react';
import VideoCard from './VideoCard';
import CustomAlert from './CustomAlert';
import { useAlert } from '../hooks/useAlert';

interface Video {
  id: string;
  name: string;
  path: string;
  startTime?: string;
  endTime?: string;
}

// ElectronAPI types are defined in src/types/electron.d.ts

export default function VideoExtractor() {
  const [videos, setVideos] = useState<Video[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [currentDirectory, setCurrentDirectory] = useState<string>('');
  const { alert, showAlert, showConfirm, hideAlert } = useAlert();

  useEffect(() => {
    const loadCurrentDirectory = async () => {
      if (window.electronAPI?.getCurrentDirectory) {
        try {
          const dir = await window.electronAPI.getCurrentDirectory();
          setCurrentDirectory(dir);
        } catch (error) {
          console.error('خطأ في تحميل المجلد الحالي:', error);
        }
      }
    };

    loadCurrentDirectory();
  }, []);

  const handleSelectVideos = async () => {
    if (!window.electronAPI?.selectVideos) {
      showAlert('خطأ', 'واجهة Electron غير متوفرة', 'error');
      return;
    }

    try {
      setIsLoading(true);
      const videoPaths = await window.electronAPI.selectVideos();
      
      if (videoPaths && videoPaths.length > 0) {
        const newVideos: Video[] = videoPaths.map((path, index) => ({
          id: `video-${Date.now()}-${index}`,
          name: path.split('\\').pop() || path.split('/').pop() || 'فيديو غير معروف',
          path: path
        }));
        
        setVideos(prev => [...prev, ...newVideos]);
        showAlert('نجح', `تم إضافة ${videoPaths.length} فيديو بنجاح`, 'success');
      }
    } catch (error) {
      console.error('خطأ في اختيار الفيديوهات:', error);
      showAlert('خطأ', 'حدث خطأ أثناء اختيار الفيديوهات', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdateVideo = (id: string, startTime: string, endTime: string) => {
    setVideos(prev => prev.map(video => 
      video.id === id 
        ? { ...video, startTime, endTime }
        : video
    ));
  };

  const handleRemoveVideo = (id: string) => {
    const video = videos.find(v => v.id === id);
    if (video) {
      showConfirm(
        'تأكيد الحذف',
        `هل أنت متأكد من حذف الفيديو "${video.name}"؟`,
        () => {
          setVideos(prev => prev.filter(video => video.id !== id));
          showAlert('تم الحذف', 'تم حذف الفيديو بنجاح', 'success');
        },
        'حذف',
        'إلغاء'
      );
    }
  };

  const handleClearAll = () => {
    if (videos.length === 0) {
      showAlert('تنبيه', 'لا توجد فيديوهات لحذفها', 'warning');
      return;
    }

    showConfirm(
      'تأكيد مسح الكل',
      `هل أنت متأكد من حذف جميع الفيديوهات (${videos.length} فيديو)؟`,
      () => {
        setVideos([]);
        showAlert('تم المسح', 'تم حذف جميع الفيديوهات بنجاح', 'success');
      },
      'مسح الكل',
      'إلغاء'
    );
  };

  const handleChangeDirectory = async () => {
    if (!window.electronAPI?.selectDirectory) {
      showAlert('خطأ', 'واجهة اختيار المجلد غير متوفرة', 'error');
      return;
    }

    try {
      const newDirectory = await window.electronAPI.selectDirectory();
      if (newDirectory) {
        showConfirm(
          'تغيير مجلد الحفظ',
          `هل تريد تغيير مجلد الحفظ إلى:\n${newDirectory}`,
          () => {
            setCurrentDirectory(newDirectory);
            showAlert('تم التغيير', 'تم تغيير مجلد الحفظ بنجاح', 'success');
          },
          'تغيير',
          'إلغاء'
        );
      }
    } catch (error) {
      console.error('خطأ في اختيار المجلد:', error);
      showAlert('خطأ', 'حدث خطأ أثناء اختيار المجلد', 'error');
    }
  };

  const handleCreateJSON = async () => {
    if (!window.electronAPI?.saveJson) {
      showAlert('خطأ', 'واجهة حفظ JSON غير متوفرة', 'error');
      return;
    }

    const videosWithTimes = videos.filter(video => video.startTime && video.endTime);
    
    if (videosWithTimes.length === 0) {
      showAlert('تنبيه', 'يرجى تحديد أوقات البداية والنهاية لجميع الفيديوهات', 'warning');
      return;
    }

    if (videosWithTimes.length < videos.length) {
      const incompleteCount = videos.length - videosWithTimes.length;
      showAlert('تنبيه', `هناك ${incompleteCount} فيديو لم يتم تحديد أوقاتها بعد`, 'warning');
      return;
    }

    try {
      setIsLoading(true);
      
      // إنشاء كائن JSON بالتنسيق المطلوب
      const jsonData: { [key: string]: { startTime: string; endTime: string } } = {};
      
      videosWithTimes.forEach(video => {
        jsonData[video.name] = {
          startTime: video.startTime!,
          endTime: video.endTime!
        };
      });

      // الحصول على مجلد الفيديو الأول (جميع الفيديوهات من نفس المجلد)
      const videoDirectory = videosWithTimes[0].path.substring(0, videosWithTimes[0].path.lastIndexOf('\\'));

      // حفظ ملف JSON في نفس مكان الفيديوهات
      const result = await window.electronAPI.saveJson(jsonData, videoDirectory);
      
      if (result.success) {
        showAlert('نجح', `تم إنشاء ملف JSON بنجاح!\nالمسار: ${result.filePath}`, 'success');
      } else {
        showAlert('خطأ', result.message || 'فشل في إنشاء ملف JSON', 'error');
      }
    } catch (error) {
      console.error('خطأ في إنشاء ملف JSON:', error);
      showAlert('خطأ', 'حدث خطأ أثناء إنشاء ملف JSON', 'error');
    } finally {
      setIsLoading(false);
    }
  };



  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-sm border-b border-gray-200/50 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                Hisas Online Editor
              </h1>
              <p className="text-gray-600 mt-1">قم بقص واستخراج أجزاء من الفيديوهات بسهولة</p>
            </div>
            <div className="flex items-center gap-3">
              <div className="text-sm text-gray-500">
                <span className="font-medium">مجلد الحفظ:</span>
                <br />
                <span className="text-xs">{currentDirectory || 'غير محدد'}</span>
              </div>
              <button
                onClick={handleChangeDirectory}
                className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl transition-colors cursor-pointer text-sm"
              >
                تغيير المجلد
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Control Buttons */}
        <div className="bg-white/70 backdrop-blur-sm rounded-2xl p-6 mb-8 border border-gray-200/50 shadow-lg">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* زر اختيار الفيديوهات */}
            <div className="text-center">
              <button
                onClick={handleSelectVideos}
                disabled={isLoading}
                className="w-full px-6 py-4 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 disabled:from-gray-400 disabled:to-gray-500 text-white rounded-xl font-medium transition-all duration-200 cursor-pointer shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 disabled:transform-none disabled:cursor-not-allowed flex items-center justify-center gap-3"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                {isLoading ? 'جاري التحميل...' : 'اختيار فيديوهات'}
              </button>
              <p className="text-xs text-gray-500 mt-2">إضافة فيديوهات جديدة للقائمة</p>
            </div>

            {/* زر إنشاء ملف JSON */}
            <div className="text-center">
              <button
                onClick={handleCreateJSON}
                disabled={isLoading || videos.length === 0}
                className="w-full px-6 py-4 bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-700 hover:to-purple-800 disabled:from-gray-400 disabled:to-gray-500 text-white rounded-xl font-medium transition-all duration-200 cursor-pointer shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 disabled:transform-none disabled:cursor-not-allowed flex items-center justify-center gap-3"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                {isLoading ? 'جاري الإنشاء...' : `إنشاء JSON`}
              </button>
              <p className="text-xs text-gray-500 mt-2">حفظ معلومات الأوقات في ملف JSON</p>
            </div>



            {/* زر مسح الكل */}
            <div className="text-center">
              <button
                onClick={handleClearAll}
                disabled={isLoading || videos.length === 0}
                className="w-full px-6 py-4 bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 disabled:from-gray-400 disabled:to-gray-500 text-white rounded-xl font-medium transition-all duration-200 cursor-pointer shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 disabled:transform-none disabled:cursor-not-allowed flex items-center justify-center gap-3"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
                مسح الكل
              </button>
              <p className="text-xs text-gray-500 mt-2">حذف جميع الفيديوهات من القائمة</p>
            </div>
          </div>
        </div>

        {/* Videos List */}
        {videos.length > 0 ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {videos.map((video) => (
              <VideoCard
                key={video.id}
                video={video}
                onUpdate={handleUpdateVideo}
                onRemove={handleRemoveVideo}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-16">
            <div className="bg-white/70 backdrop-blur-sm rounded-2xl p-12 border border-gray-200/50 shadow-lg max-w-md mx-auto">
              <div className="w-24 h-24 bg-gradient-to-br from-blue-100 to-purple-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <svg className="w-12 h-12 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-gray-800 mb-3">لا توجد فيديوهات</h3>
              <p className="text-gray-600 mb-6">ابدأ بإضافة فيديوهات لتتمكن من قصها واستخراج أجزاء منها</p>
              <button
                onClick={handleSelectVideos}
                className="px-6 py-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white rounded-xl font-medium transition-all duration-200 cursor-pointer shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
              >
                اختيار فيديوهات
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Custom Alert */}
      <CustomAlert
        isOpen={alert.isOpen}
        onClose={hideAlert}
        onConfirm={alert.onConfirm}
        title={alert.title}
        message={alert.message}
        type={alert.type}
        confirmText={alert.confirmText}
        cancelText={alert.cancelText}
      />

      {/* Footer */}
      <footer className="bg-white/80 backdrop-blur-sm border-t border-gray-200/50 mt-12">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="text-center">
            <p className="text-sm text-gray-600 mb-2">
              © 2025 Hisas Online Editor. جميع الحقوق محفوظة.
            </p>
            <p className="text-xs text-gray-500">
              تم تطوير هذا التطبيق بواسطة فريق Hisas Online Editor
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}