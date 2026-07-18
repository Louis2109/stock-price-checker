const chaiHttp = require('chai-http');
const chai = require('chai');
const assert = chai.assert;
const server = require('../server');

chai.use(chaiHttp);

suite('Functional Tests', function() {
  
  // Test 1: Viewing one stock
  test('Viewing one stock', function(done) {
    chai
      .request(server)
      .get('/api/stock-prices/?stock=AAPL')
      .end(function(err, res) {
        assert.equal(res.status, 200);
        assert.property(res.body, 'stockData');
        assert.isObject(res.body.stockData);
        assert.equal(res.body.stockData.stock, 'AAPL');
        assert.isNumber(res.body.stockData.price);
        assert.isNumber(res.body.stockData.likes);
        done();
      });
  });
  
  // Test 2: Viewing one stock and liking it
  test('Viewing one stock and liking it', function(done) {
    chai
      .request(server)
      .get('/api/stock-prices/?stock=GOOGL&like=true')
      .end(function(err, res) {
        assert.equal(res.status, 200);
        assert.property(res.body, 'stockData');
        assert.isObject(res.body.stockData);
        assert.equal(res.body.stockData.stock, 'GOOGL');
        assert.isNumber(res.body.stockData.price);
        assert.equal(res.body.stockData.likes, 1);
        done();
      });
  });
  
  // Test 3: Viewing the same stock and liking it again
  test('Viewing the same stock and liking it again', function(done) {
    chai
      .request(server)
      .get('/api/stock-prices/?stock=GOOGL&like=true')
      .end(function(err, res) {
        assert.equal(res.status, 200);
        assert.property(res.body, 'stockData');
        assert.isObject(res.body.stockData);
        assert.equal(res.body.stockData.stock, 'GOOGL');
        assert.equal(res.body.stockData.likes, 1);
        done();
      });
  });
  
  // Test 4: Viewing two stocks
  test('Viewing two stocks', function(done) {
    chai
      .request(server)
      .get('/api/stock-prices/?stock=MSFT&stock=AMZN')
      .end(function(err, res) {
        assert.equal(res.status, 200);
        assert.property(res.body, 'stockData');
        assert.isArray(res.body.stockData);
        assert.lengthOf(res.body.stockData, 2);
        assert.equal(res.body.stockData[0].stock, 'MSFT');
        assert.equal(res.body.stockData[1].stock, 'AMZN');
        assert.isNumber(res.body.stockData[0].price);
        assert.isNumber(res.body.stockData[1].price);
        assert.property(res.body.stockData[0], 'rel_likes');
        assert.property(res.body.stockData[1], 'rel_likes');
        assert.notProperty(res.body.stockData[0], 'likes');
        assert.notProperty(res.body.stockData[1], 'likes');
        done();
      });
  });
  
  // Test 5: Viewing two stocks and liking them
  test('Viewing two stocks and liking them', function(done) {
    chai
      .request(server)
      .get('/api/stock-prices/?stock=MSFT&stock=AMZN&like=true')
      .end(function(err, res) {
        assert.equal(res.status, 200);
        assert.property(res.body, 'stockData');
        assert.isArray(res.body.stockData);
        assert.lengthOf(res.body.stockData, 2);
        assert.equal(res.body.stockData[0].rel_likes, 0);
        assert.equal(res.body.stockData[1].rel_likes, 0);
        assert.notProperty(res.body.stockData[0], 'likes');
        assert.notProperty(res.body.stockData[1], 'likes');
        done();
      });
  });
});