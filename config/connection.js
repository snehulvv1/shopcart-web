const { MongoClient } = require('mongodb');

let state = { db: null };

module.exports.connect = async (callback) => {
  const url = 'mongodb://localhost:27017';
  const dbname = 'shopping';

  try {
    const client = await MongoClient.connect(url);
    state.db = client.db(dbname);
    
    callback();
  } catch (err) {
    
    callback(err);
  }
};

module.exports.get = () => state.db;
