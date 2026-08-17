let currentUser = null;
let isAdmin = false;
let currentPage = 'dashboard';
let calendarDate = new Date();
let selectedFile = null;

// ========== LOGIN ==========
function switchLoginTab(tab) {
  document.querySelectorAll('.login-tab').forEach(t => t.classList.remove('active'));
  event.target.closest('.login-tab').classList.add('active');
  document.getElementById('teacherLoginForm').style.display = tab === 'teacher' ? 'block' : 'none';
  document.getElementById('adminLoginForm').style.display = tab === 'admin' ? 'block' : 'none';
  document.getElementById('loginError').style.display = 'none';
}

function loginAsTeacher() {
  const name = document.getElementById('teacherNameInput').value.trim();
  if (!name) {
    showLoginError('กรุณากรอกชื่อ-สกุล');
    return;
  }
  currentUser = name;
  isAdmin = false;
  enterApp();
}

async function loginAsAdmin() {
  const password = document.getElementById('adminPasswordInput').value;
  if (!password) {
    showLoginError('กรุณากรอกรหัสผ่าน');
    return;
  }
  const result = await API.login(password);
  if (result.success && result.isAdmin) {
    currentUser = 'ผู้ดูแลระบบ';
    isAdmin = true;
    enterApp();
  } else {
    showLoginError(result.message || 'รหัสผ่านไม่ถูกต้อง');
  }
}

function showLoginError(msg) {
  const el = document.getElementById('loginError');
  el.textContent = msg;
  el.style.display = 'block';
}

function enterApp() {
  document.getElementById('loginPage').classList.add('hidden');
  document.getElementById('appContainer').classList.add('active');
  document.getElementById('adminNav').style.display = isAdmin ? 'block' : 'none';
  document.getElementById('userDisplay').textContent = currentUser;
  document.getElementById('topBarUser').textContent = currentUser;
  initFormSelects();
  navigate('dashboard');
}

function logout() {
  currentUser = null;
  isAdmin = false;
  selectedFile = null;
  calendarDate = new Date();
  document.getElementById('loginPage').classList.remove('hidden');
  document.getElementById('appContainer').classList.remove('active');
  document.getElementById('teacherNameInput').value = '';
  document.getElementById('adminPasswordInput').value = '';
}

// ========== NAVIGATION ==========
function navigate(page) {
  currentPage = page;
  document.querySelectorAll('.page').forEach(p => p.style.display = 'none');
  document.getElementById('page-' + page).style.display = 'block';
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  const navBtn = document.querySelector(`.nav-item[data-page="${page}"]`);
  if (navBtn) navBtn.classList.add('active');

  const titles = {
    dashboard: 'แดชบอร์ด',
    booking: 'จองวันนิเทศ',
    files: 'ส่งไฟล์งาน',
    evaluation: 'ประเมินผล',
    admin: 'จัดการระบบ',
    reports: 'รายงาน'
  };
  document.getElementById('pageTitle').textContent = titles[page] || page;

  loadPageData(page);
  closeSidebar();
}

async function loadPageData(page) {
  switch (page) {
    case 'dashboard': await loadDashboard(); break;
    case 'booking': await loadBookingPage(); break;
    case 'files': await loadFilesPage(); break;
    case 'evaluation': await loadEvaluationPage(); break;
    case 'admin': await loadAdminPage(); break;
    case 'reports': await loadReportsPage(); break;
  }
}

function toggleSidebar() {
  document.getElementById('sidebar').classList.toggle('open');
}

function closeSidebar() {
  document.getElementById('sidebar').classList.remove('open');
}

// ========== FORM INIT ==========
function initFormSelects() {
  const deptSelects = document.querySelectorAll('#bookDepartment');
  deptSelects.forEach(sel => {
    sel.innerHTML = '<option value="">-- เลือกกลุ่มสาระ --</option>';
    CONFIG.DEPARTMENTS.forEach(d => {
      sel.innerHTML += `<option value="${d}">${d}</option>`;
    });
  });

  const timeSelect = document.getElementById('bookTime');
  if (timeSelect) {
    timeSelect.innerHTML = '<option value="">-- เลือกช่วงเวลา --</option>';
    CONFIG.TIME_SLOTS.forEach(t => {
      timeSelect.innerHTML += `<option value="${t}">${t}</option>`;
    });
  }

  const periodSelect = document.getElementById('bookPeriod');
  if (periodSelect) {
    periodSelect.innerHTML = '<option value="">-- เลือกคาบ --</option>';
    CONFIG.PERIODS.forEach(p => {
      if (p.value !== 'break') {
        periodSelect.innerHTML += `<option value="${p.value}">${p.label}</option>`;
      }
    });
  }

  const classSelect = document.getElementById('bookClassLevel');
  if (classSelect) {
    classSelect.innerHTML = '<option value="">-- เลือกระดับชั้น --</option>';
    CONFIG.CLASS_LEVELS.forEach(c => {
      classSelect.innerHTML += `<option value="${c}">${c}</option>`;
    });
  }

  const roomSelect = document.getElementById('bookRoom');
  if (roomSelect) {
    roomSelect.innerHTML = '<option value="">-- เลือกห้อง --</option>';
    CONFIG.CLASS_LEVELS.forEach(c => {
      for (let i = 1; i <= 8; i++) {
        const room = c.replace('ม.', '') + String(i).padStart(2, '0');
        roomSelect.innerHTML += `<option value="${room}">ห้อง ${room}</option>`;
      }
    });
  }

  const qualitySelect = document.getElementById('evalQuality');
  if (qualitySelect) {
    qualitySelect.innerHTML = '<option value="">-- เลือกระดับ --</option>';
    CONFIG.QUALITY_LEVELS.forEach(q => {
      qualitySelect.innerHTML += `<option value="${q}">${q}</option>`;
    });
  }

  const dateInput = document.getElementById('bookDate');
  if (dateInput) {
    const today = new Date().toISOString().split('T')[0];
    dateInput.setAttribute('min', today);
  }
}

