var express = require('express');
var router = express.Router();
var adminHelper = require('../helpers/admin-helper')
var producthelper = require('../helpers/product-helper');
let verifyAdmin = (req, res, next) => {
  if (req.session.admin && req.session.admin.loggedIn) {
    next()
  } else {
    res.redirect('/admin/login')
  }
}


router.get('/',verifyAdmin, function (req, res, next) {
  producthelper.getallProducts().then((products) => {
    res.render('admin/view-products', { admin: true, products });
  });
});

// Add product form
router.get('/add-products', (req, res) => {
  res.render('admin/add-products');
});

// Handle product form submit
router.post('/add-products', (req, res) => {
 

  producthelper.addProducts(req.body, (id) => {
    let image = req.files.image;
    image.mv('./public/product-images/' + id + '.jpg', (err) => {
      if (!err) {
        res.redirect('/admin');
      } else {
        console.log(err);
      }
    });
  });
});
router.get('/delete-products/:id',(req,res)=>{
  let proid=req.params.id

  producthelper.deleteProduct(proid).then((response)=>{
    res.redirect('/admin/')
  })
  

})
router.get('/edit-products/:id',async(req,res)=>{
  const product = await producthelper.getProductDetails(req.params.id)
    res.render('admin/edit-product',{product})
  
  
})
router.post('/edit-products/:id',(req,res)=>{
  producthelper.updateProduct(req.params.id,req.body).then(()=>{
    res.redirect('/admin')
    if(req.files.image){
      let image = req.files.image
      image.mv('./public/product-images/' + req.params.id + '.jpg')
    }
  })

})
router.get('/products',(req,res)=>{
  producthelper.getallProducts().then((products)=>{
    res.render('admin/products',{admin:true,products})
  })
  
})
router.get('/orders',(req,res)=>{
  producthelper.getAllOrders()
})
router.get('/login', (req, res) => {
  if (req.session.admin && req.session.admin.loggedIn) {
    res.redirect('/admin')
  } else {
    res.render('admin/login', { loginErr: req.session.adminLoginErr })
    req.session.adminLoginErr = false
  }
})
router.post('/login', (req, res) => {
  adminHelper.doAdminLogin(req.body).then((response) => {
    if (response.status) {
      req.session.admin = response.admin
      req.session.admin.loggedIn = true
      res.redirect('/admin')
    } else {
      req.session.adminLoginErr = true
      res.redirect('/admin/login')
    }
  })
})
router.get('/logout', (req, res) => {
  req.session.admin = null
  res.redirect('/admin/login')
})
router.get('/orders',(req,res)=>{
  
})

module.exports = router;
