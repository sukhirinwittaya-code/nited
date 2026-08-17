const CONFIG = {
  SCRIPT_URL: 'https://script.google.com/macros/s/AKfycbzYBYvtlg2EHrS0jM-nQ_n4pCOgx6igfD7sD50hSBgsHlxs3tFItdlAorpUSRtZgRsKvA/exec',
  SPREADSHEET_ID: '1hnQPpBMDcc7pWq7z2GLOOhDRHDRilY_cMZWG2D8f31g',
  DRIVE_FOLDER_ID: '1VLaqOsUbVAQR6XtspnnIBYIna2lSdBMG',
  SCHOOL_NAME: 'โรงเรียนสุคิรินวิทยา',
  SYSTEM_NAME: 'ระบบนิเทศภายใน',

  DEPARTMENTS: [
    'คณิตศาสตร์',
    'วิทยาศาสตร์',
    'ภาษาไทย',
    'ภาษาอังกฤษ',
    'สังคมศึกษาฯ',
    'พลศึกษา',
    'ศิลปะ',
    'การงานอาชีพฯ',
    'เทคโนโลยีสารสนเทศ',
    'แนะแนว'
  ],

  PERIODS: [
    { value: '1', label: 'คาบที่ 1 (08:30-09:15)' },
    { value: '2', label: 'คาบที่ 2 (09:15-10:00)' },
    { value: '3', label: 'คาบที่ 3 (10:00-10:45)' },
    { value: 'break', label: 'พัก break (10:45-11:15)' },
    { value: '4', label: 'คาบที่ 4 (11:15-12:00)' },
    { value: '5', label: 'คาบที่ 5 (12:00-12:45)' },
    { value: '6', label: 'คาบที่ 6 (13:30-14:15)' },
    { value: '7', label: 'คาบที่ 7 (14:15-15:00)' },
    { value: '8', label: 'คาบที่ 8 (15:00-15:45)' }
  ],

  TIME_SLOTS: [
    'เช้า (08:30-12:00)',
    'บ่าย (13:30-15:45)',
    'ทั้งวัน'
  ],

  CLASS_LEVELS: [
    'ม.1', 'ม.2', 'ม.3', 'ม.4', 'ม.5', 'ม.6'
  ],

  FILE_TYPES: [
    { value: 'แผนการสอน', icon: 'fa-file-alt', accept: '.pdf,.doc,.docx' },
    { value: 'สื่อการสอน', icon: 'fa-photo-video', accept: '.jpg,.jpeg,.png,.gif,.ppt,.pptx,.pdf' },
    { value: 'ภาพกิจกรรม', icon: 'fa-camera', accept: '.jpg,.jpeg,.png,.gif' },
    { value: 'คลิปวิดีโอ', icon: 'fa-video', accept: '' }
  ],

  STATUS_COLORS: {
    'รอดำเนินการ': '#f59e0b',
    'ยืนยันแล้ว': '#3b82f6',
    'นิเทศแล้ว': '#10b981',
    'ปฏิเสธ': '#ef4444',
    'รอตรวจสอบ': '#f59e0b',
    'ผ่าน': '#10b981',
    'ปรับปรุง': '#ef4444'
  },

  QUALITY_LEVELS: ['ดีมาก', 'ดี', 'พอใช้', 'ปรับปรุง']
};
