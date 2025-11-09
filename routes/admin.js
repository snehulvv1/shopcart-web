var express = require('express');
var router = express.Router();
var producthelper = require('../helpers/product-helper');

// View all products
router.get('/', function (req, res, next) {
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
module.exports = router;