// ========== DASHBOARD ==========
async function loadDashboard() {
  document.getElementById('statsGrid').innerHTML = '<div class="loading"><div class="spinner"></div></div>';

  const result = await API.getStats();
  if (!result.success) {
    showToast('ไม่สามารถโหลดข้อมูลได้', 'error');
    return;
  }

  const s = result.data;
  document.getElementById('statsGrid').innerHTML = `
    <div class="stat-card">
      <div class="stat-icon blue"><i class="fas fa-calendar-check"></i></div>
      <div class="stat-info"><h4>${s.totalBookings}</h4><p>การจองทั้งหมด</p></div>
    </div>
    <div class="stat-card">
      <div class="stat-icon green"><i class="fas fa-check-circle"></i></div>
      <div class="stat-info"><h4>${s.completedBookings}</h4><p>นิเทศแล้ว</p></div>
    </div>
    <div class="stat-card">
      <div class="stat-icon yellow"><i class="fas fa-hourglass-half"></i></div>
      <div class="stat-info"><h4>${s.pendingBookings}</h4><p>รอดำเนินการ</p></div>
    </div>
    <div class="stat-card">
      <div class="stat-icon purple"><i class="fas fa-file-upload"></i></div>
      <div class="stat-info"><h4>${s.totalFiles}</h4><p>ไฟล์งานทั้งหมด</p></div>
    </div>
    <div class="stat-card">
      <div class="stat-icon cyan"><i class="fas fa-clipboard-check"></i></div>
      <div class="stat-info"><h4>${s.totalEvaluations}</h4><p>ผลการประเมิน</p></div>
    </div>
    <div class="stat-card">
      <div class="stat-icon red"><i class="fas fa-times-circle"></i></div>
      <div class="stat-info"><h4>${s.rejectedBookings}</h4><p>ถูกปฏิเสธ</p></div>
    </div>
  `;

  renderCalendar(calendarDate, s);
  renderRecentBookings(s.recentBookings);
  renderRecentFiles(s.recentFiles);
  renderDeptStats(s.departmentStats);
}

function renderCalendar(date, stats) {
  const year = date.getFullYear();
  const month = date.getMonth();
  const today = new Date();
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const daysInPrev = new Date(year, month, 0).getDate();
  const monthNames = ['มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
    'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'];

  const bookedDates = {};
  if (stats && stats.recentBookings) {
    stats.recentBookings.forEach(b => {
      if (b.date) bookedDates[b.date] = b.status;
    });
  }

  let html = `
    <div class="calendar">
      <div class="calendar-header">
        <div class="calendar-nav">
          <button onclick="changeMonth(-1)"><i class="fas fa-chevron-left"></i></button>
        </div>
        <h3>${monthNames[month]} ${year + 543}</h3>
        <div class="calendar-nav">
          <button onclick="changeMonth(1)"><i class="fas fa-chevron-right"></i></button>
        </div>
      </div>
      <div class="calendar-weekdays">
        <span>อา</span><span>จ</span><span>อ</span><span>พ</span><span>พฤ</span><span>ศ</span><span>ส</span>
      </div>
      <div class="calendar-days">
  `;

  for (let i = firstDay - 1; i >= 0; i--) {
    html += `<div class="calendar-day other-month">${daysInPrev - i}</div>`;
  }

  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const isToday = today.getDate() === d && today.getMonth() === month && today.getFullYear() === year;
    const hasBooking = bookedDates[dateStr];
    let classes = 'calendar-day';
    if (isToday) classes += ' today';
    if (hasBooking) {
      classes += ' has-booking';
      if (hasBooking === 'นิเทศแล้ว') classes += ' completed';
    }
    html += `<div class="${classes}" title="${hasBooking || ''}">${d}</div>`;
  }

  const totalCells = firstDay + daysInMonth;
  const remaining = 7 - (totalCells % 7);
  if (remaining < 7) {
    for (let i = 1; i <= remaining; i++) {
      html += `<div class="calendar-day other-month">${i}</div>`;
    }
  }

  html += '</div></div>';
  document.getElementById('calendarWidget').innerHTML = html;
}

