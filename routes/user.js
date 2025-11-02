var express = require('express');
var router = express.Router();
var producthelper = require('../helpers/product-helper');

/* GET home page. */
router.get('/', function(req, res, next) {
  
  producthelper.getallProducts().then((products) => {
      res.render('user/view-products', {  products });
    });
});
router.get('/login',(req,res)=>{
  res.render('User/login')
})
router.get('/signup',(req,res)=>{
  res.render('User/signup')
})
module.exports = router;
