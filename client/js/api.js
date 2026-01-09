const api = {
  // Billboards
  async getAllBillboards() {
    const response = await fetch(ENDPOINTS.BILLBOARDS);
    if (!response.ok) throw new Error('Failed to fetch billboards');
    return await response.json();
  },

  async createBillboard(address) {
    const response = await fetch(ENDPOINTS.BILLBOARDS, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ address })
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to create billboard');
    }
    return await response.json();
  },

  async updateBillboard(id, address) {
    const response = await fetch(`${ENDPOINTS.BILLBOARDS}/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ address })
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to update billboard');
    }
    return await response.json();
  },

  async deleteBillboard(id) {
    const response = await fetch(`${ENDPOINTS.BILLBOARDS}/${id}`, {
      method: 'DELETE'
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to delete billboard');
    }
    return await response.json();
  },

  // Requests
  async getRequestsByBillboard(billboardId) {
    const response = await fetch(`${ENDPOINTS.REQUESTS}/billboard/${billboardId}`);
    if (!response.ok) throw new Error('Failed to fetch requests');
    return await response.json();
  },

  async createRequest(billboardId, companyName, startDate, endDate) {
    const response = await fetch(ENDPOINTS.REQUESTS, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        billboard_id: billboardId,
        company_name: companyName,
        start_date: startDate,
        end_date: endDate
      })
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to create request');
    }
    return await response.json();
  },

  async updateRequest(id, companyName, startDate, endDate) {
    const response = await fetch(`${ENDPOINTS.REQUESTS}/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        company_name: companyName,
        start_date: startDate,
        end_date: endDate
      })
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to update request');
    }
    return await response.json();
  },

  async moveRequest(id, newBillboardId) {
    const response = await fetch(`${ENDPOINTS.REQUESTS}/${id}/move`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ new_billboard_id: newBillboardId })
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to move request');
    }
    return await response.json();
  },

  async deleteRequest(id) {
    const response = await fetch(`${ENDPOINTS.REQUESTS}/${id}`, {
      method: 'DELETE'
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to delete request');
    }
    return await response.json();
  },

  async getConstraints() {
    const response = await fetch(ENDPOINTS.CONSTRAINTS);
    if (!response.ok) throw new Error('Failed to fetch constraints');
    return await response.json();
  }
};