function changeMonth(delta) {
  calendarDate.setMonth(calendarDate.getMonth() + delta);
  loadDashboard();
}

function renderRecentBookings(bookings) {
  if (!bookings || bookings.length === 0) {
    document.getElementById('recentBookingsTable').innerHTML = '<div class="empty-state"><i class="fas fa-calendar"></i><p>ยังไม่มีรายการจอง</p></div>';
    return;
  }
  let html = '<table><thead><tr><th>วันที่</th><th>ครู</th><th>วิชา</th><th>สถานะ</th></tr></thead><tbody>';
  bookings.forEach(b => {
    html += `<tr>
      <td>${formatDate(b.date)}</td>
      <td>${b.teacherName}</td>
      <td>${b.subjectName || '-'}</td>
      <td>${getStatusBadge(b.status)}</td>
    </tr>`;
  });
  html += '</tbody></table>';
  document.getElementById('recentBookingsTable').innerHTML = html;
}

function renderRecentFiles(files) {
  if (!files || files.length === 0) {
    document.getElementById('recentFilesTable').innerHTML = '<div class="empty-state"><i class="fas fa-file"></i><p>ยังไม่มีไฟล์งาน</p></div>';
    return;
  }
  let html = '<table><thead><tr><th>ครู</th><th>ประเภท</th><th>สถานะ</th></tr></thead><tbody>';
  files.forEach(f => {
    html += `<tr>
      <td>${f.teacherName}</td>
      <td>${f.fileType}</td>
      <td>${getStatusBadge(f.status)}</td>
    </tr>`;
  });
  html += '</tbody></table>';
  document.getElementById('recentFilesTable').innerHTML = html;
}

function renderDeptStats(deptStats) {
  if (!deptStats || Object.keys(deptStats).length === 0) {
    document.getElementById('deptStats').innerHTML = '<div class="empty-state"><i class="fas fa-chart-pie"></i><p>ยังไม่มีข้อมูล</p></div>';
    return;
  }
  let html = '';
  for (const dept in deptStats) {
    const d = deptStats[dept];
    const pct = d.total > 0 ? Math.round((d.completed / d.total) * 100) : 0;
    html += `
      <div style="margin-bottom:16px">
        <div style="display:flex;justify-content:space-between;margin-bottom:4px">
          <span style="font-size:0.9rem;font-weight:600">${dept}</span>
          <span style="font-size:0.8rem;color:#64748b">${d.completed}/${d.total} (${pct}%)</span>
        </div>
        <div class="progress-bar">
          <div class="fill green" style="width:${pct}%"></div>
        </div>
      </div>
    `;
  }
  document.getElementById('deptStats').innerHTML = html;
}

// ========== BOOKING ==========
async function loadBookingPage() {
  if (!isAdmin && currentUser) {
    document.getElementById('bookTeacherName').value = currentUser;
  }
  await loadMyBookings();
}

async function loadMyBookings() {
  const filter = isAdmin ? {} : { teacherName: currentUser };
  const result = await API.getBookings(filter);
  if (!result.success) return;

  const bookings = result.data;
  if (bookings.length === 0) {
    document.getElementById('myBookingsTable').innerHTML = '<div class="empty-state"><i class="fas fa-calendar"></i><p>ยังไม่มีรายการจอง</p></div>';
    return;
  }

  let html = '<table><thead><tr><th>วันที่</th><th>เวลา</th><th>คาบ</th><th>กลุ่มสาระ</th><th>วิชา</th><th>ห้อง</th><th>สถานะ</th><th>จัดการ</th></tr></thead><tbody>';
  bookings.forEach(b => {
    const canEdit = b.status === 'รอดำเนินการ';
    html += `<tr>
      <td>${formatDate(b.date)}</td>
      <td>${b.time || '-'}</td>
      <td>${b.period || '-'}</td>
      <td>${b.department}</td>
      <td>${b.subjectName}</td>
      <td>${b.room}</td>
      <td>${getStatusBadge(b.status)}</td>
      <td class="actions">
        ${canEdit ? `<button class="btn btn-danger btn-sm" onclick="cancelBooking(${b.row})"><i class="fas fa-times"></i></button>` : ''}
      </td>
    </tr>`;
  });
  html += '</tbody></table>';
  document.getElementById('myBookingsTable').innerHTML = html;
}

