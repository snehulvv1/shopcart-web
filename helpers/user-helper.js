const db = require('../config/connection')
const collection = require('../config/collection')
const bcrypt = require('bcrypt')
const objectId = require('mongodb').ObjectId
module.exports = {
    doSignup: (userData) => {
        return new Promise(async (resolve, reject) => {
            userData.password = await bcrypt.hash(userData.password, 10)
            db.get().collection(collection.USER_COLLECTION).insertOne(userData).then((res) => {
                resolve(res.insertedId)
            })

        })

    },
    doLogin: (userData) => {
        let loginStatus = false
        let response = {}
        return new Promise(async (resolve, reject) => {
            let user = await db.get().collection(collection.USER_COLLECTION).findOne({ email: userData.email })
            if (user) {
                bcrypt.compare(userData.password, user.password).then((status) => {
                    if (status) {
                        console.log("success")
                        response.user = user
                        response.status = true
                        resolve(response)
                    } else {
                        console.log("incorrect password")
                        resolve({ status: false })
                    }
                })
            } else {
                console.log("incorrect email")
                resolve({ status: false })
            }
        })
    },
    addToCart: (proId, userId) => {
        return new Promise(async (resolve, reject) => {
            let proObj = {
                item:new objectId(proId),
                quantity:1
            }
            let userCart = await db.get().collection(collection.CART_COLLECTION).findOne({ user: new objectId(userId) })
            if (userCart) {
                let proExist = userCart.products.findIndex(product=>product.item==proId)
                if(proExist !=-1){
                    db.get().collection(collection.CART_COLLECTION)
                    .updateOne({'products.item':new objectId(proId),user:new objectId(userId)},
                    {
                        $inc:{'products.$.quantity':1}
                    }

                    ).then(()=>{
                        resolve()
                    })

                }else{
                db.get().collection(collection.CART_COLLECTION)
                    .updateOne(
                        { user: new objectId(userId) }, 
                        { $push: { products: proObj } }
                    ).then((response) => {
                        resolve();
                    });
                }

            } else {
                let cartObj = {
                    user: new objectId(userId),
                    products: [proObj]
                }
                db.get().collection(collection.CART_COLLECTION).insertOne(cartObj)
                    .then((response) => {
                        resolve()
                    })
            }

        })

    },
    getCartProducts: (userId) => {
        return new Promise(async(resolve, reject) => {
            let cartItems =await db.get().collection(collection.CART_COLLECTION).aggregate([
                {
                    $match: { user: new objectId(userId) }
                },
                {
                    $unwind:'$products'
                },
                {
                    $project:{
                        item:'$products.item',
                        quantity:'$products.quantity'
                    }
                },
                {
                    $lookup:{
                        from:collection.PRODUCT_COLLECTION,
                        localField:'item',
                        foreignField:'_id',
                        as:'product'
                    }
                },
            

            ]).toArray()
            
            resolve(cartItems)
        })
    },
    getCartItemsCount:(userId)=>{
        return new Promise(async(resolve,reject)=>{
            let count = 0;
            let cart = await db.get().collection(collection.CART_COLLECTION).findOne({user:new objectId(userId)})
            if(cart){
                count = cart.products.length
            }
            resolve(count)
        })
    },

} 