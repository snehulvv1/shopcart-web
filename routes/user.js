var express = require('express');
var router = express.Router();

/* GET home page. */
router.get('/', function(req, res, next) {
  let products =[
    {
      name:'iphone 17',
      category:'mobile',
      description:'This is the latest iphone 17 with advanced features.',
      image:'https://m.media-amazon.com/images/I/61zwK7mmLtL._AC_UY327_FMwebp_QL65_.jpg',
    },{
      name:'Samsung Galaxy S24 ultra',
      category:'mobile',
      description:'Experience the new Samsung Galaxy S24 with cutting-edge technology.',
      image:'https://m.media-amazon.com/images/I/71uqj6BKnRL._AC_UY327_FMwebp_QL65_.jpg'

    },{
      name:'OnePlus 12',
      category:'mobile',
      description:'OnePlus 12 offers a seamless performance with its latest features.',
      image:'https://m.media-amazon.com/images/I/71N4hshhfNL._AC_UY327_FMwebp_QL65_.jpg',
    },{
      name:'Google Pixel 10 Pro',
      category:'mobile',
      description:'Capture stunning photos with Google Pixel 10 Pro\'s advanced camera system.',
      image:'https://m.media-amazon.com/images/I/31y93k7DsXL._AC_UY327_FMwebp_QL65_.jpg',
    }
  ]
  res.render('index', {products,admin:false });
});

module.exports = router;