async function submitBooking(e) {
  e.preventDefault();
  const data = {
    teacherName: document.getElementById('bookTeacherName').value.trim(),
    department: document.getElementById('bookDepartment').value,
    date: document.getElementById('bookDate').value,
    time: document.getElementById('bookTime').value,
    period: document.getElementById('bookPeriod').value,
    subjectName: document.getElementById('bookSubjectName').value.trim(),
    subjectCode: document.getElementById('bookSubjectCode').value.trim(),
    classLevel: document.getElementById('bookClassLevel').value,
    room: document.getElementById('bookRoom').value
  };

  if (!data.teacherName || !data.department || !data.date || !data.time || !data.period || !data.subjectName || !data.classLevel || !data.room) {
    showToast('กรุณากรอกข้อมูลให้ครบทุกช่อง', 'error');
    return;
  }

  const result = await API.addBooking(data);
  if (result.success) {
    showToast('จองวันนิเทศสำเร็จ', 'success');
    resetBookingForm();
    await loadMyBookings();
  } else {
    showToast(result.message, 'error');
  }
}

function resetBookingForm() {
  document.getElementById('bookingForm').reset();
  if (!isAdmin && currentUser) {
    document.getElementById('bookTeacherName').value = currentUser;
  }
}

async function cancelBooking(row) {
  if (!confirm('ต้องการยกเลิกการจองนี้หรือไม่?')) return;
  const result = await API.deleteBooking(row);
  if (result.success) {
    showToast('ยกเลิกการจองสำเร็จ', 'success');
    await loadMyBookings();
  } else {
    showToast(result.message, 'error');
  }
}

// ========== FILES ==========
async function loadFilesPage() {
  if (!isAdmin && currentUser) {
    document.getElementById('fileTeacherName').value = currentUser;
  }
  await loadMyFiles();
}

async function loadMyFiles() {
  const filter = isAdmin ? {} : { teacherName: currentUser };
  const result = await API.getFiles(filter);
  if (!result.success) return;

  const files = result.data;
  if (files.length === 0) {
    document.getElementById('myFilesTable').innerHTML = '<div class="empty-state"><i class="fas fa-file"></i><p>ยังไม่มีไฟล์งาน</p></div>';
    return;
  }

  let html = '<table><thead><tr><th>วันที่ส่ง</th><th>ประเภท</th><th>ชื่อไฟล์</th><th>สถานะ</th><th>จัดการ</th></tr></thead><tbody>';
  files.forEach(f => {
    html += `<tr>
      <td>${formatDateTime(f.timestamp)}</td>
      <td>${f.fileType}</td>
      <td>${f.fileName || (f.fileType === 'คลิปวิดีโอ' ? '<a href="' + f.fileURL + '" target="_blank">ดูวิดีโอ</a>' : '-')}</td>
      <td>${getStatusBadge(f.status)}</td>
      <td class="actions">
        ${f.fileURL ? `<a href="${f.fileURL}" target="_blank" class="btn btn-outline btn-sm"><i class="fas fa-external-link-alt"></i></a>` : ''}
      </td>
    </tr>`;
  });
  html += '</tbody></table>';
  document.getElementById('myFilesTable').innerHTML = html;
}

function updateFileUploadArea() {
  const type = document.getElementById('fileType').value;
  const uploadSection = document.getElementById('fileUploadSection');
  const videoSection = document.getElementById('videoLinkSection');

  if (type === 'คลิปวิดีโอ') {
    uploadSection.style.display = 'none';
    videoSection.style.display = 'block';
  } else {
    uploadSection.style.display = 'block';
    videoSection.style.display = 'none';
  }

  const ft = CONFIG.FILE_TYPES.find(f => f.value === type);
  if (ft) {
    const fileInput = document.getElementById('fileInput');
    fileInput.setAttribute('accept', ft.accept);
    document.getElementById('fileAcceptInfo').textContent = `รองรับ: ${ft.accept || 'ลิงก์เท่านั้น'}`;
  }

  selectedFile = null;
  document.getElementById('selectedFileName').textContent = '';
}

function handleFileSelect(input) {
  if (input.files && input.files[0]) {
    selectedFile = input.files[0];
    document.getElementById('selectedFileName').textContent = selectedFile.name +
      ` (${(selectedFile.size / 1024 / 1024).toFixed(2)} MB)`;
  }
}

