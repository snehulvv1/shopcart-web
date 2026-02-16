var express = require('express');
var router = express.Router();
var producthelper = require('../helpers/product-helper');
var userhelpers = require('../helpers/user-helper');
const collection = require('../config/collection');
let verifyUser = (req, res, next) => {
  if (req.session.user && req.session.user.loggedin) {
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
  if (req.session.user && req.session.user.loggedin) {
    res.redirect('/')

  } else {
    res.render('User/login', { loginErr: req.session.userLoginErr, user: req.session.user })
    req.session.userLoginErr = false
  }
})
router.get('/signup', (req, res) => {
  res.render('User/signup', { user: req.session.user })
})
router.post('/signup', (req, res) => {
  userhelpers.doSignup(req.body).then((response) => {
   
    req.session.user = req.body
     req.session.user.loggedin = true
    res.redirect('/')
  })


})
router.post('/login', (req, res) => {
  userhelpers.doLogin(req.body).then((response) => {
    if (response.status) {
      
      req.session.user = response.user
      req.session.user.loggedin = true
      res.redirect('/')
    } else {
      req.session.userLoginErr = true
      res.redirect('/login')
    }
  })
})
router.get('/logout', (req, res) => {
  req.session.user = null
  res.redirect('/login')

})
router.get('/cart', verifyUser, async (req, res) => {
  let cart = await userhelpers.getCartProducts(req.session.user._id)
  let totalAmount = await userhelpers.getTotalAmount(req.session.user._id)
  console.log(cart)
  let product = cart

  res.render('User/cart', { product, user: req.session.user, totalAmount })
})
router.get('/add-to-cart/:id', verifyUser, (req, res) => {
  console.log("api call")

  userhelpers.addToCart(req.params.id, req.session.user._id).then(() => {
    res.json({ status: true })
  })
})

router.post('/change-product-quantity', (req, res, next) => {
  userhelpers.changeProductQuantity(req.body).then((response) => {
    res.json(response)

  })
})

router.post('/removecartproduct', (req, res, next) => {
  userhelpers.removeCartProduct(req.body).then(() => {
    res.json({ removeproduct: true })
  })
})

router.get('/place-order', verifyUser, async (req, res) => {
  let total = await userhelpers.getTotalAmount(req.session.user._id)

  res.render('User/prodorder', { user: req.session.user, total })
})
router.post('/place-orderform', async (req, res) => {
  let products = await userhelpers.getcartProList(req.body.userId)
  let total = await userhelpers.getTotalAmount(req.body.userId)
  userhelpers.orderPlace(req.body, products, total).then((orderId) => {
    if (req.body.payment === 'COD') {
      res.json({ codSuccess: true })
    }else{
      userhelpers.generateRazorpay(orderId,total).then((response)=>{
        console.log(req.body)
        res.json(response)

      })
    }


  })

})
router.get('/codorder', (req, res) => {
  res.render('User/codorder', { user: req.session.user })
})
router.get('/orders', verifyUser, async (req, res) => {
  let orders = await userhelpers.getUserOrders(req.session.user._id)
  
  res.render('User/orders', { user: req.session.user, orders })
})
router.get('/view-order-products/:id', async (req, res) => {
  let products = await userhelpers.getOrderProducts(req.params.id)
  res.render('User/view-order-products', { user: req.session.user, products })
})

router.post('/verify-payment',(req,res)=>{
  console.log(req.body)
  userhelpers.verifyPayment(req.body).then(()=>{
    userhelpers.changePaymentStatus(req.body['order[receipt]']).then((response)=>{
      res.json({status:true})


    }).catch((err)=>{
      res.json({status:false})
    })

    


  })
})

module.exports = router;
