const SPREADSHEET_ID = '1hnQPpBMDcc7pWq7z2GLOOhDRHDRilY_cMZWG2D8f31g';
const FOLDER_ID = '1VLaqOsUbVAQR6XtspnnIBYIna2lSdBMG';
const ADMIN_PASSWORD = 'admin1234';

const SHEETS = {
  BOOKING: 'Booking',
  FILES: 'Files',
  EVALUATION: 'Supervision'
};

const FILE_FOLDERS = {
  Plans: 'Plans',
  Media: 'Media',
  Photos: 'Photos',
  Clips: 'Clips'
};

function doGet(e) {
  return ContentService.createTextOutput(JSON.stringify({
    status: 'ok',
    message: 'Sukhirin Wittaya Supervision System API'
  })).setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    const action = data.action;
    let result;

    switch (action) {
      case 'getBookings':
        result = getBookings(data);
        break;
      case 'addBooking':
        result = addBooking(data);
        break;
      case 'updateBookingStatus':
        result = updateBookingStatus(data);
        break;
      case 'deleteBooking':
        result = deleteBooking(data);
        break;
      case 'uploadFile':
        result = uploadFile(data);
        break;
      case 'getFiles':
        result = getFiles(data);
        break;
      case 'getFileById':
        result = getFileById(data);
        break;
      case 'updateFileStatus':
        result = updateFileStatus(data);
        break;
      case 'deleteFile':
        result = deleteFile(data);
        break;
      case 'addEvaluation':
        result = addEvaluation(data);
        break;
      case 'getEvaluations':
        result = getEvaluations(data);
        break;
      case 'getEvaluationByBooking':
        result = getEvaluationByBooking(data);
        break;
      case 'getStats':
        result = getStats(data);
        break;
      case 'login':
        result = login(data);
        break;
      case 'getTeachers':
        result = getTeachers(data);
        break;
      case 'getBookedSlots':
        result = getBookedSlots(data);
        break;
      case 'getIndividualReport':
        result = getIndividualReport(data);
        break;
      case 'getDepartmentReport':
        result = getDepartmentReport(data);
        break;
      default:
        result = { success: false, message: 'Unknown action: ' + action };
    }

    return ContentService.createTextOutput(JSON.stringify(result))
      .setMimeType(ContentService.MimeType.JSON);

  } catch (error) {
    return ContentService.createTextOutput(JSON.stringify({
      success: false,
      message: error.toString()
    })).setMimeType(ContentService.MimeType.JSON);
  }
}

function getSheet(name) {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  let sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
    initializeSheet(sheet, name);
  }
  return sheet;
}

function initializeSheet(sheet, name) {
  const headers = {
    [SHEETS.BOOKING]: ['Timestamp', 'Date', 'Time', 'TeacherName', 'Department', 'Period', 'SubjectName', 'SubjectCode', 'ClassLevel', 'Room', 'Status'],
    [SHEETS.FILES]: ['Timestamp', 'TeacherName', 'FileType', 'FileURL', 'DriveFileID', 'FileName', 'Status', 'BookingDate'],
    [SHEETS.EVALUATION]: ['Timestamp', 'TeacherName', 'SupervisionDate', 'Strengths', 'Improvements', 'Suggestions', 'Summary', 'QualityLevel', 'BookingRow']
  };
  if (headers[name]) {
    sheet.getRange(1, 1, 1, headers[name].length).setValues([headers[name]]);
    sheet.getRange(1, 1, 1, headers[name].length).setFontWeight('bold');
    sheet.setFrozenRows(1);
  }
}

function login(data) {
  if (data.password === ADMIN_PASSWORD) {
    return { success: true, isAdmin: true, message: 'Login successful' };
  }
  return { success: false, isAdmin: false, message: 'รหัสผ่านไม่ถูกต้อง' };
}

function getBookings(data) {
  const sheet = getSheet(SHEETS.BOOKING);
  const rows = sheet.getDataRange().getValues();
  if (rows.length <= 1) return { success: true, data: [] };

  let bookings = [];
  for (let i = 1; i < rows.length; i++) {
    const booking = {
      row: i + 1,
      timestamp: rows[i][0],
      date: rows[i][1],
      time: rows[i][2],
      teacherName: rows[i][3],
      department: rows[i][4],
      period: rows[i][5],
      subjectName: rows[i][6],
      subjectCode: rows[i][7],
      classLevel: rows[i][8],
      room: rows[i][9],
      status: rows[i][10]
    };

    if (data.filter) {
      if (data.filter.teacherName && booking.teacherName !== data.filter.teacherName) continue;
      if (data.filter.department && booking.department !== data.filter.department) continue;
      if (data.filter.status && booking.status !== data.filter.status) continue;
      if (data.filter.date && booking.date !== data.filter.date) continue;
    }

    bookings.push(booking);
  }

  return { success: true, data: bookings };
}