async function submitFile(e) {
  e.preventDefault();
  const type = document.getElementById('fileType').value;

  if (!type) {
    showToast('กรุณาเลือกประเภทไฟล์', 'error');
    return;
  }

  const data = {
    teacherName: document.getElementById('fileTeacherName').value.trim(),
    fileType: type,
    bookingDate: document.getElementById('fileBookingDate').value
  };

  if (!data.teacherName) {
    showToast('กรุณากรอกชื่อ-สกุล', 'error');
    return;
  }

  const uploadBtn = document.getElementById('uploadBtn');
  uploadBtn.disabled = true;
  uploadBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> กำลังอัพโหลด...';

  try {
    if (type === 'คลิปวิดีโอ') {
      data.fileURL = document.getElementById('videoLink').value.trim();
      data.fileName = 'วิดีโอลิงก์';
      if (!data.fileURL) {
        showToast('กรุณากรอกลิงก์วิดีโอ', 'error');
        return;
      }
    } else {
      if (!selectedFile) {
        showToast('กรุณาเลือกไฟล์', 'error');
        return;
      }

      if (selectedFile.size > 50 * 1024 * 1024) {
        showToast('ไฟล์มีขนาดใหญ่เกิน 50MB', 'error');
        return;
      }

      data.fileData = await fileToBase64(selectedFile);
      data.fileName = selectedFile.name;
      data.mimeType = selectedFile.type;
    }

    const result = await API.uploadFile(data);
    if (result.success) {
      showToast('อัพโหลดไฟล์สำเร็จ', 'success');
      resetFileForm();
      await loadMyFiles();
    } else {
      showToast(result.message, 'error');
    }
  } catch (err) {
    showToast('เกิดข้อผิดพลาด: ' + err.message, 'error');
  } finally {
    uploadBtn.disabled = false;
    uploadBtn.innerHTML = '<i class="fas fa-upload"></i> อัพโหลด';
  }
}

function resetFileForm() {
  document.getElementById('fileForm').reset();
  selectedFile = null;
  document.getElementById('selectedFileName').textContent = '';
  document.getElementById('fileUploadSection').style.display = 'block';
  document.getElementById('videoLinkSection').style.display = 'none';
  if (!isAdmin && currentUser) {
    document.getElementById('fileTeacherName').value = currentUser;
  }
}

// ========== EVALUATION ==========
async function loadEvaluationPage() {
  await loadEvaluations();
}

async function loadEvaluations() {
  const result = await API.getEvaluations(isAdmin ? {} : { teacherName: currentUser });
  if (!result.success) return;

  const evals = result.data;
  if (evals.length === 0) {
    document.getElementById('evaluationsTable').innerHTML = '<div class="empty-state"><i class="fas fa-clipboard"></i><p>ยังไม่มีผลการประเมิน</p></div>';
    return;
  }

  let html = '<table><thead><tr><th>วันที่</th><th>ครู</th><th>ระดับคุณภาพ</th><th>จุดเด่น</th><th>จุดพัฒนา</th></tr></thead><tbody>';
  evals.forEach(ev => {
    html += `<tr>
      <td>${formatDate(ev.supervisionDate)}</td>
      <td>${ev.teacherName}</td>
      <td>${getQualityBadge(ev.qualityLevel)}</td>
      <td style="max-width:200px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${ev.strengths || '-'}</td>
      <td style="max-width:200px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${ev.improvements || '-'}</td>
    </tr>`;
  });
  html += '</tbody></table>';
  document.getElementById('evaluationsTable').innerHTML = html;
}

async function submitEvaluation(e) {
  e.preventDefault();
  const data = {
    teacherName: document.getElementById('evalTeacherName').value.trim(),
    supervisionDate: document.getElementById('evalDate').value,
    strengths: document.getElementById('evalStrengths').value.trim(),
    improvements: document.getElementById('evalImprovements').value.trim(),
    suggestions: document.getElementById('evalSuggestions').value.trim(),
    summary: document.getElementById('evalSummary').value.trim(),
    qualityLevel: document.getElementById('evalQuality').value
  };

  if (!data.teacherName || !data.supervisionDate || !data.strengths || !data.improvements || !data.summary || !data.qualityLevel) {
    showToast('กรุณากรอกข้อมูลให้ครบทุกช่อง', 'error');
    return;
  }

  const result = await API.addEvaluation(data);
  if (result.success) {
    showToast('บันทึกผลการประเมินสำเร็จ', 'success');
    resetEvalForm();
    await loadEvaluations();
  } else {
    showToast(result.message, 'error');
  }
}

function resetEvalForm() {
  document.getElementById('evalForm').reset();
}

// ========== ADMIN ==========
async function loadAdminPage() {
  await Promise.all([
    loadAdminBookings(),
    loadAdminFiles(),
    loadAdminEvaluations()
  ]);
}

function switchAdminTab(tabName) {
  document.querySelectorAll('#adminTabs .tab').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
  event.target.closest('.tab').classList.add('active');
  document.getElementById('adminTab-' + tabName).classList.add('active');
}

