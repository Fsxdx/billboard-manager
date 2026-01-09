const app = {
  billboards: [],
  requests: {},
  constraints: {},
  currentBillboardId: null,
  currentRequestId: null,

  async init() {
    try {
      await this.loadConstraints();
      await this.loadBillboards();
      this.setupEventListeners();
    } catch (error) {
      this.showNotification('Ошибка инициализации приложения', 'error');
      console.error(error);
    }
  },

  setupEventListeners() {
    // Close modals on outside click
    window.onclick = (event) => {
      if (event.target.classList.contains('modal')) {
        event.target.style.display = 'none';
      }
    };

    // Enter key handlers
    document.getElementById('newBillboardAddress').addEventListener('keypress', (e) => {
      if (e.key === 'Enter') this.addBillboard();
    });
  },

  async loadConstraints() {
    try {
      this.constraints = await api.getConstraints();
      document.getElementById('minDays').textContent = this.constraints.minRentalDays;
      document.getElementById('maxDays').textContent = this.constraints.maxRentalDays;
    } catch (error) {
      this.showNotification('Ошибка загрузки ограничений', 'error');
      console.error(error);
    }
  },

  async loadBillboards() {
    try {
      this.billboards = await api.getAllBillboards();
      await this.loadAllRequests();
      this.renderBillboards();
    } catch (error) {
      this.showNotification('Ошибка загрузки биллбордов', 'error');
      console.error(error);
    }
  },

  async loadAllRequests() {
    for (const billboard of this.billboards) {
      try {
        this.requests[billboard.id] = await api.getRequestsByBillboard(billboard.id);
      } catch (error) {
        console.error(`Error loading requests for billboard ${billboard.id}:`, error);
        this.requests[billboard.id] = [];
      }
    }
  },

  renderBillboards() {
    const container = document.getElementById('billboardsList');

    if (this.billboards.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <p>Нет добавленных биллбордов</p>
        </div>
      `;
      return;
    }

    container.innerHTML = this.billboards.map(billboard => `
      <div class="billboard-card">
        <div class="billboard-header">
          <div class="billboard-info">
            <h3>Биллборд</h3>
            <div class="billboard-id">ID: ${billboard.id}</div>
          </div>
          <div class="billboard-actions">
            <button onclick="app.openEditBillboardModal('${billboard.id}')" class="btn btn-warning btn-sm">
              Редактировать
            </button>
            <button onclick="app.confirmDeleteBillboard('${billboard.id}')" class="btn btn-danger btn-sm">
              Удалить
            </button>
          </div>
        </div>
        <div class="billboard-body">
          <div class="billboard-address">
            <strong>Адрес:</strong> ${billboard.address}
          </div>
          <div class="requests-section">
            <h4>
              <span>Заявки на размещение</span>
              <button onclick="app.openAddRequestModal('${billboard.id}')" class="btn btn-success btn-sm">
                Добавить заявку
              </button>
            </h4>
            ${this.renderRequests(billboard.id)}
          </div>
        </div>
      </div>
    `).join('');
  },

  renderRequests(billboardId) {
    const requests = this.requests[billboardId] || [];

    if (requests.length === 0) {
      return '<div class="no-requests">Нет заявок на размещение</div>';
    }

    return `
      <div class="requests-list">
        ${requests.map(request => `
          <div class="request-card">
            <div class="request-header">
              <div>
                <div class="request-company">${request.company_name}</div>
                <div class="request-id">ID: ${request.id}</div>
              </div>
            </div>
            <div class="request-dates">
              <div class="date-item">
                <span class="date-label">Начало:</span>f
                <span class="date-value">${this.formatDate(request.start_date)}</span>
              </div>
              <div class="date-item">
                <span class="date-label">Окончание:</span>
                <span class="date-value">${this.formatDate(request.end_date)}</span>
              </div>
              <div class="date-item">
                <span class="date-label">Длительность:</span>
                <span class="date-value">${this.calculateDuration(request.start_date, request.end_date)} дней</span>
              </div>
            </div>
            <div class="request-actions">
              <button onclick="app.openEditRequestModal('${request.id}', '${billboardId}')" class="btn btn-warning btn-sm">
                Редактировать
              </button>
              <button onclick="app.openMoveRequestModal('${request.id}', '${billboardId}')" class="btn btn-info btn-sm">
                Переместить
              </button>
              <button onclick="app.confirmDeleteRequest('${request.id}', '${billboardId}')" class="btn btn-danger btn-sm">
                Удалить
              </button>
            </div>
          </div>
        `).join('')}
      </div>
    `;
  },

  formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('ru-RU', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  },

  calculateDuration(startDate, endDate) {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const diffTime = Math.abs(end - start);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  },

  // Billboard operations
  async addBillboard() {
    const address = document.getElementById('newBillboardAddress').value.trim();

    if (!address) {
      this.showNotification('Пожалуйста, введите адрес биллборда', 'warning');
      return;
    }

    try {
      await api.createBillboard(address);
      document.getElementById('newBillboardAddress').value = '';
      await this.loadBillboards();
      this.showNotification('Биллборд успешно добавлен', 'success');
    } catch (error) {
      this.showNotification(error.message, 'error');
    }
  },

  openEditBillboardModal(billboardId) {
    const billboard = this.billboards.find(b => b.id === billboardId);
    if (!billboard) return;

    this.currentBillboardId = billboardId;
    document.getElementById('editBillboardId').value = billboard.id;
    document.getElementById('editBillboardAddress').value = billboard.address;
    document.getElementById('editBillboardModal').style.display = 'block';
  },

  closeEditBillboardModal() {
    document.getElementById('editBillboardModal').style.display = 'none';
    this.currentBillboardId = null;
  },

  async updateBillboard() {
    const address = document.getElementById('editBillboardAddress').value.trim();

    if (!address) {
      this.showNotification('Пожалуйста, введите адрес биллборда', 'warning');
      return;
    }

    try {
      await api.updateBillboard(this.currentBillboardId, address);
      this.closeEditBillboardModal();
      await this.loadBillboards();
      this.showNotification('Биллборд успешно обновлен', 'success');
    } catch (error) {
      this.showNotification(error.message, 'error');
    }
  },

  confirmDeleteBillboard(billboardId) {
    const billboard = this.billboards.find(b => b.id === billboardId);
    const requests = this.requests[billboardId] || [];

    let message = `Вы уверены, что хотите удалить биллборд "${billboard.address}"?`;
    if (requests.length > 0) {
      message += `\n\nВнимание: У этого биллборда есть ${requests.length} заявок, которые также будут удалены!`;
    }

    if (confirm(message)) {
      this.deleteBillboard(billboardId);
    }
  },

  async deleteBillboard(billboardId) {
    try {
      await api.deleteBillboard(billboardId);
      await this.loadBillboards();
      this.showNotification('Биллборд успешно удален', 'success');
    } catch (error) {
      this.showNotification(error.message, 'error');
    }
  },

  // Request operations
  openAddRequestModal(billboardId) {
    this.currentBillboardId = billboardId;
    document.getElementById('newRequestCompany').value = '';
    document.getElementById('newRequestStartDate').value = '';
    document.getElementById('newRequestEndDate').value = '';

    // Set min date to today
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('newRequestStartDate').min = today;
    document.getElementById('newRequestEndDate').min = today;

    document.getElementById('addRequestModal').style.display = 'block';
  },

  closeAddRequestModal() {
    document.getElementById('addRequestModal').style.display = 'none';
    this.currentBillboardId = null;
  },

  async createRequest() {
    const companyName = document.getElementById('newRequestCompany').value.trim();
    const startDate = document.getElementById('newRequestStartDate').value;
    const endDate = document.getElementById('newRequestEndDate').value;

    if (!companyName || !startDate || !endDate) {
      this.showNotification('Пожалуйста, заполните все поля', 'warning');
      return;
    }

    try {
      await api.createRequest(this.currentBillboardId, companyName, startDate, endDate);
      this.closeAddRequestModal();
      await this.loadBillboards();
      this.showNotification('Заявка успешно добавлена', 'success');
    } catch (error) {
      this.showNotification(error.message, 'error');
    }
  },

  openEditRequestModal(requestId, billboardId) {
    const requests = this.requests[billboardId] || [];
    const request = requests.find(r => r.id === requestId);
    if (!request) return;

    this.currentRequestId = requestId;
    this.currentBillboardId = billboardId;

    document.getElementById('editRequestId').value = request.id;
    document.getElementById('editRequestCompany').value = request.company_name;
    document.getElementById('editRequestStartDate').value = request.start_date;
    document.getElementById('editRequestEndDate').value = request.end_date;

    document.getElementById('editRequestModal').style.display = 'block';
  },

  closeEditRequestModal() {
    document.getElementById('editRequestModal').style.display = 'none';
    this.currentRequestId = null;
    this.currentBillboardId = null;
  },

  async updateRequest() {
    const companyName = document.getElementById('editRequestCompany').value.trim();
    const startDate = document.getElementById('editRequestStartDate').value;
    const endDate = document.getElementById('editRequestEndDate').value;

    if (!companyName || !startDate || !endDate) {
      this.showNotification('Пожалуйста, заполните все поля', 'warning');
      return;
    }

    try {
      await api.updateRequest(this.currentRequestId, companyName, startDate, endDate);
      this.closeEditRequestModal();
      await this.loadBillboards();
      this.showNotification('Заявка успешно обновлена', 'success');
    } catch (error) {
      this.showNotification(error.message, 'error');
    }
  },

  openMoveRequestModal(requestId, billboardId) {
    const requests = this.requests[billboardId] || [];
    const request = requests.find(r => r.id === requestId);
    if (!request) return;

    const currentBillboard = this.billboards.find(b => b.id === billboardId);

    this.currentRequestId = requestId;
    this.currentBillboardId = billboardId;

    document.getElementById('moveRequestCompany').value = request.company_name;
    document.getElementById('moveRequestCurrentBillboard').value =
      `${currentBillboard.address} (ID: ${currentBillboard.id})`;

    // Populate target billboard dropdown
    const select = document.getElementById('moveRequestTargetBillboard');
    select.innerHTML = '<option value="">-- Выберите биллборд --</option>' +
      this.billboards
        .filter(b => b.id !== billboardId)
        .map(b => `<option value="${b.id}">${b.address}</option>`)
        .join('');

    document.getElementById('moveRequestModal').style.display = 'block';
  },

  closeMoveRequestModal() {
    document.getElementById('moveRequestModal').style.display = 'none';
    this.currentRequestId = null;
    this.currentBillboardId = null;
  },

  async moveRequest() {
    const targetBillboardId = document.getElementById('moveRequestTargetBillboard').value;

    if (!targetBillboardId) {
      this.showNotification('Пожалуйста, выберите целевой биллборд', 'warning');
      return;
    }

    try {
      await api.moveRequest(this.currentRequestId, targetBillboardId);
      this.closeMoveRequestModal();
      await this.loadBillboards();
      this.showNotification('Заявка успешно перемещена', 'success');
    } catch (error) {
      this.showNotification(error.message, 'error');
    }
  },

  confirmDeleteRequest(requestId, billboardId) {
    const requests = this.requests[billboardId] || [];
    const request = requests.find(r => r.id === requestId);

    if (confirm(`Вы уверены, что хотите удалить заявку компании "${request.company_name}"?`)) {
      this.deleteRequest(requestId, billboardId);
    }
  },

  async deleteRequest(requestId, billboardId) {
    try {
      await api.deleteRequest(requestId);
      await this.loadBillboards();
      this.showNotification('Заявка успешно удалена', 'success');
    } catch (error) {
      this.showNotification(error.message, 'error');
    }
  },

  showNotification(message, type = 'info') {
    const notification = document.getElementById('notification');
    notification.textContent = message;
    notification.className = `notification ${type}`;
    notification.style.display = 'block';

    setTimeout(() => {
      notification.style.display = 'none';
    }, 5000);
  }
};

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  app.init();
});