function addBooking(data) {
  const sheet = getSheet(SHEETS.BOOKING);

  if (checkDuplicateBooking(sheet, data.date, data.time, data.period, data.room)) {
    return { success: false, message: 'มีการจองวัน-เวลานี้แล้ว กรุณาเลือกช่วงเวลาหรือห้องอื่น' };
  }

  const row = [
    new Date().toISOString(),
    data.date,
    data.time,
    data.teacherName,
    data.department,
    data.period,
    data.subjectName,
    data.subjectCode,
    data.classLevel,
    data.room,
    'รอดำเนินการ'
  ];

  sheet.appendRow(row);
  return { success: true, message: 'จองวันนิเทศสำเร็จ', data: { row: sheet.getLastRow() } };
}

function checkDuplicateBooking(sheet, date, time, period, room) {
  const rows = sheet.getDataRange().getValues();
  for (let i = 1; i < rows.length; i++) {
    if (rows[i][1] === date && rows[i][2] === time && rows[i][5] === period && rows[i][9] === room && rows[i][10] !== 'ปฏิเสธ') {
      return true;
    }
  }
  return false;
}

function updateBookingStatus(data) {
  const sheet = getSheet(SHEETS.BOOKING);
  sheet.getRange(data.row, 11).setValue(data.status);
  return { success: true, message: 'อัพเดทสถานะสำเร็จ' };
}

function deleteBooking(data) {
  const sheet = getSheet(SHEETS.BOOKING);
  sheet.deleteRow(data.row);
  return { success: true, message: 'ลบการจองสำเร็จ' };
}

function getBookedSlots(data) {
  const sheet = getSheet(SHEETS.BOOKING);
  const rows = sheet.getDataRange().getValues();
  const slots = [];

  for (let i = 1; i < rows.length; i++) {
    if (rows[i][10] !== 'ปฏิเสธ') {
      slots.push({
        date: rows[i][1],
        time: rows[i][2],
        period: rows[i][5],
        room: rows[i][9],
        status: rows[i][10]
      });
    }
  }

  return { success: true, data: slots };
}

function uploadFile(data) {
  const sheet = getSheet(SHEETS.FILES);

  let fileURL = '';
  let driveFileID = '';

  if (data.fileData && data.fileType !== 'คลิปวิดีโอ') {
    const folder = getOrCreateSubFolder(data.fileType);
    const blob = Utilities.newBlob(
      Utilities.base64Decode(data.fileData),
      data.mimeType,
      data.fileName
    );
    const file = folder.createFile(blob);
    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    fileURL = file.getUrl();
    driveFileID = file.getId();
  } else if (data.fileType === 'คลิปวิดีโอ') {
    fileURL = data.fileURL || '';
    driveFileID = 'LINK';
  }

  const row = [
    new Date().toISOString(),
    data.teacherName,
    data.fileType,
    fileURL,
    driveFileID,
    data.fileName || '',
    'รอตรวจสอบ',
    data.bookingDate || ''
  ];

  sheet.appendRow(row);
  return { success: true, message: 'อัพโหลดไฟล์สำเร็จ', data: { url: fileURL, id: driveFileID } };
}

function getOrCreateSubFolder(fileType) {
  const parentFolder = DriveApp.getFolderById(FOLDER_ID);
  const folderMap = {
    'แผนการสอน': 'Plans',
    'สื่อการสอน': 'Media',
    'ภาพกิจกรรม': 'Photos',
    'คลิปวิดีโอ': 'Clips'
  };
  const folderName = folderMap[fileType] || 'Other';
  const folders = parentFolder.getFoldersByName(folderName);

  if (folders.hasNext()) {
    return folders.next();
  }
  return parentFolder.createFolder(folderName);
}

function getFiles(data) {
  const sheet = getSheet(SHEETS.FILES);
  const rows = sheet.getDataRange().getValues();
  if (rows.length <= 1) return { success: true, data: [] };

  let files = [];
  for (let i = 1; i < rows.length; i++) {
    const file = {
      row: i + 1,
      timestamp: rows[i][0],
      teacherName: rows[i][1],
      fileType: rows[i][2],
      fileURL: rows[i][3],
      driveFileID: rows[i][4],
      fileName: rows[i][5],
      status: rows[i][6],
      bookingDate: rows[i][7]
    };

    if (data.filter) {
      if (data.filter.teacherName && file.teacherName !== data.filter.teacherName) continue;
      if (data.filter.status && file.status !== data.filter.status) continue;
      if (data.filter.fileType && file.fileType !== data.filter.fileType) continue;
    }

    files.push(file);
  }

  return { success: true, data: files };
}

