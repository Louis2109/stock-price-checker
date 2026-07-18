'use strict';

const fetch = require('node-fetch');

const stocksDB = Object.create(null);

function anonymizeIP(ip) {
  const parts = String(ip || '').split('.');
  if (parts.length === 4) {
    parts[3] = '0';
    return parts.join('.');
  }
  return String(ip || '');
}

async function getStockPrice(stock) {
  try {
    const response = await fetch(`https://stock-price-checker-proxy.freecodecamp.rocks/latest?symbols=${stock}`);

    if (!response.ok) {
      return 0;
    }

    const data = await response.json();
    const price = Number(data && data[stock] && data[stock].regularMarketPrice);

    return Number.isFinite(price) ? price : 0;
  } catch (err) {
    return 0;
  }
}

// Initialize stock in database
function initStock(stock) {
  if (!stocksDB[stock]) {
    stocksDB[stock] = {
      likes: [],
      price: null
    };
  }
}

module.exports = function (app) {
  app.route('/api/stock-prices')
    .get(async function (req, res) {
      const { stock, like } = req.query;
      const stocks = (Array.isArray(stock) ? stock : [stock])
        .filter(Boolean)
        .map(value => String(value).trim().toUpperCase())
        .filter(Boolean);

      if (stocks.length === 0) {
        return res.json({ error: 'missing stock' });
      }

      const clientIP = req.ip || req.connection.remoteAddress || req.socket.remoteAddress || '0.0.0.0';
      const anonIP = anonymizeIP(clientIP);

      const stockData = [];

      for (const stockSymbol of stocks) {
        initStock(stockSymbol);

        const price = await getStockPrice(stockSymbol);
        stocksDB[stockSymbol].price = price;

        if (like === 'true' && !stocksDB[stockSymbol].likes.includes(anonIP)) {
          stocksDB[stockSymbol].likes.push(anonIP);
        }

        stockData.push({
          stock: stockSymbol,
          price,
          likes: stocksDB[stockSymbol].likes.length
        });
      }

      if (stockData.length === 1) {
        return res.json({ stockData: stockData[0] });
      }

      if (stockData.length === 2) {
        const firstLikes = stockData[0].likes;
        const secondLikes = stockData[1].likes;

        stockData[0].rel_likes = firstLikes - secondLikes;
        stockData[1].rel_likes = secondLikes - firstLikes;

        delete stockData[0].likes;
        delete stockData[1].likes;

        return res.json({ stockData });
      }

      return res.status(400).json({ error: 'invalid request' });
    });
};