const db = require('../config/database');
const { v4: uuidv4 } = require('uuid');

class Billboard {
  static getAll() {
    return new Promise((resolve, reject) => {
      db.all('SELECT * FROM billboards ORDER BY created_at DESC', [], (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    });
  }

  static getById(id) {
    return new Promise((resolve, reject) => {
      db.get('SELECT * FROM billboards WHERE id = ?', [id], (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    });
  }

  static create(address) {
    const id = uuidv4();
    return new Promise((resolve, reject) => {
      db.run(
        'INSERT INTO billboards (id, address) VALUES (?, ?)',
        [id, address],
        function(err) {
          if (err) reject(err);
          else resolve({ id, address });
        }
      );
    });
  }

  static update(id, address) {
    return new Promise((resolve, reject) => {
      db.run(
        'UPDATE billboards SET address = ? WHERE id = ?',
        [address, id],
        function(err) {
          if (err) reject(err);
          else if (this.changes === 0) reject(new Error('Billboard not found'));
          else resolve({ id, address });
        }
      );
    });
  }

  static delete(id) {
    return new Promise((resolve, reject) => {
      db.run('DELETE FROM billboards WHERE id = ?', [id], function(err) {
        if (err) reject(err);
        else if (this.changes === 0) reject(new Error('Billboard not found'));
        else resolve({ deleted: true });
      });
    });
  }
}

module.exports = Billboard;