function getFileById(data) {
  const sheet = getSheet(SHEETS.FILES);
  const rows = sheet.getDataRange().getValues();
  for (let i = 1; i < rows.length; i++) {
    if (i + 1 === data.row) {
      return {
        success: true,
        data: {
          row: i + 1,
          timestamp: rows[i][0],
          teacherName: rows[i][1],
          fileType: rows[i][2],
          fileURL: rows[i][3],
          driveFileID: rows[i][4],
          fileName: rows[i][5],
          status: rows[i][6],
          bookingDate: rows[i][7]
        }
      };
    }
  }
  return { success: false, message: 'ไม่พบไฟล์' };
}

function updateFileStatus(data) {
  const sheet = getSheet(SHEETS.FILES);
  sheet.getRange(data.row, 7).setValue(data.status);
  return { success: true, message: 'อัพเดทสถานะไฟล์สำเร็จ' };
}

function deleteFile(data) {
  const sheet = getSheet(SHEETS.FILES);
  if (data.driveFileID && data.driveFileID !== 'LINK') {
    try {
      DriveApp.getFileById(data.driveFileID).setTrashed(true);
    } catch (e) {}
  }
  sheet.deleteRow(data.row);
  return { success: true, message: 'ลบไฟล์สำเร็จ' };
}

function addEvaluation(data) {
  const sheet = getSheet(SHEETS.EVALUATION);
  const row = [
    new Date().toISOString(),
    data.teacherName,
    data.supervisionDate,
    data.strengths,
    data.improvements,
    data.suggestions,
    data.summary,
    data.qualityLevel,
    data.bookingRow || ''
  ];

  sheet.appendRow(row);
  return { success: true, message: 'บันทึกผลการประเมินสำเร็จ' };
}

function getEvaluations(data) {
  const sheet = getSheet(SHEETS.EVALUATION);
  const rows = sheet.getDataRange().getValues();
  if (rows.length <= 1) return { success: true, data: [] };

  let evaluations = [];
  for (let i = 1; i < rows.length; i++) {
    const evaluation = {
      row: i + 1,
      timestamp: rows[i][0],
      teacherName: rows[i][1],
      supervisionDate: rows[i][2],
      strengths: rows[i][3],
      improvements: rows[i][4],
      suggestions: rows[i][5],
      summary: rows[i][6],
      qualityLevel: rows[i][7],
      bookingRow: rows[i][8]
    };

    if (data.filter) {
      if (data.filter.teacherName && evaluation.teacherName !== data.filter.teacherName) continue;
      if (data.filter.date && evaluation.supervisionDate !== data.filter.date) continue;
    }

    evaluations.push(evaluation);
  }

  return { success: true, data: evaluations };
}

function getEvaluationByBooking(data) {
  const sheet = getSheet(SHEETS.EVALUATION);
  const rows = sheet.getDataRange().getValues();
  for (let i = 1; i < rows.length; i++) {
    if (rows[i][8] == data.bookingRow) {
      return {
        success: true,
        data: {
          row: i + 1,
          timestamp: rows[i][0],
          teacherName: rows[i][1],
          supervisionDate: rows[i][2],
          strengths: rows[i][3],
          improvements: rows[i][4],
          suggestions: rows[i][5],
          summary: rows[i][6],
          qualityLevel: rows[i][7],
          bookingRow: rows[i][8]
        }
      };
    }
  }
  return { success: false, message: 'ไม่พบผลการประเมิน' };
}