async function loadAdminBookings() {
  const filter = {};
  const statusFilter = document.getElementById('adminBookingFilter').value;
  if (statusFilter) filter.status = statusFilter;

  const result = await API.getBookings(filter);
  if (!result.success) return;

  const bookings = result.data;
  if (bookings.length === 0) {
    document.getElementById('adminBookingsTable').innerHTML = '<div class="empty-state"><i class="fas fa-calendar"></i><p>ไม่มีรายการจอง</p></div>';
    return;
  }

  let html = '<table><thead><tr><th>วันที่</th><th>เวลา</th><th>คาบ</th><th>ครู</th><th>กลุ่มสาระ</th><th>วิชา</th><th>ห้อง</th><th>สถานะ</th><th>จัดการ</th></tr></thead><tbody>';
  bookings.forEach(b => {
    html += `<tr>
      <td>${formatDate(b.date)}</td>
      <td>${b.time || '-'}</td>
      <td>${b.period || '-'}</td>
      <td>${b.teacherName}</td>
      <td>${b.department}</td>
      <td>${b.subjectName}</td>
      <td>${b.room}</td>
      <td>${getStatusBadge(b.status)}</td>
      <td class="actions">
        ${b.status === 'รอดำเนินการ' ? `
          <button class="btn btn-success btn-sm" onclick="updateBooking(${b.row},'ยืนยันแล้ว')" title="ยืนยัน"><i class="fas fa-check"></i></button>
          <button class="btn btn-danger btn-sm" onclick="updateBooking(${b.row},'ปฏิเสธ')" title="ปฏิเสธ"><i class="fas fa-times"></i></button>
        ` : ''}
        ${b.status === 'ยืนยันแล้ว' ? `
          <button class="btn btn-primary btn-sm" onclick="updateBooking(${b.row},'นิเทศแล้ว')" title="นิเทศแล้ว"><i class="fas fa-check-double"></i></button>
        ` : ''}
        <button class="btn btn-danger btn-sm" onclick="deleteBookingAdmin(${b.row})" title="ลบ"><i class="fas fa-trash"></i></button>
      </td>
    </tr>`;
  });
  html += '</tbody></table>';
  document.getElementById('adminBookingsTable').innerHTML = html;
}

async function updateBooking(row, status) {
  const result = await API.updateBookingStatus(row, status);
  if (result.success) {
    showToast('อัพเดทสถานะสำเร็จ', 'success');
    await loadAdminBookings();
  } else {
    showToast(result.message, 'error');
  }
}

async function deleteBookingAdmin(row) {
  if (!confirm('ต้องการลบรายการจองนี้หรือไม่?')) return;
  const result = await API.deleteBooking(row);
  if (result.success) {
    showToast('ลบรายการสำเร็จ', 'success');
    await loadAdminBookings();
  } else {
    showToast(result.message, 'error');
  }
}

async function loadAdminFiles() {
  const filter = {};
  const statusFilter = document.getElementById('adminFileFilter').value;
  if (statusFilter) filter.status = statusFilter;

  const result = await API.getFiles(filter);
  if (!result.success) return;

  const files = result.data;
  if (files.length === 0) {
    document.getElementById('adminFilesTable').innerHTML = '<div class="empty-state"><i class="fas fa-file"></i><p>ไม่มีไฟล์งาน</p></div>';
    return;
  }

  let html = '<table><thead><tr><th>ครู</th><th>ประเภท</th><th>ไฟล์</th><th>สถานะ</th><th>วันที่ส่ง</th><th>จัดการ</th></tr></thead><tbody>';
  files.forEach(f => {
    html += `<tr>
      <td>${f.teacherName}</td>
      <td>${f.fileType}</td>
      <td>${f.fileName || '-'} ${f.fileURL ? `<a href="${f.fileURL}" target="_blank"><i class="fas fa-external-link-alt"></i></a>` : ''}</td>
      <td>${getStatusBadge(f.status)}</td>
      <td>${formatDateTime(f.timestamp)}</td>
      <td class="actions">
        <button class="btn btn-success btn-sm" onclick="updateFileStatus(${f.row},'ผ่าน')" title="ผ่าน"><i class="fas fa-check"></i></button>
        <button class="btn btn-warning btn-sm" onclick="updateFileStatus(${f.row},'ปรับปรุง')" title="ขอแก้ไข"><i class="fas fa-edit"></i></button>
        <button class="btn btn-danger btn-sm" onclick="deleteFileAdmin(${f.row},'${f.driveFileID}')" title="ลบ"><i class="fas fa-trash"></i></button>
      </td>
    </tr>`;
  });
  html += '</tbody></table>';
  document.getElementById('adminFilesTable').innerHTML = html;
}

async function updateFileStatus(row, status) {
  const result = await API.updateFileStatus(row, status);
  if (result.success) {
    showToast('อัพเดทสถานะไฟล์สำเร็จ', 'success');
    await loadAdminFiles();
  } else {
    showToast(result.message, 'error');
  }
}

async function deleteFileAdmin(row, driveFileID) {
  if (!confirm('ต้องการลบไฟล์นี้หรือไม่?')) return;
  const result = await API.deleteFile(row, driveFileID);
  if (result.success) {
    showToast('ลบไฟล์สำเร็จ', 'success');
    await loadAdminFiles();
  } else {
    showToast(result.message, 'error');
  }
}

