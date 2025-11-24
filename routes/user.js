var express = require('express');
var router = express.Router();
var producthelper = require('../helpers/product-helper');
var userhelpers = require('../helpers/user-helper');
const collection = require('../config/collection');
let verifyUser = (req, res, next) => {
  if (req.session.loggedin) {
    next()
  } else {
    res.redirect('/login')
  }
}
/* GET home page. */
router.get('/', async function (req, res, next) {
  let user = req.session.user
 
  let cartItemsCount = null
  if (req.session.user) {
    cartItemsCount = await userhelpers.getCartItemsCount(req.session.user._id)

  }


  producthelper.getallProducts().then((products) => {
    res.render('User/view-products', { products, user, cartItemsCount });
  });
});
router.get('/login', (req, res) => {
  if (req.session.loggedin) {
    res.redirect('/')

  } else {
    res.render('User/login', { loginErr: req.session.loginErr, user: req.session.user })
    req.session.loginErr = false
  }
})
router.get('/signup', (req, res) => {
  res.render('User/signup', { user: req.session.user })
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
      req.session.loginErr = true
      res.redirect('/login')
    }
  })
})
router.get('/logout', (req, res) => {
  req.session.destroy()
  res.redirect('/login')

})
router.get('/cart', verifyUser, async (req, res) => {
  let cart = await userhelpers.getCartProducts(req.session.user._id)
  console.log(cart)
  let product = cart

  res.render('User/cart', { product, user: req.session.user })
})
router.get('/add-to-cart/:id', verifyUser, (req, res) => {
  console.log("api call")

  userhelpers.addToCart(req.params.id, req.session.user._id).then(() => {
    res.json({ status: true })
  })
})

router.post('/change-product-quantity',(req,res,next)=>{
  userhelpers.changeProductQuantity(req.body).then((response)=>{
    res.json(response)
    
  })
})

router.post('/removecartproduct',(req,res,next)=>{
  userhelpers.removeCartProduct(req.body).then(()=>{
    res.json({removeproduct:true})
  })
})

router.get('/place-order',verifyUser, async(req,res)=>{
  let total = await userhelpers.getTotalAmount(req.session.user._id)
  
  res.render('User/prodorder',{user: req.session.user,total})
})
module.exports = router;
