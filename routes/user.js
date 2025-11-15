var express = require('express');
var router = express.Router();
var producthelper = require('../helpers/product-helper');
var userhelpers = require('../helpers/user-helper')
let verifyUser=(req,res,next)=>{
  if(req.session.loggedin){
    next()
  }else{
    res.redirect('/login')
  }
}
/* GET home page. */
router.get('/', function (req, res, next) {
  let user = req.session.user
  console.log(user)

  producthelper.getallProducts().then((products) => {
    res.render('user/view-products', { products, user });
  });
});
router.get('/login', (req, res) => {
  if (req.session.loggedin) {
    res.redirect('/')

  } else{
     res.render('User/login',{loginErr:req.session.loginErr})
     req.session.loginErr=false
  }
})
router.get('/signup', (req, res) => {
  res.render('User/signup')
})
router.post('/signup', (req, res) => {
  userhelpers.doSignup(req.body).then((response) => {
    req.session.loggedin = true
    req.session.user = req.body
    res.redirect('/')
  })


})
router.post('/login', (req, res) => {
  userhelpers.doLogin(req.body).then((response) => {
    if (response.status) {
      req.session.loggedin = true
      req.session.user = response.user
      res.redirect('/')
    } else {
      req.session.loginErr=true
      res.redirect('/login')
    }
  })
})
router.get('/logout', (req, res) => {
  req.session.destroy()
  res.redirect('/login')

})
router.get('/cart',verifyUser,async(req,res)=>{
  let cart = await userhelpers.getCartProducts(req.session.user._id)
  console.log(cart)
  let product = cart[0]?.cartItems || []

  res.render('User/cart',{product,user:req.session.user})
})
router.get('/add-to-cart/:id',verifyUser,(req,res)=>{
  userhelpers.addToCart(req.params.id,req.session.user._id).then(()=>{
    res.redirect('/')
  })
})
module.exports = router;