async function loadAdminEvaluations() {
  const result = await API.getEvaluations();
  if (!result.success) return;

  const evals = result.data;
  if (evals.length === 0) {
    document.getElementById('adminEvaluationsTable').innerHTML = '<div class="empty-state"><i class="fas fa-clipboard"></i><p>ยังไม่มีผลการประเมิน</p></div>';
    return;
  }

  let html = '<table><thead><tr><th>วันที่นิเทศ</th><th>ครู</th><th>ระดับคุณภาพ</th><th>จุดเด่น</th><th>จุดพัฒนา</th><th>ข้อเสนอแนะ</th></tr></thead><tbody>';
  evals.forEach(ev => {
    html += `<tr>
      <td>${formatDate(ev.supervisionDate)}</td>
      <td>${ev.teacherName}</td>
      <td>${getQualityBadge(ev.qualityLevel)}</td>
      <td style="max-width:150px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap" title="${ev.strengths || ''}">${ev.strengths || '-'}</td>
      <td style="max-width:150px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap" title="${ev.improvements || ''}">${ev.improvements || '-'}</td>
      <td style="max-width:150px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap" title="${ev.suggestions || ''}">${ev.suggestions || '-'}</td>
    </tr>`;
  });
  html += '</tbody></table>';
  document.getElementById('adminEvaluationsTable').innerHTML = html;
}

// ========== REPORTS ==========
async function loadReportsPage() {
  await loadTeacherListForReports();
  await loadDepartmentReport();
}

async function loadTeacherListForReports() {
  const result = await API.getTeachers();
  if (!result.success) return;

  const sel = document.getElementById('reportTeacherSelect');
  sel.innerHTML = '<option value="">-- เลือกครู --</option>';
  result.data.forEach(t => {
    sel.innerHTML += `<option value="${t}">${t}</option>`;
  });
}

function switchReportTab(tabName) {
  document.querySelectorAll('#reportTabs .tab').forEach(t => t.classList.remove('active'));
  document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
  event.target.closest('.tab').classList.add('active');
  document.getElementById('reportTab-' + tabName).classList.add('active');
}

async function loadIndividualReport() {
  const teacherName = document.getElementById('reportTeacherSelect').value;
  if (!teacherName) {
    document.getElementById('individualReportContent').innerHTML = '<div class="empty-state"><i class="fas fa-user"></i><p>กรุณาเลือกครูผู้สอน</p></div>';
    return;
  }

  const result = await API.getIndividualReport(teacherName);
  if (!result.success) return;

  const r = result.data;
  let html = '';

  html += `<div class="report-section">
    <h4><i class="fas fa-calendar"></i> ประวัติการจอง (${r.bookings.length} ครั้ง)</h4>`;
  if (r.bookings.length > 0) {
    html += '<table><thead><tr><th>วันที่</th><th>กลุ่มสาระ</th><th>วิชา</th><th>สถานะ</th></tr></thead><tbody>';
    r.bookings.forEach(b => {
      html += `<tr><td>${formatDate(b.date)}</td><td>${b.department}</td><td>${b.subjectName}</td><td>${getStatusBadge(b.status)}</td></tr>`;
    });
    html += '</tbody></table>';
  } else {
    html += '<p style="color:#94a3b8">ไม่มีประวัติการจอง</p>';
  }
  html += '</div>';

  html += `<div class="report-section">
    <h4><i class="fas fa-file"></i> ไฟล์งานที่ส่ง (${r.files.length} ไฟล์)</h4>`;
  if (r.files.length > 0) {
    html += '<table><thead><tr><th>ประเภท</th><th>ไฟล์</th><th>สถานะ</th></tr></thead><tbody>';
    r.files.forEach(f => {
      html += `<tr><td>${f.fileType}</td><td>${f.fileName || '-'}</td><td>${getStatusBadge(f.status)}</td></tr>`;
    });
    html += '</tbody></table>';
  } else {
    html += '<p style="color:#94a3b8">ยังไม่มีไฟล์งาน</p>';
  }
  html += '</div>';

  html += `<div class="report-section">
    <h4><i class="fas fa-clipboard-check"></i> ผลการประเมิน (${r.evaluations.length} ครั้ง)</h4>`;
  if (r.evaluations.length > 0) {
    r.evaluations.forEach(ev => {
      html += `<div style="background:#f8fafc;padding:16px;border-radius:8px;margin-bottom:12px">
        <div style="display:flex;justify-content:space-between;margin-bottom:8px">
          <strong>${formatDate(ev.date)}</strong>
          ${getQualityBadge(ev.qualityLevel)}
        </div>
        <p><strong>จุดเด่น:</strong> ${ev.strengths || '-'}</p>
        <p><strong>จุดพัฒนา:</strong> ${ev.improvements || '-'}</p>
        <p><strong>ข้อเสนอแนะ:</strong> ${ev.suggestions || '-'}</p>
        <p><strong>สรุปผล:</strong> ${ev.summary || '-'}</p>
      </div>`;
    });
  } else {
    html += '<p style="color:#94a3b8">ยังไม่มีผลการประเมิน</p>';
  }
  html += '</div>';

  html += `<div style="margin-top:20px;text-align:right">
    <button class="btn btn-primary" onclick="printReport()"><i class="fas fa-print"></i> พิมพ์รายงาน</button>
  </div>`;

  document.getElementById('individualReportContent').innerHTML = html;
}

