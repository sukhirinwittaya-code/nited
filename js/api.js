const API = {
  async call(action, data = {}) {
    try {
      const response = await fetch(CONFIG.SCRIPT_URL, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain' },
        body: JSON.stringify({ action, ...data })
      });

      const text = await response.text();
      try {
        return JSON.parse(text);
      } catch {
        return { success: true, raw: text };
      }
    } catch (error) {
      console.error('API Error:', error);
      return { success: false, message: 'เกิดข้อผิดพลาดในการเชื่อมต่อ: ' + error.message };
    }
  },

  async getBookings(filter = {}) {
    return this.call('getBookings', { filter });
  },

  async addBooking(data) {
    return this.call('addBooking', data);
  },

  async updateBookingStatus(row, status) {
    return this.call('updateBookingStatus', { row, status });
  },

  async deleteBooking(row) {
    return this.call('deleteBooking', { row });
  },

  async getBookedSlots() {
    return this.call('getBookedSlots');
  },

  async uploadFile(data) {
    return this.call('uploadFile', data);
  },

  async getFiles(filter = {}) {
    return this.call('getFiles', { filter });
  },

  async updateFileStatus(row, status) {
    return this.call('updateFileStatus', { row, status });
  },

  async deleteFile(row, driveFileID) {
    return this.call('deleteFile', { row, driveFileID });
  },

  async addEvaluation(data) {
    return this.call('addEvaluation', data);
  },

  async getEvaluations(filter = {}) {
    return this.call('getEvaluations', { filter });
  },

  async getStats() {
    return this.call('getStats');
  },

  async login(password) {
    return this.call('login', { password });
  },

  async getTeachers() {
    return this.call('getTeachers');
  },

  async getIndividualReport(teacherName) {
    return this.call('getIndividualReport', { teacherName });
  },

  async getDepartmentReport() {
    return this.call('getDepartmentReport');
  }
};

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const base64 = reader.result.split(',')[1];
      resolve(base64);
    };
    reader.onerror = error => reject(error);
  });
}
