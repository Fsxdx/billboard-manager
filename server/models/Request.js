const db = require('../config/database');
const { v4: uuidv4 } = require('uuid');

class Request {
  static getByBillboardId(billboardId) {
    return new Promise((resolve, reject) => {
      db.all(
        'SELECT * FROM requests WHERE billboard_id = ? ORDER BY start_date ASC',
        [billboardId],
        (err, rows) => {
          if (err) reject(err);
          else resolve(rows);
        }
      );
    });
  }

  static getById(id) {
    return new Promise((resolve, reject) => {
      db.get('SELECT * FROM requests WHERE id = ?', [id], (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    });
  }

  static async checkDateOverlap(billboardId, startDate, endDate, excludeRequestId = null) {
    return new Promise((resolve, reject) => {
      let query = `
        SELECT * FROM requests 
        WHERE billboard_id = ? 
        AND ((start_date <= ? AND end_date >= ?)
        OR (start_date <= ? AND end_date >= ?)
        OR (start_date >= ? AND end_date <= ?))
      `;
      const params = [billboardId, startDate, startDate, endDate, endDate, startDate, endDate];

      if (excludeRequestId) {
        query += ' AND id != ?';
        params.push(excludeRequestId);
      }

      db.all(query, params, (err, rows) => {
        if (err) reject(err);
        else resolve(rows.length > 0);
      });
    });
  }

  static create(billboardId, companyName, startDate, endDate) {
    const id = uuidv4();
    return new Promise((resolve, reject) => {
      db.run(
        'INSERT INTO requests (id, billboard_id, company_name, start_date, end_date) VALUES (?, ?, ?, ?, ?)',
        [id, billboardId, companyName, startDate, endDate],
        function(err) {
          if (err) reject(err);
          else resolve({ id, billboard_id: billboardId, company_name: companyName, start_date: startDate, end_date: endDate });
        }
      );
    });
  }

  static update(id, companyName, startDate, endDate) {
    return new Promise((resolve, reject) => {
      db.run(
        'UPDATE requests SET company_name = ?, start_date = ?, end_date = ? WHERE id = ?',
        [companyName, startDate, endDate, id],
        function(err) {
          if (err) reject(err);
          else if (this.changes === 0) reject(new Error('Request not found'));
          else {
            db.get('SELECT * FROM requests WHERE id = ?', [id], (err, row) => {
              if (err) reject(err);
              else resolve(row);
            });
          }
        }
      );
    });
  }

  static move(id, newBillboardId) {
    return new Promise((resolve, reject) => {
      db.run(
        'UPDATE requests SET billboard_id = ? WHERE id = ?',
        [newBillboardId, id],
        function(err) {
          if (err) reject(err);
          else if (this.changes === 0) reject(new Error('Request not found'));
          else {
            db.get('SELECT * FROM requests WHERE id = ?', [id], (err, row) => {
              if (err) reject(err);
              else resolve(row);
            });
          }
        }
      );
    });
  }

  static delete(id) {
    return new Promise((resolve, reject) => {
      db.run('DELETE FROM requests WHERE id = ?', [id], function(err) {
        if (err) reject(err);
        else if (this.changes === 0) reject(new Error('Request not found'));
        else resolve({ deleted: true });
      });
    });
  }
}

module.exports = Request;
