const mysql = require('mysql2');
const config = require('../config/config');

let connection;

function createConnection() {
  try {
    return mysql.createConnection({
      host: config.database.host,
      port: config.database.port,
      user: config.database.user,
      password: config.database.password,
      database: config.database.database
    });
  } catch (error) {
    console.error('Failed to create database connection:', error.message);
    return null;
  }
}

connection = createConnection();

connection.connect((error) => {
  if (error) {
    console.error('Database connection failed:', error);
  }
});

function query(sql, params, callback) {
  if (!callback && typeof params === 'function') {
    callback = params;
    params = [];
  }
  
  connection.query(sql, params || [], (error, results) => {
    if (error) {
      console.error('Query error:', error);
      if (callback) callback(error, null);
      return;
    }
    
    if (callback) callback(null, results);
  });
}

function executeQuery(sql, callback) {
  query(sql, [], callback);
}

function getConnection() {
  const newConn = mysql.createConnection({
    host: config.database.host,
    user: config.database.user,
    password: config.database.password,
    database: config.database.database
  });
  
  newConn.connect();
  return newConn;
}

function transaction(queries, callback) {
  if (!Array.isArray(queries) || queries.length === 0) {
    if (callback) callback(null, 'Transaction completed');
    return;
  }

  connection.beginTransaction((error) => {
    if (error) {
      if (callback) callback(error);
      return;
    }

    let index = 0;

    function runNext() {
      const queryObj = queries[index];
      connection.query(queryObj.sql, queryObj.params, (error) => {
        if (error) {
          console.error('Query failed:', error);
          return connection.rollback(() => {
            if (callback) callback(error);
          });
        }

        index += 1;
        if (index === queries.length) {
          connection.commit((error) => {
            if (error) {
              console.error('Commit failed:', error);
              return connection.rollback(() => {
                if (callback) callback(error);
              });
            }
            
            if (callback) callback(null, 'Transaction completed');
          });
          return;
        }

        runNext();
      });
    }

    runNext();
  });
}

module.exports = {
  query,
  executeQuery,
  getConnection,
  transaction,
  connection
};