async function loadDepartmentReport() {
  const result = await API.getDepartmentReport();
  if (!result.success) return;

  const depts = result.data;
  if (Object.keys(depts).length === 0) {
    document.getElementById('departmentReportTable').innerHTML = '<div class="empty-state"><i class="fas fa-building"></i><p>ยังไม่มีข้อมูล</p></div>';
    return;
  }

  let html = '<table><thead><tr><th>กลุ่มสาระ</th><th>จำนวนครู</th><th>การจองทั้งหมด</th><th>นิเทศแล้ว</th><th>รอดำเนินการ</th><th>ปฏิเสธ</th><th>เปอร์เซ็นต์</th></tr></thead><tbody>';
  for (const key in depts) {
    const d = depts[key];
    const pct = d.total > 0 ? Math.round((d.completed / d.total) * 100) : 0;
    html += `<tr>
      <td><strong>${d.name}</strong></td>
      <td>${d.teacherCount}</td>
      <td>${d.total}</td>
      <td>${d.completed}</td>
      <td>${d.pending}</td>
      <td>${d.rejected}</td>
      <td>
        <div style="display:flex;align-items:center;gap:8px">
          <div class="progress-bar" style="width:100px">
            <div class="fill green" style="width:${pct}%"></div>
          </div>
          <span>${pct}%</span>
        </div>
      </td>
    </tr>`;
  }
  html += '</tbody></table>';
  html += `<div style="margin-top:20px;text-align:right">
    <button class="btn btn-primary" onclick="printReport()"><i class="fas fa-print"></i> พิมพ์รายงาน</button>
  </div>`;
  document.getElementById('departmentReportTable').innerHTML = html;
}

function printReport() {
  window.print();
}

// ========== UTILITIES ==========
function formatDate(dateStr) {
  if (!dateStr) return '-';
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: 'numeric' });
  } catch {
    return dateStr;
  }
}

function formatDateTime(dateStr) {
  if (!dateStr) return '-';
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString('th-TH', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  } catch {
    return dateStr;
  }
}

function getStatusBadge(status) {
  const colorMap = {
    '\u0E23\u0E2D\u0E14\u0E23\u0E2D\u0E22\u0E48\u0E32\u0E22': 'badge-pending',
    '\u0E22\u0E33\u0E23\u0E31\u0E1A\u0E41\u0E25\u0E49\u0E27': 'badge-confirmed',
    '\u0E19\u0E34\u0E40\u0E2A\u0E17\u0E22\u0E41\u0E25\u0E49\u0E27': 'badge-completed',
    '\u0E1B\u0E0F\u0E30\u0E40\u0E2A\u0E18': 'badge-rejected',
    '\u0E1C\u0E39\u0E49': 'badge-approved',
    '\u0E1B\u0E23\u0E31\u0E1A\u0E1B\u0E23\u0E30\u0E2B\u0E27\u0E32\u0E07': 'badge-revision'
  };
  const cls = colorMap[status] || 'badge-pending';
  return '<span class="badge ' + cls + '">' + status + '</span>';
}

function getQualityBadge(level) {
  const colorMap = {
    '\u0E14\u0E35\u0E21\u0E27': 'badge-completed',
    '\u0E14\u0E35': 'badge-confirmed',
    '\u0E1E\u0E2D\u0E44\u0E23': 'badge-pending',
    '\u0E1B\u0E23\u0E31\u0E1A\u0E1B\u0E23\u0E30\u0E2B\u0E27\u0E32\u0E07': 'badge-rejection'
  };
  const cls = colorMap[level] || 'badge-pending';
  return '<span class="badge ' + cls + '">' + (level || '-') + '</span>';
}

function showToast(message, type = 'info') {
  const container = document.getElementById('toastContainer');
  const toast = document.createElement('div');
  toast.className = 'toast ' + type;
  const icons = { success: 'fa-check-circle', error: 'fa-times-circle', warning: 'fa-exclamation-triangle', info: 'fa-info-circle' };
  toast.innerHTML = `<i class="fas ${icons[type] || icons.info}"></i> ${message}`;
  container.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateX(100%)';
    toast.style.transition = 'all 0.3s ease';
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

function showLoading(containerId) {
  document.getElementById(containerId).innerHTML = '<div class="loading"><div class="spinner"></div></div>';
}

// ========== INIT ==========
document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('adminPasswordInput').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') loginAsAdmin();
  });
  document.getElementById('teacherNameInput').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') loginAsTeacher();
  });
});