function getStats(data) {
  const bookingSheet = getSheet(SHEETS.BOOKING);
  const fileSheet = getSheet(SHEETS.FILES);
  const evalSheet = getSheet(SHEETS.EVALUATION);

  const bookingRows = bookingSheet.getDataRange().getValues();
  const fileRows = fileSheet.getDataRange().getValues();
  const evalRows = evalSheet.getDataRange().getValues();

  const stats = {
    totalBookings: 0,
    pendingBookings: 0,
    confirmedBookings: 0,
    completedBookings: 0,
    rejectedBookings: 0,
    totalFiles: 0,
    pendingFiles: 0,
    approvedFiles: 0,
    revisionFiles: 0,
    totalEvaluations: 0,
    departmentStats: {},
    monthlyBookings: {},
    recentBookings: [],
    recentFiles: []
  };

  for (let i = 1; i < bookingRows.length; i++) {
    stats.totalBookings++;
    const status = bookingRows[i][10];
    if (status === 'รอดำเนินการ') stats.pendingBookings++;
    else if (status === 'ยืนยันแล้ว') stats.confirmedBookings++;
    else if (status === 'นิเทศแล้ว') stats.completedBookings++;
    else if (status === 'ปฏิเสธ') stats.rejectedBookings++;

    const dept = bookingRows[i][4];
    if (!stats.departmentStats[dept]) {
      stats.departmentStats[dept] = { total: 0, completed: 0, pending: 0 };
    }
    stats.departmentStats[dept].total++;
    if (status === 'นิเทศแล้ว') stats.departmentStats[dept].completed++;
    else stats.departmentStats[dept].pending++;

    const dateStr = bookingRows[i][1];
    const monthKey = dateStr ? dateStr.substring(0, 7) : 'unknown';
    stats.monthlyBookings[monthKey] = (stats.monthlyBookings[monthKey] || 0) + 1;

    stats.recentBookings.push({
      row: i + 1,
      date: bookingRows[i][1],
      time: bookingRows[i][2],
      teacherName: bookingRows[i][3],
      department: bookingRows[i][4],
      subjectName: bookingRows[i][6],
      status: bookingRows[i][10]
    });
  }

  stats.recentBookings = stats.recentBookings.slice(-10).reverse();

  for (let i = 1; i < fileRows.length; i++) {
    stats.totalFiles++;
    const status = fileRows[i][6];
    if (status === 'รอตรวจสอบ') stats.pendingFiles++;
    else if (status === 'ผ่าน') stats.approvedFiles++;
    else if (status === 'ปรับปรุง') stats.revisionFiles++;

    stats.recentFiles.push({
      row: i + 1,
      teacherName: fileRows[i][1],
      fileType: fileRows[i][2],
      fileName: fileRows[i][5],
      status: fileRows[i][6],
      timestamp: fileRows[i][0]
    });
  }

  stats.recentFiles = stats.recentFiles.slice(-10).reverse();
  stats.totalEvaluations = Math.max(0, evalRows.length - 1);

  return { success: true, data: stats };
}

function getTeachers(data) {
  const sheet = getSheet(SHEETS.BOOKING);
  const rows = sheet.getDataRange().getValues();
  const teachers = new Set();
  for (let i = 1; i < rows.length; i++) {
    if (rows[i][3]) teachers.add(rows[i][3]);
  }
  return { success: true, data: Array.from(teachers).sort() };
}

function getIndividualReport(data) {
  const teacherName = data.teacherName;

  const bookingSheet = getSheet(SHEETS.BOOKING);
  const bookingRows = bookingSheet.getDataRange().getValues();
  const bookings = [];
  for (let i = 1; i < bookingRows.length; i++) {
    if (bookingRows[i][3] === teacherName) {
      bookings.push({
        date: bookingRows[i][1],
        time: bookingRows[i][2],
        department: bookingRows[i][4],
        period: bookingRows[i][5],
        subjectName: bookingRows[i][6],
        status: bookingRows[i][10]
      });
    }
  }

  const fileSheet = getSheet(SHEETS.FILES);
  const fileRows = fileSheet.getDataRange().getValues();
  const files = [];
  for (let i = 1; i < fileRows.length; i++) {
    if (fileRows[i][1] === teacherName) {
      files.push({
        fileType: fileRows[i][2],
        fileName: fileRows[i][5],
        status: fileRows[i][6]
      });
    }
  }

  const evalSheet = getSheet(SHEETS.EVALUATION);
  const evalRows = evalSheet.getDataRange().getValues();
  const evaluations = [];
  for (let i = 1; i < evalRows.length; i++) {
    if (evalRows[i][1] === teacherName) {
      evaluations.push({
        date: evalRows[i][2],
        strengths: evalRows[i][3],
        improvements: evalRows[i][4],
        suggestions: evalRows[i][5],
        summary: evalRows[i][6],
        qualityLevel: evalRows[i][7]
      });
    }
  }

  return {
    success: true,
    data: {
      teacherName: teacherName,
      bookings: bookings,
      files: files,
      evaluations: evaluations
    }
  };
}

function getDepartmentReport(data) {
  const sheet = getSheet(SHEETS.BOOKING);
  const rows = sheet.getDataRange().getValues();
  const departments = {};

  for (let i = 1; i < rows.length; i++) {
    const dept = rows[i][4];
    if (!departments[dept]) {
      departments[dept] = {
        name: dept,
        total: 0,
        completed: 0,
        pending: 0,
        rejected: 0,
        teachers: new Set()
      };
    }
    departments[dept].total++;
    departments[dept].teachers.add(rows[i][3]);
    const status = rows[i][10];
    if (status === 'นิเทศแล้ว') departments[dept].completed++;
    else if (status === 'ปฏิเสธ') departments[dept].rejected++;
    else departments[dept].pending++;
  }

  const result = {};
  for (const key in departments) {
    result[key] = {
      name: departments[key].name,
      total: departments[key].total,
      completed: departments[key].completed,
      pending: departments[key].pending,
      rejected: departments[key].rejected,
      teacherCount: departments[key].teachers.size
    };
  }

  return { success: true, data: result };
}
